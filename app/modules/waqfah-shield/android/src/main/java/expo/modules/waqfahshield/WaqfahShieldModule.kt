package expo.modules.waqfahshield

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WaqfahShieldModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw IllegalStateException("React context is not available")

  private val store get() = ShieldStore(context)

  override fun definition() = ModuleDefinition {
    Name("WaqfahShield")

    AsyncFunction("getInstalledApps") {
      val pm = context.packageManager
      val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      pm.queryIntentActivities(launcher, 0)
        .mapNotNull { info ->
          val pkg = info.activityInfo?.packageName ?: return@mapNotNull null
          if (pkg == context.packageName) return@mapNotNull null
          val label = try {
            info.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrEmpty() } ?: pkg
          } catch (_: Exception) {
            pkg
          }
          pkg to label
        }
        .distinctBy { it.first }
        .sortedBy { it.second.lowercase() }
        .map { (pkg, label) -> mapOf("packageName" to pkg, "label" to label) }
    }

    Function("getConfig") {
      val s = store
      mapOf(
        "monitoredPackages" to s.monitoredPackages.toList(),
        "triggerMode" to s.triggerMode,
        "triggerMinutes" to s.triggerMinutes,
        "continueMinutes" to s.continueMinutes,
      )
    }

    Function("setMonitoredPackages") { packages: List<String> ->
      store.monitoredPackages = packages.toSet()
    }

    Function("setTrigger") { mode: String, minutes: Int ->
      val s = store
      s.triggerMode = if (mode == ShieldStore.MODE_DURATION) ShieldStore.MODE_DURATION else ShieldStore.MODE_OPEN
      s.triggerMinutes = minutes.coerceIn(1, 120)
    }

    Function("setContinueMinutes") { minutes: Int ->
      store.continueMinutes = minutes.coerceIn(1, 60)
    }

    Function("setContentPack") { json: String ->
      store.contentPack = json
    }

    Function("getStats") {
      val s = store
      mapOf(
        "pausesTaken" to s.count(ShieldStore.STAT_PAUSES),
        "sessionsExited" to s.count(ShieldStore.STAT_EXITED),
        "continued" to s.count(ShieldStore.STAT_CONTINUED),
        "dhikrCount" to s.count(ShieldStore.STAT_DHIKR),
      )
    }

    Function("resetStats") {
      store.resetStats()
    }

    Function("getPermissions") {
      mapOf(
        "accessibility" to isAccessibilityServiceEnabled(),
        "overlay" to canDrawOverlays(),
        "batteryUnrestricted" to isIgnoringBatteryOptimizations(),
      )
    }

    Function("openAccessibilitySettings") {
      val component = ComponentName(context, ShieldAccessibilityService::class.java).flattenToString()
      val args = Bundle().apply { putString(":settings:fragment_args_key", component) }
      val targeted = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
        putExtra(":settings:fragment_args_key", component)
        putExtra(":settings:show_fragment_args", args)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      startActivitySafely(
        targeted,
        Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
      )
    }

    Function("openOverlaySettings") {
      val targeted = Intent(
        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        Uri.parse("package:${context.packageName}"),
      ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      val generic = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      startActivitySafely(targeted, generic, appDetailsIntent())
    }

    Function("openAppSettings") {
      startActivitySafely(
        appDetailsIntent(),
        Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
      )
    }

    Function("openBatterySettings") {
      val intents = buildList {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
          add(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }
        add(appDetailsIntent())
      }
      startActivitySafely(*intents.toTypedArray())
    }

    Function("showTestPause") {
      val intent = Intent(context, PauseActivity::class.java)
        .putExtra(PauseActivity.EXTRA_IS_PREVIEW, true)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      context.startActivity(intent)
    }

    Function("getFlag") { key: String -> store.getFlag(key) }

    Function("setFlag") { key: String, value: Boolean -> store.setFlag(key, value) }
  }

  private fun appDetailsIntent() = Intent(
    Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
    Uri.parse("package:${context.packageName}"),
  ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

  private fun startActivitySafely(vararg intents: Intent) {
    for (intent in intents) {
      try {
        context.startActivity(intent)
        return
      } catch (_: Exception) {
        // Try next fallback intent for OEM compatibility.
      }
    }
  }

  private fun canDrawOverlays(): Boolean =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) Settings.canDrawOverlays(context) else true

  private fun isIgnoringBatteryOptimizations(): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true
    val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager ?: return true
    return pm.isIgnoringBatteryOptimizations(context.packageName)
  }

  private fun isAccessibilityServiceEnabled(): Boolean {
    val ours = ComponentName(context, ShieldAccessibilityService::class.java)
    try {
      val am = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
      val running = am?.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
      if (running?.any {
          val si = it.resolveInfo?.serviceInfo
          si != null && si.packageName == ours.packageName && si.name == ours.className
        } == true
      ) {
        return true
      }
    } catch (_: Exception) {
      // Fall back to Settings.Secure lookup below.
    }

    val globalEnabled = try {
      Settings.Secure.getInt(context.contentResolver, Settings.Secure.ACCESSIBILITY_ENABLED, 0) == 1
    } catch (_: Exception) {
      true
    }
    if (!globalEnabled) return false

    val enabled = Settings.Secure.getString(
      context.contentResolver,
      Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
    ) ?: return false
    return enabled.split(':').any { ComponentName.unflattenFromString(it) == ours }
  }
}
