package expo.modules.waqfahshield

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface

/** Keep in sync with src/theme.ts in the app. */
object Palette {
  val INK = Color.parseColor("#0E3B32")
  val INK_DEEP = Color.parseColor("#0A2C25")
  val PAPER = Color.parseColor("#F5F2E8")
  val SAND = Color.parseColor("#E6D7B8")
  val GOLD = Color.parseColor("#B8913F")
  val GOLD_LINE = Color.parseColor("#80B8913F")
  val DAWN = Color.parseColor("#29E6D7B8")
}

/** The same faces as the app: Amiri for scripture, Readex Pro for the interface. */
object Fonts {
  private val cache = HashMap<String, Typeface>()

  private fun load(context: Context, file: String, fallback: Typeface): Typeface =
    cache.getOrPut(file) {
      try { Typeface.createFromAsset(context.assets, "fonts/$file") } catch (e: Exception) { fallback }
    }

  fun scripture(c: Context) = load(c, "Amiri-Regular.ttf", Typeface.SERIF)
  fun scriptureItalic(c: Context) = load(c, "Amiri-Italic.ttf", Typeface.create(Typeface.SERIF, Typeface.ITALIC))
  fun ui(c: Context) = load(c, "ReadexPro-Regular.ttf", Typeface.SANS_SERIF)
  fun uiMedium(c: Context) = load(c, "ReadexPro-Medium.ttf", Typeface.DEFAULT_BOLD)
}
