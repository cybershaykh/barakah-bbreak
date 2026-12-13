package expo.modules.waqfahshield

import org.json.JSONArray
import org.json.JSONObject
import kotlin.random.Random

data class Reflection(val arabic: String, val english: String, val source: String)

/** Picks a reflection from the content pack the app saved, never the same one twice in a row. */
object QuotePicker {
  // Used only if the app has not saved its content pack yet.
  private val fallback = Reflection(
    arabic = "",
    english = "By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.",
    source = "Qur'an 103:1–3",
  )

  fun next(store: ShieldStore): Reflection {
    val items = parse(store.contentPack)
    if (items.isEmpty()) return fallback
    var index = Random.nextInt(items.size)
    if (items.size > 1 && index == store.lastQuoteIndex) index = (index + 1) % items.size
    store.lastQuoteIndex = index
    return items[index]
  }

  private const val FALLBACK_NUDGE = "Go touch grass. It has been glorifying Allah all day without a single notification."

  fun nextNudge(store: ShieldStore): String {
    val array = pack(store.contentPack)?.optJSONArray("nudges") ?: return FALLBACK_NUDGE
    if (array.length() == 0) return FALLBACK_NUDGE
    return array.optString(Random.nextInt(array.length()), FALLBACK_NUDGE)
  }

  /** The app saves {"reflections": [...], "nudges": [...]}. */
  private fun pack(json: String?): JSONObject? =
    if (json.isNullOrBlank()) null else try { JSONObject(json) } catch (e: Exception) { null }

  private fun parse(json: String?): List<Reflection> {
    return try {
      val array = pack(json)?.optJSONArray("reflections") ?: return emptyList()
      (0 until array.length()).mapNotNull { i ->
        val o = array.optJSONObject(i) ?: return@mapNotNull null
        val english = o.optString("english")
        if (english.isBlank()) null
        else Reflection(o.optString("arabic"), english, o.optString("source"))
      }
    } catch (e: Exception) {
      emptyList()
    }
  }
}
