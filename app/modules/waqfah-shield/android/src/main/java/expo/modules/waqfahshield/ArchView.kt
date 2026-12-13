package expo.modules.waqfahshield

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.view.animation.AccelerateDecelerateInterpolator
import android.widget.FrameLayout
import kotlin.math.PI
import kotlin.math.cos

/**
 * The mihrab arch that frames the pause. Over the countdown it fills with light from the bottom,
 * one slow breath. Same shape as ARCH_PATH in src/components/Arch.tsx (a 100 x 140 box).
 */
class ArchView(context: Context) : FrameLayout(context) {
  private val density = resources.displayMetrics.density
  private val unitPath = Path().apply {
    moveTo(4f, 140f); lineTo(4f, 52f)
    cubicTo(4f, 30f, 22f, 20f, 38f, 14f)
    cubicTo(45f, 11f, 49f, 6f, 50f, 0f)
    cubicTo(51f, 6f, 55f, 11f, 62f, 14f)
    cubicTo(78f, 20f, 96f, 30f, 96f, 52f)
    lineTo(96f, 140f); close()
  }
  private val arch = Path()
  private val outline = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.STROKE; strokeWidth = 1.2f * density; color = Palette.GOLD
  }
  private val light = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Palette.DAWN }
  private var level = 0f
  private var animator: ValueAnimator? = null
  private val handler = Handler(Looper.getMainLooper())
  private var fallbackTicker: Runnable? = null

  init {
    setWillNotDraw(false)
  }

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
    var w = MeasureSpec.getSize(widthMeasureSpec)
    var h = (w * 1.4f).toInt()
    if (MeasureSpec.getMode(heightMeasureSpec) == MeasureSpec.AT_MOST) {
      val maxH = MeasureSpec.getSize(heightMeasureSpec)
      if (maxH > 0 && h > maxH) {
        h = maxH
        w = (h / 1.4f).toInt()
      }
    }
    super.onMeasure(
      MeasureSpec.makeMeasureSpec(w, MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(h, MeasureSpec.EXACTLY),
    )
    // Leave the top 20% (the crown) empty and pad the sides so text stays inside the arch.
    setPadding((w * 0.1f).toInt(), (h * 0.2f).toInt(), (w * 0.1f).toInt(), (h * 0.08f).toInt())
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    val inset = outline.strokeWidth
    val matrix = Matrix().apply {
      setScale((w - 2 * inset) / 100f, (h - 2 * inset) / 140f)
      postTranslate(inset, inset)
    }
    arch.reset()
    unitPath.transform(matrix, arch)
  }

  private fun animatorsEnabled(): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !ValueAnimator.areAnimatorsEnabled()) {
      return false
    }
    return try {
      val scale = Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
      scale > 0f
    } catch (_: Exception) {
      true
    }
  }

  fun fill(durationMs: Long, onTick: (Float) -> Unit, onDone: () -> Unit) {
    stop()
    level = 0f
    invalidate()

    if (animatorsEnabled()) {
      var completed = false
      animator = ValueAnimator.ofFloat(0f, 1f).apply {
        duration = durationMs
        interpolator = AccelerateDecelerateInterpolator()
        addUpdateListener {
          level = it.animatedValue as Float
          onTick(it.animatedFraction)
          invalidate()
        }
        addListener(object : AnimatorListenerAdapter() {
          override fun onAnimationCancel(animation: Animator) {
            completed = true
          }

          override fun onAnimationEnd(animation: Animator) {
            if (!completed) {
              completed = true
              onDone()
            }
          }
        })
        start()
      }
      return
    }

    // Fallback when Android "Remove animations" or Animator scale = 0 is enabled:
    // keep the real 5-second breathing pause intact on wall-clock time.
    val start = SystemClock.uptimeMillis()
    val tick = object : Runnable {
      override fun run() {
        val elapsed = SystemClock.uptimeMillis() - start
        val fraction = (elapsed.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f)
        level = (0.5 * (1.0 - cos(PI * fraction))).toFloat()
        onTick(fraction)
        invalidate()
        if (fraction >= 1f) {
          fallbackTicker = null
          onDone()
        } else {
          handler.postDelayed(this, 40L)
        }
      }
    }
    fallbackTicker = tick
    handler.post(tick)
  }

  fun stop() {
    animator?.removeAllListeners()
    animator?.cancel()
    animator = null
    fallbackTicker?.let { handler.removeCallbacks(it) }
    fallbackTicker = null
  }

  override fun onDetachedFromWindow() {
    stop()
    super.onDetachedFromWindow()
  }

  override fun onDraw(canvas: Canvas) {
    canvas.save()
    canvas.clipPath(arch)
    canvas.drawRect(0f, height * (1f - level), width.toFloat(), height.toFloat(), light)
    canvas.restore()
    canvas.drawPath(arch, outline)
    super.onDraw(canvas)
  }
}
