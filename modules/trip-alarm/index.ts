import { requireOptionalNativeModule } from 'expo';

/**
 * Local native module (Android only) for the trip alarm. On iOS, in Expo Go or
 * before the next native build every call does nothing.
 */
type TripAlarmModule = {
  maximizeVolume(): boolean;
  restoreVolume(): boolean;
  showAlarmNotification(title: string, body: string): boolean;
  cancelAlarmNotification(): boolean;
  releaseLockScreen(): boolean;
};

const native = requireOptionalNativeModule<TripAlarmModule>('TripAlarm');

const call = (fn: (m: TripAlarmModule) => void) => {
  try {
    if (native) fn(native);
  } catch (e) {
    console.warn('[alarm] native call failed', e);
  }
};

/** Media + alarm volume to maximum (the driver's levels are saved for restoreAlarmVolume). */
export const maximizeAlarmVolume = () => call((m) => m.maximizeVolume());

/** Puts the driver's own volume levels back. */
export const restoreAlarmVolume = () => call((m) => m.restoreVolume());

/**
 * Alarm notification for when the app isn't on screen: loops the alarm sound until
 * cancelled, and on a locked phone turns the screen on and opens the app.
 */
export const showAlarmNotification = (title: string, body: string) =>
  call((m) => m.showAlarmNotification(title, body));

export const cancelAlarmNotification = () => call((m) => m.cancelAlarmNotification());

/** Stop showing the app over the lock screen. */
export const releaseLockScreen = () => call((m) => m.releaseLockScreen());
