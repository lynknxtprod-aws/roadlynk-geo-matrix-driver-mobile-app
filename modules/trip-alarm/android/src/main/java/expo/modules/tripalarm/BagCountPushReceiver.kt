package expo.modules.tripalarm

import android.app.ActivityManager
import android.app.KeyguardManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import android.os.Process

/**
 * Rings the alarm for the server's "bag_count_required" push without JavaScript.
 *
 * RN Firebase hands a push to JS `onMessage` whenever it thinks the app is in the
 * foreground, which includes the app being the top app while the phone is locked; JS
 * then doesn't run until the phone is unlocked. So whenever the driver can't see the
 * app (locked, screen off, or another app on top, or the app closed) this posts the
 * native alarm notification: looping alarm sound, and on a locked phone the screen turns
 * on and the app opens over the lock screen. When the app is visible and unlocked, the
 * in-app alarm (usePushNotifications) handles it instead.
 */
class BagCountPushReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val extras = intent.extras ?: return
    // FCM data fields arrive as plain extras; notification fields as gcm.notification.* / gcm.n.*
    if (extras.getString("type") != BAG_COUNT_TYPE) return
    if (isAppVisibleAndUnlocked(context)) return

    val title = extras.getString("gcm.notification.title")
      ?: extras.getString("gcm.n.title")
      ?: "Bag count required"
    val body = extras.getString("gcm.notification.body")
      ?: extras.getString("gcm.n.body")
      ?: "Open RoadLynk and enter the bag count."

    AlarmVolume.maximize(context)
    AlarmNotification.show(context, title, body)
  }

  private fun isAppVisibleAndUnlocked(context: Context): Boolean {
    val keyguard = context.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    if (keyguard.isKeyguardLocked) return false
    val power = context.getSystemService(Context.POWER_SERVICE) as PowerManager
    if (!power.isInteractive) return false
    val activity = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
    return activity.runningAppProcesses?.any {
      it.pid == Process.myPid() && it.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
    } == true
  }

  companion object {
    private const val BAG_COUNT_TYPE = "bag_count_required"
  }
}
