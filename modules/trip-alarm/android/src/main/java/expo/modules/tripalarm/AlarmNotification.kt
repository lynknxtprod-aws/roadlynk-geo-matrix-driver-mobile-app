package expo.modules.tripalarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build

/**
 * The alarm notification for when the app isn't on screen:
 * - "alarm" channel: bundled alarm.wav on the alarm stream, max importance, bypasses DND
 * - FLAG_INSISTENT: the sound loops until the notification is cancelled
 * - full-screen intent: on a locked phone, turns the screen on and opens the app
 */
object AlarmNotification {
  // Same id as ALARM_CHANNEL_ID in src/services/alarm.ts (created there too, same settings).
  private const val CHANNEL_ID = "alarm"
  private const val NOTIFICATION_ID = 7301
  /** Set on the launch intent so the activity knows to show over the lock screen. */
  const val EXTRA_ALARM = "expo.modules.tripalarm.ALARM"

  private fun manager(context: Context) =
    context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  private fun soundUri(context: Context): Uri =
    Uri.parse("android.resource://${context.packageName}/raw/alarm")

  private fun ensureChannel(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val nm = manager(context)
    if (nm.getNotificationChannel(CHANNEL_ID) != null) return
    val channel = NotificationChannel(CHANNEL_ID, "Alarms", NotificationManager.IMPORTANCE_HIGH).apply {
      description = "Trip alarms from RoadLynk"
      setSound(
        soundUri(context),
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_ALARM)
          .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
          .build(),
      )
      enableVibration(true)
      vibrationPattern = longArrayOf(0, 800, 400, 800)
      setBypassDnd(true)
      lockscreenVisibility = Notification.VISIBILITY_PUBLIC
    }
    nm.createNotificationChannel(channel)
  }

  private fun smallIcon(context: Context): Int {
    val id = context.resources.getIdentifier("notification_icon", "drawable", context.packageName)
    return if (id != 0) id else context.applicationInfo.icon
  }

  fun show(context: Context, title: String, body: String) {
    ensureChannel(context)
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    launch.putExtra(EXTRA_ALARM, true)
    val pending = PendingIntent.getActivity(
      context,
      NOTIFICATION_ID,
      launch,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    @Suppress("DEPRECATION")
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(context, CHANNEL_ID)
    } else {
      Notification.Builder(context)
        .setPriority(Notification.PRIORITY_MAX)
        .setSound(soundUri(context), android.media.AudioManager.STREAM_ALARM)
        .setVibrate(longArrayOf(0, 800, 400, 800))
    }

    val notification = builder
      .setSmallIcon(smallIcon(context))
      .setColor(0xFFE30215.toInt())
      .setContentTitle(title)
      .setContentText(body)
      .setStyle(Notification.BigTextStyle().bigText(body))
      .setCategory(Notification.CATEGORY_ALARM)
      .setVisibility(Notification.VISIBILITY_PUBLIC)
      .setOngoing(true)
      .setAutoCancel(false)
      .setContentIntent(pending)
      .setFullScreenIntent(pending, true)
      .build()
    notification.flags = notification.flags or Notification.FLAG_INSISTENT

    manager(context).notify(NOTIFICATION_ID, notification)
  }

  fun cancel(context: Context) {
    manager(context).cancel(NOTIFICATION_ID)
  }
}
