package expo.modules.tripalarm

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Native side of the trip alarm (Android):
 * - max volume while ringing, restored afterwards
 * - an "alarm" notification that loops its sound and can open the app over the lock
 *   screen, so the alarm rings while the app is in the background, closed or locked.
 */
class TripAlarmModule : Module() {
  private val context: Context?
    get() = appContext.reactContext?.applicationContext

  override fun definition() = ModuleDefinition {
    Name("TripAlarm")

    Function("maximizeVolume") {
      context?.let { AlarmVolume.maximize(it) } != null
    }

    Function("restoreVolume") {
      context?.let { AlarmVolume.restore(it) } != null
    }

    Function("showAlarmNotification") { title: String, body: String ->
      context?.let { AlarmNotification.show(it, title, body) } != null
    }

    Function("cancelAlarmNotification") {
      context?.let { AlarmNotification.cancel(it) } != null
    }


    // Stop showing the app over the lock screen (after the alarm is handled).
    Function("releaseLockScreen") {
      val activity = appContext.currentActivity
      activity?.runOnUiThread { LockScreen.allow(activity, false) }
      activity != null
    }
  }
}
