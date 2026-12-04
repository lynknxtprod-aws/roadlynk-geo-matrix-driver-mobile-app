package expo.modules.tripalarm

import android.content.Context
import android.media.AudioManager

/**
 * Raises the media + alarm volume to maximum and restores the driver's own levels later.
 * Saved levels live in SharedPreferences so a restore still works if the alarm was started
 * by a background push in an earlier process.
 */
object AlarmVolume {
  // expo-audio plays on the media stream; the alarm notification uses the alarm stream.
  private val STREAMS = intArrayOf(AudioManager.STREAM_MUSIC, AudioManager.STREAM_ALARM)
  private const val PREFS = "expo.modules.tripalarm.volume"

  fun maximize(context: Context) {
    val am = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val edit = prefs.edit()
    for (stream in STREAMS) {
      try {
        val key = "stream_$stream"
        if (!prefs.contains(key)) edit.putInt(key, am.getStreamVolume(stream))
        am.setStreamVolume(stream, am.getStreamMaxVolume(stream), 0)
      } catch (e: SecurityException) {
        // Do Not Disturb can block volume changes; the alarm still plays.
      }
    }
    edit.apply()
  }

  fun restore(context: Context) {
    val am = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val edit = prefs.edit()
    for (stream in STREAMS) {
      val key = "stream_$stream"
      if (!prefs.contains(key)) continue
      try {
        am.setStreamVolume(stream, prefs.getInt(key, am.getStreamVolume(stream)), 0)
      } catch (e: SecurityException) {
        // Ignore.
      }
      edit.remove(key)
    }
    edit.apply()
  }
}
