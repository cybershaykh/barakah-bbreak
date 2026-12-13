package expo.modules.waqfahshield

import android.content.Context

/** Everything the shield needs, kept on-device in SharedPreferences. Nothing is sent anywhere. */
class ShieldStore(context: Context) {
  private val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  var monitoredPackages: Set<String>
    get() = HashSet(prefs.getStringSet(KEY_MONITORED, emptySet()) ?: emptySet())
    set(value) = prefs.edit().putStringSet(KEY_MONITORED, HashSet(value)).apply()

  var triggerMode: String
    get() = prefs.getString(KEY_MODE, MODE_OPEN) ?: MODE_OPEN
    set(value) = prefs.edit().putString(KEY_MODE, value).apply()

  var triggerMinutes: Int
    get() = prefs.getInt(KEY_MINUTES, DEFAULT_MINUTES).coerceIn(1, 120)
    set(value) = prefs.edit().putInt(KEY_MINUTES, value.coerceIn(1, 120)).apply()

  var continueMinutes: Int
    get() = prefs.getInt(KEY_CONTINUE_MINUTES, CONTINUE_MINUTES).coerceIn(1, 60)
    set(value) = prefs.edit().putInt(KEY_CONTINUE_MINUTES, value.coerceIn(1, 60)).apply()

  var contentPack: String?
    get() = prefs.getString(KEY_CONTENT, null)
    set(value) = prefs.edit().putString(KEY_CONTENT, value).apply()

  var lastQuoteIndex: Int
    get() = prefs.getInt(KEY_LAST_QUOTE, -1)
    set(value) = prefs.edit().putInt(KEY_LAST_QUOTE, value).apply()

  fun snoozedUntil(pkg: String): Long = prefs.getLong("snooze:$pkg", 0L)

  fun snooze(pkg: String, minutes: Int) {
    val safeMinutes = minutes.coerceIn(1, 60)
    prefs.edit().putLong("snooze:$pkg", System.currentTimeMillis() + safeMinutes * 60_000L).apply()
  }

  fun clearSnooze(pkg: String) {
    prefs.edit().remove("snooze:$pkg").apply()
  }

  fun count(stat: String): Int = prefs.getInt("stat:$stat", 0)

  @Synchronized
  fun increment(stat: String) {
    prefs.edit().putInt("stat:$stat", count(stat) + 1).apply()
  }

  @Synchronized
  fun resetStats() {
    prefs.edit()
      .putInt("stat:$STAT_PAUSES", 0)
      .putInt("stat:$STAT_EXITED", 0)
      .putInt("stat:$STAT_CONTINUED", 0)
      .putInt("stat:$STAT_DHIKR", 0)
      .apply()
  }

  fun getFlag(key: String): Boolean = prefs.getBoolean("flag:$key", false)

  fun setFlag(key: String, value: Boolean) = prefs.edit().putBoolean("flag:$key", value).apply()

  companion object {
    private const val PREFS = "waqfah_shield"
    private const val KEY_MONITORED = "monitored_packages"
    private const val KEY_MODE = "trigger_mode"
    private const val KEY_MINUTES = "trigger_minutes"
    private const val KEY_CONTINUE_MINUTES = "continue_minutes"
    private const val KEY_CONTENT = "content_pack"
    private const val KEY_LAST_QUOTE = "last_quote"

    const val MODE_OPEN = "open"
    const val MODE_DURATION = "duration"
    const val DEFAULT_MINUTES = 5
    const val CONTINUE_MINUTES = 5

    val ALLOWED_MINUTES = listOf(1, 2, 5, 7, 10)

    const val STAT_PAUSES = "pauses_taken"
    const val STAT_EXITED = "sessions_exited"
    const val STAT_CONTINUED = "continued"
    const val STAT_DHIKR = "dhikr"
  }
}
