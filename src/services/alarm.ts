import { AppState, Vibration } from 'react-native';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { AndroidAudioUsage, AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';

import {
  cancelAlarmNotification,
  maximizeAlarmVolume,
  releaseLockScreen,
  restoreAlarmVolume,
  showAlarmNotification,
} from '../../modules/trip-alarm';

const ALARM_SOUND = require('../../assets/sounds/alarm.wav');

/** Android channel for the alarm notification (also created natively, same settings). */
const ALARM_CHANNEL_ID = 'alarm';

// Vibrate 0.8 s, pause 0.4 s, repeat.
const VIBRATION_PATTERN = [0, 800, 400];

let player: AudioPlayer | null = null;
/** Changes on every start/stop, so a start that was still loading knows it's outdated. */
let startId = 0;

/** Creates the alarm channel and asks for notification permission. Safe to call repeatedly. */
export async function prepareAlarm(): Promise<boolean> {
  // Expo Go can't create notification channels.
  if (!isRunningInExpoGo()) {
    await Notifications.setNotificationChannelAsync(ALARM_CHANNEL_ID, {
      name: 'Alarms',
      description: 'Trip alarms from RoadLynk',
      importance: AndroidImportance.MAX,
      vibrationPattern: [0, 800, 400, 800],
      bypassDnd: true,
      lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
      sound: 'alarm.wav', // bundled via the expo-notifications plugin in app.json
      audioAttributes: { usage: AndroidAudioUsage.ALARM },
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/**
 * Starts (or takes over) the alarm.
 * - App on screen: looping in-app sound at max volume (also in silent mode) + vibration.
 *   The full-screen AlarmModal shows meanwhile. Any background alarm notification is
 *   cancelled, because its sound would duck (quieten) the in-app one.
 * - App not on screen: the native alarm notification, which loops its sound until it's
 *   cancelled and, on a locked phone, turns the screen on and opens the app.
 * Calling it again while ringing is safe.
 */
export async function startAlarm(title: string, body: string): Promise<void> {
  maximizeAlarmVolume();

  if (AppState.currentState !== 'active') {
    showAlarmNotification(title, body);
    return;
  }

  cancelAlarmNotification();
  if (player) return; // already ringing in the app
  const id = ++startId;

  await setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
  });
  // Closed, or started again, while the audio mode was being set.
  if (id !== startId) return;
  player = createAudioPlayer(ALARM_SOUND);
  player.loop = true;
  player.volume = 1;
  player.play();

  Vibration.vibrate(VIBRATION_PATTERN, true);
}

/** Stops everything: in-app sound, vibration, the alarm notification, lock-screen display, volume. */
export async function stopAlarm(): Promise<void> {
  startId++;
  Vibration.cancel();
  if (player) {
    player.pause();
    player.remove();
    player = null;
  }
  cancelAlarmNotification();
  releaseLockScreen();
  restoreAlarmVolume(); // back to the driver's own volume levels
}

/**
 * The app is open and nothing needs the alarm any more (e.g. the driver already closed
 * it for this trip): silence a ringing background notification, unless the in-app alarm runs.
 */
export function dismissBackgroundAlarm() {
  cancelAlarmNotification();
  if (player) return;
  releaseLockScreen();
  restoreAlarmVolume();
}
