package expo.modules.tripalarm

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener
import java.lang.ref.WeakReference

/** Shows the app over the lock screen when it was opened by the alarm notification. */
class TripAlarmPackage : Package {
  override fun createReactActivityLifecycleListeners(activityContext: Context?): List<ReactActivityLifecycleListener> =
    listOf(TripAlarmActivityListener())
}

private class TripAlarmActivityListener : ReactActivityLifecycleListener {
  private var activity: WeakReference<Activity>? = null

  private fun handle(activity: Activity, intent: Intent?) {
    if (intent?.getBooleanExtra(AlarmNotification.EXTRA_ALARM, false) == true) {
      LockScreen.allow(activity, true)
    }
  }

  override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {
    this.activity = WeakReference(activity)
    handle(activity, activity.intent)
  }

  override fun onResume(activity: Activity) {
    this.activity = WeakReference(activity)
  }

  override fun onNewIntent(intent: Intent?): Boolean {
    activity?.get()?.let { handle(it, intent) }
    return false // let React Native handle the intent as usual
  }
}
