package expo.modules.waqfahshield

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.window.OnBackInvokedCallback
import android.window.OnBackInvokedDispatcher

/**
 * "The Waqfah moment": a calm full-screen pause over the app the user just opened.
 * A mihrab arch holds the verse and fills with light over five seconds (one slow breath);
 * then a witty nudge appears and the two choices unlock. Mirrors src/app/pause.tsx.
 */
class PauseActivity : Activity() {
  private lateinit var store: ShieldStore
  private var targetPkg: String? = null
  private var isPreview = false
  private var countdownDone = false
  private var resolved = false
  private var dhikrTaps = 0
  private var selectedMinutes = ShieldStore.CONTINUE_MINUTES

  private lateinit var archView: ArchView
  private lateinit var status: TextView
  private lateinit var choices: LinearLayout
  private lateinit var dhikr: TextView
  private lateinit var continueBtn: TextView
  private val durationChips = mutableMapOf<Int, TextView>()
  private var backCallback: Any? = null

  private val dp get() = resources.displayMetrics.density

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    isShowing = true
    store = ShieldStore(this)
    configureSystemBars()
    registerBackHandler()
    bindIntent(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    bindIntent(intent)
  }

  private fun bindIntent(intent: Intent) {
    if (::archView.isInitialized) archView.stop()
    targetPkg = intent.getStringExtra(EXTRA_PACKAGE)
    isPreview = intent.getBooleanExtra(EXTRA_IS_PREVIEW, false)
    countdownDone = false
    resolved = false
    dhikrTaps = 0
    selectedMinutes = store.continueMinutes
    durationChips.clear()
    setContentView(buildLayout(QuotePicker.next(store), QuotePicker.nextNudge(store)))
  }

  private fun configureSystemBars() {
    @Suppress("DEPRECATION")
    window.statusBarColor = Palette.INK
    @Suppress("DEPRECATION")
    window.navigationBarColor = Palette.INK

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      window.setDecorFitsSystemWindows(false)
      window.decorView.post {
        window.insetsController?.setSystemBarsAppearance(
          0,
          WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
        )
      }
    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      @Suppress("DEPRECATION")
      window.decorView.systemUiVisibility =
        window.decorView.systemUiVisibility and View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv()
    }
  }

  private fun registerBackHandler() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      val cb = OnBackInvokedCallback {
        if (countdownDone) closeApp()
      }
      backCallback = cb
      onBackInvokedDispatcher.registerOnBackInvokedCallback(
        OnBackInvokedDispatcher.PRIORITY_DEFAULT,
        cb,
      )
    }
  }

  private fun buildLayout(reflection: Reflection, nudge: String): View {
    val baseH = px(24)
    val baseTop = px(16)
    val baseBottom = px(16)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Palette.INK)
      setPadding(baseH, baseTop, baseH, baseBottom)
    }

    // Apply real system bar & display cutout insets on API 30+ (edge-to-edge) so buttons/arch
    // never overlap notches or navigation bars and never double-pad on older Android versions.
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      root.setOnApplyWindowInsetsListener { v, insets ->
        val sys = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
        v.setPadding(baseH + sys.left, baseTop + sys.top, baseH + sys.right, baseBottom + sys.bottom)
        WindowInsets.CONSUMED
      }
    }

    // Upper area: the arch with the reflection inside, then the breathing line / nudge.
    val center = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
    }
    val screenW = resources.displayMetrics.widthPixels
    val screenH = resources.displayMetrics.heightPixels
    val archWidth = minOf(screenW - px(48), (screenH * 0.48f / 1.4f).toInt(), px(360)).coerceAtLeast(px(200))

    archView = ArchView(this)
    val innerScroll = ScrollView(this).apply {
      isFillViewport = true
      isVerticalScrollBarEnabled = false
      overScrollMode = View.OVER_SCROLL_NEVER
    }
    val inner = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
    }

    val totalLen = reflection.arabic.length + reflection.english.length
    val arabicSp = when {
      totalLen > 320 -> 18f
      totalLen > 200 -> 21f
      else -> 24f
    }
    val englishSp = when {
      totalLen > 320 -> 14f
      totalLen > 200 -> 15.5f
      else -> 17f
    }

    if (reflection.arabic.isNotBlank()) {
      inner.addView(text(reflection.arabic, arabicSp, Palette.PAPER, Fonts.scripture(this)).apply {
        textDirection = View.TEXT_DIRECTION_RTL
        setLineSpacing(px(6).toFloat(), 1f)
      }, wrap(bottom = 10))
    }
    inner.addView(text(reflection.english, englishSp, Palette.PAPER, Fonts.scripture(this)).apply {
      setLineSpacing(px(3).toFloat(), 1f)
    }, wrap(bottom = 10))
    inner.addView(text(reflection.source, 12f, Palette.SAND, Fonts.ui(this)).apply { alpha = 0.8f }, wrap())

    innerScroll.addView(
      inner,
      FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT),
    )
    archView.addView(
      innerScroll,
      FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT),
    )
    center.addView(archView, LinearLayout.LayoutParams(archWidth, LinearLayout.LayoutParams.WRAP_CONTENT))

    status = text("Breathe in", 15f, Palette.SAND, Fonts.ui(this)).apply {
      minHeight = px(44)
      setLineSpacing(px(3).toFloat(), 1f)
    }
    center.addView(
      status,
      LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
        topMargin = px(16)
      },
    )
    root.addView(center, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))

    // Lower area: dhikr counter and the two choices + quick duration selector.
    dhikr = text(dhikrLabel(), 14f, Palette.SAND, Fonts.ui(this)).apply {
      background = pill(0, Palette.GOLD_LINE)
      setPadding(px(16), px(8), px(16), px(8))
      setOnClickListener { onDhikrTap() }
    }
    root.addView(
      dhikr,
      LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
        gravity = Gravity.CENTER_HORIZONTAL
        bottomMargin = px(12)
      },
    )

    choices = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    choices.addView(
      text(if (isPreview) "Close preview" else "Close the app", 16f, Palette.INK, Fonts.uiMedium(this)).apply {
        background = pill(Palette.SAND, 0)
        setPadding(px(20), px(16), px(20), px(16))
        setOnClickListener { if (countdownDone) closeApp() }
      },
      LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT),
    )

    continueBtn = text(continueLabel(), 15f, Palette.SAND, Fonts.ui(this)).apply {
      setPadding(px(20), px(14), px(20), px(8))
      setOnClickListener { if (countdownDone) continueAnyway() }
    }
    choices.addView(
      continueBtn,
      LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT),
    )

    // Quick duration selector: 1, 2, 5, 7, 10 minutes.
    val chipRow = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER
    }
    for (mins in ShieldStore.ALLOWED_MINUTES) {
      val chip = text("${mins}m", 13f, Palette.SAND, Fonts.uiMedium(this)).apply {
        setPadding(px(12), px(6), px(12), px(6))
        setOnClickListener {
          if (!countdownDone) return@setOnClickListener
          selectedMinutes = mins
          updateDurationChips()
          performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
        }
      }
      durationChips[mins] = chip
      chipRow.addView(
        chip,
        LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
          marginStart = px(4)
          marginEnd = px(4)
        },
      )
    }
    updateDurationChips()
    choices.addView(
      chipRow,
      LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
        topMargin = px(4)
      },
    )

    choices.alpha = 0.3f
    root.addView(choices)

    archView.fill(
      COUNTDOWN_MS,
      onTick = { p -> if (!countdownDone) status.text = if (p < 0.5f) "Breathe in" else "Breathe out" },
      onDone = {
        countdownDone = true
        status.text = nudge
        status.setTextColor(Palette.GOLD)
        status.typeface = Fonts.scriptureItalic(this)
        status.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
        choices.animate().alpha(1f).setDuration(250).start()
        status.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
      },
    )
    return root
  }

  private fun continueLabel(): String =
    if (selectedMinutes == 1) "Continue for 1 minute" else "Continue for $selectedMinutes minutes"

  private fun updateDurationChips() {
    continueBtn.text = continueLabel()
    for ((mins, chip) in durationChips) {
      val active = mins == selectedMinutes
      chip.background = pill(
        fill = if (active) Palette.DAWN else Color.TRANSPARENT,
        strokeColor = if (active) Palette.GOLD else Palette.GOLD_LINE,
      )
      chip.setTextColor(if (active) Palette.PAPER else Palette.SAND)
      chip.alpha = if (active) 1f else 0.7f
    }
  }

  private fun dhikrLabel() = if (dhikrTaps < 3) "Say SubhanAllah ($dhikrTaps of 3)" else "SubhanAllah, 3 of 3"

  private fun onDhikrTap() {
    if (dhikrTaps >= 3) return
    dhikrTaps++
    if (!isPreview) store.increment(ShieldStore.STAT_DHIKR)
    dhikr.text = dhikrLabel()
    dhikr.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
  }

  private fun closeApp() {
    if (resolved) return
    resolved = true
    if (!isPreview) {
      store.increment(ShieldStore.STAT_EXITED)
      ShieldAccessibilityService.onPauseClosed()
      try {
        startActivity(
          Intent(Intent.ACTION_MAIN)
            .addCategory(Intent.CATEGORY_HOME)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        )
      } catch (_: Exception) {
        // Fallback: finish still dismisses the pause screen.
      }
    }
    finish()
  }

  private fun continueAnyway() {
    if (resolved) return
    resolved = true
    if (!isPreview) {
      store.increment(ShieldStore.STAT_CONTINUED)
      targetPkg?.let { pkg ->
        store.snooze(pkg, selectedMinutes)
        ShieldAccessibilityService.onPauseContinued(pkg, selectedMinutes * 60_000L)
      }
    }
    finish()
  }

  @Deprecated("Back counts as closing the app, once the countdown is over.")
  override fun onBackPressed() {
    if (countdownDone) closeApp()
  }

  override fun onStop() {
    super.onStop()
    isShowing = false
    // The user left some other way (home button, notification): don't leave the pause lingering.
    if (!resolved && !isChangingConfigurations) {
      if (!isPreview) ShieldAccessibilityService.onPauseClosed()
      finish()
    }
  }

  override fun onDestroy() {
    isShowing = false
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      (backCallback as? OnBackInvokedCallback)?.let {
        try {
          onBackInvokedDispatcher.unregisterOnBackInvokedCallback(it)
        } catch (_: Exception) {
        }
      }
    }
    super.onDestroy()
  }

  private fun text(value: String, sizeSp: Float, color: Int, face: Typeface) = TextView(this).apply {
    text = value
    typeface = face
    setTextColor(color)
    setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
    gravity = Gravity.CENTER
  }

  private fun pill(fill: Int, strokeColor: Int) = GradientDrawable().apply {
    setColor(fill)
    cornerRadius = 999f
    if (strokeColor != 0) setStroke(px(1), strokeColor)
  }

  private fun wrap(bottom: Int = 0) = LinearLayout.LayoutParams(
    LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT,
  ).apply { bottomMargin = px(bottom) }

  private fun px(value: Int) = (value * dp).toInt()

  companion object {
    const val EXTRA_PACKAGE = "waqfah.package"
    const val EXTRA_IS_PREVIEW = "waqfah.preview"
    private const val COUNTDOWN_MS = 5000L

    @Volatile
    var isShowing = false
      private set
  }
}
