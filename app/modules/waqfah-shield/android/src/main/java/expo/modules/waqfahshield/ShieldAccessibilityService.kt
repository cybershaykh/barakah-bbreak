package expo.modules.waqfahshield

import android.accessibilityservice.AccessibilityService
import android.app.KeyguardManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.inputmethod.InputMethodManager

/**
 * Event-driven foreground-app listener: Android calls us when the front window changes,
 * so there is no polling loop. We only read the package name of the window, never its content.
 */
class ShieldAccessibilityService : AccessibilityService() {
  private val handler = Handler(Looper.getMainLooper())
  private lateinit var store: ShieldStore
  private var currentPkg: String? = null
  private var pendingCheck: Runnable? = null
  private var ignoredPackages: Set<String> = emptySet()
  private var lastImeRefreshMs = 0L
  private var lastPausePkg: String? = null
  private var lastPauseLaunchMs = 0L

  private val screenReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
      when (intent?.action) {
        Intent.ACTION_SCREEN_OFF -> {
          // Stop duration/snooze timers while locked and reset foreground tracking so
          // unlocking straight into a monitored app evaluates fresh.
          cancelPendingCheck()
          currentPkg = null
        }
      }
    }
  }

  override fun onServiceConnected() {
    super.onServiceConnected()
    instance = this
    store = ShieldStore(this)
    refreshIgnoredPackages()
    registerScreenReceiver()
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event == null || event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
    val pkg = event.packageName?.toString()?.takeIf { it.isNotBlank() } ?: return

    val now = System.currentTimeMillis()
    if (now - lastImeRefreshMs > IME_REFRESH_MS) {
      refreshIgnoredPackages()
    }

    // Keyboards, the notification shade, and transient system overlays are not "switching apps".
    if (pkg == currentPkg || pkg in ignoredPackages) return
    onForegroundChanged(pkg)
  }

  private fun onForegroundChanged(pkg: String) {
    currentPkg = pkg
    cancelPendingCheck()
    if (pkg == packageName || pkg !in store.monitoredPackages) return

    val now = System.currentTimeMillis()
    val snoozedUntil = store.snoozedUntil(pkg)
    when {
      // "Continue anyway" was tapped recently: ask again once the chosen minutes are up.
      now < snoozedUntil -> scheduleCheck(pkg, snoozedUntil - now)
      store.triggerMode == ShieldStore.MODE_DURATION -> scheduleCheck(pkg, store.triggerMinutes * 60_000L)
      else -> showPause(pkg)
    }
  }

  private fun scheduleCheck(pkg: String, delayMs: Long) {
    cancelPendingCheck()
    val safeDelay = delayMs.coerceAtLeast(500L)
    val check = Runnable {
      pendingCheck = null
      if (currentPkg == pkg && pkg in store.monitoredPackages) {
        showPause(pkg)
      }
    }
    pendingCheck = check
    handler.postDelayed(check, safeDelay)
  }

  private fun cancelPendingCheck() {
    pendingCheck?.let { handler.removeCallbacks(it) }
    pendingCheck = null
  }

  private fun showPause(pkg: String) {
    if (PauseActivity.isShowing) return
    val now = System.currentTimeMillis()
    if (pkg == lastPausePkg && now - lastPauseLaunchMs < LAUNCH_DEBOUNCE_MS) return
    if (!isScreenInteractiveAndUnlocked()) return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) return

    val intent = Intent(this, PauseActivity::class.java)
      .putExtra(PauseActivity.EXTRA_PACKAGE, pkg)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION)
    try {
      startActivity(intent)
      lastPausePkg = pkg
      lastPauseLaunchMs = now
      store.increment(ShieldStore.STAT_PAUSES)
      Log.d(TAG, "Pause requested for $pkg in ${System.currentTimeMillis() - now}ms")
    } catch (e: Exception) {
      Log.w(TAG, "Unable to launch PauseActivity for $pkg", e)
    }
  }

  private fun isScreenInteractiveAndUnlocked(): Boolean {
    val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
    if (pm != null && !pm.isInteractive) return false
    val km = getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager
    if (km != null && km.isKeyguardLocked) return false
    return true
  }

  private fun refreshIgnoredPackages() {
    lastImeRefreshMs = System.currentTimeMillis()
    val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager
    val keyboards = try {
      imm?.enabledInputMethodList?.map { it.packageName } ?: emptyList()
    } catch (_: Exception) {
      emptyList()
    }
    ignoredPackages = (keyboards + SYSTEM_OVERLAY_PACKAGES).toSet()
  }

  private fun registerScreenReceiver() {
    val filter = IntentFilter().apply {
      addAction(Intent.ACTION_SCREEN_OFF)
    }
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        registerReceiver(screenReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
      } else {
        @Suppress("DEPRECATION")
        registerReceiver(screenReceiver, filter)
      }
    } catch (e: Exception) {
      Log.w(TAG, "Failed to register screen receiver", e)
    }
  }

  override fun onInterrupt() {}

  override fun onDestroy() {
    if (instance === this) instance = null
    cancelPendingCheck()
    try {
      unregisterReceiver(screenReceiver)
    } catch (_: Exception) {
      // Ignore if receiver wasn't registered.
    }
    super.onDestroy()
  }

  companion object {
    private const val TAG = "WaqfahShield"
    private const val LAUNCH_DEBOUNCE_MS = 1500L
    private const val IME_REFRESH_MS = 60_000L

    private val SYSTEM_OVERLAY_PACKAGES = listOf(
      "com.android.systemui",
      "android",
      "com.google.android.permissioncontroller",
      "com.android.permissioncontroller",
      "com.samsung.android.app.cocktailbarservice",
    )

    @Volatile
    private var instance: ShieldAccessibilityService? = null

    /**
     * Called directly by PauseActivity when the user chooses "Continue". Guarantees the
     * snooze timer is scheduled even on OEMs that suppress TYPE_WINDOW_STATE_CHANGED on finish.
     */
    fun onPauseContinued(pkg: String, snoozeMs: Long) {
      val svc = instance ?: return
      svc.handler.post {
        svc.currentPkg = pkg
        svc.scheduleCheck(pkg, snoozeMs)
      }
    }

    /** Called by PauseActivity when the user exits so re-opening the app immediately pauses again. */
    fun onPauseClosed() {
      val svc = instance ?: return
      svc.handler.post {
        svc.cancelPendingCheck()
        svc.currentPkg = null
      }
    }
  }
}
