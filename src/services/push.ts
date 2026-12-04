import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import api from './api';

/**
 * Push notifications through Firebase Cloud Messaging (@react-native-firebase/messaging), Android.
 * FCM needs a development/production build: in Expo Go (no Firebase native module) every
 * function here is a no-op so the rest of the app still runs.
 */

type MessagingModule = typeof import('@react-native-firebase/messaging');

/** The fields of an FCM RemoteMessage the app uses. All `data` values are strings. */
export type PushMessage = {
  data?: { [key: string]: unknown };
  notification?: { title?: string; body?: string };
};

/** `data.type` of the server's bag-count push (data also has tripId, truckNumber, …). */
export const BAG_COUNT_PUSH_TYPE = 'bag_count_required';

/** Android channel the server posts to (server env FCM_ANDROID_CHANNEL_ID). */
export const ALERTS_CHANNEL_ID = 'alerts';

let messagingModule: MessagingModule | null | undefined;

/** Loads @react-native-firebase/messaging, or null where it can't run (Expo Go, not Android). */
const loadMessaging = (): MessagingModule | null => {
  if (messagingModule !== undefined) return messagingModule;
  messagingModule = null;
  if (Platform.OS !== 'android' || isRunningInExpoGo()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    messagingModule = require('@react-native-firebase/messaging') as MessagingModule;
  } catch (e) {
    console.warn('[push] Firebase messaging is not available in this build', e);
  }
  return messagingModule;
};

export const isBagCountPush = (msg: PushMessage | null | undefined) => msg?.data?.type === BAG_COUNT_PUSH_TYPE;

/**
 * Must run in the entry file (index.ts) before the app registers; RN Firebase expects a
 * background handler. The alarm for a push that arrives while the driver can't see the
 * app (locked, background, closed) is rung natively by BagCountPushReceiver in
 * modules/trip-alarm, which doesn't depend on JavaScript running.
 */
export function registerBackgroundMessageHandler() {
  const m = loadMessaging();
  if (!m) return;
  m.setBackgroundMessageHandler(m.getMessaging(), async () => {});
}

/** Creates the high-importance channel the server posts bag-count pushes to. */
async function ensureAlertsChannel() {
  // Android never changes the sound of an existing channel, so recreate one that was
  // created without the default sound (e.g. by an earlier build of the app).
  const existing = await Notifications.getNotificationChannelAsync(ALERTS_CHANNEL_ID);
  if (existing && existing.sound !== 'default') {
    await Notifications.deleteNotificationChannelAsync(ALERTS_CHANNEL_ID);
  }
  // Leaving `sound` out gives the system default sound (a string means a custom file).
  await Notifications.setNotificationChannelAsync(ALERTS_CHANNEL_ID, {
    name: 'Trip alerts',
    description: 'Bag count requests and other trip alerts',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 400, 200, 400],
  });
}

/** POST /api/driver-notifications/register with this phone's FCM token. */
const sendPushToken = (fcmToken: string) =>
  api.post('/api/driver-notifications/register', { fcmToken, platform: 'android' });

/**
 * Asks for notification permission (Android 13+), creates the channel and registers the
 * FCM token. Run after login and on every app start while logged in. Returns false when
 * push isn't available or the driver declined notifications.
 */
export async function registerForPush(): Promise<boolean> {
  const m = loadMessaging();
  if (!m) return false;
  await ensureAlertsChannel();
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && !(await Notifications.requestPermissionsAsync()).granted) return false;
  await sendPushToken(await m.getToken(m.getMessaging()));
  return true;
}

/** Firebase can rotate the token at any time; re-register it while logged in. */
export function subscribeToTokenRefresh(): () => void {
  const m = loadMessaging();
  if (!m) return () => {};
  return m.onTokenRefresh(m.getMessaging(), (token) => {
    sendPushToken(token).catch((e) => console.warn('[push] could not re-register the refreshed token', e));
  });
}

type PushHandlers = {
  /** The driver tapped the server's notification (app was in the background). */
  onOpened: (msg: PushMessage) => void;
  /** A push arrived while the app is open (FCM shows no banner in the foreground). */
  onForeground: (msg: PushMessage) => void;
};

/** Subscribes to taps and foreground pushes; returns the unsubscribe function. */
export function subscribeToPushMessages({ onOpened, onForeground }: PushHandlers): () => void {
  const m = loadMessaging();
  if (!m) return () => {};
  const messaging = m.getMessaging();
  const offOpened = m.onNotificationOpenedApp(messaging, onOpened);
  const offMessage = m.onMessage(messaging, onForeground);
  return () => {
    offOpened();
    offMessage();
  };
}

/** The server notification that launched the app from a closed state, if any. */
export async function getInitialPush(): Promise<PushMessage | null> {
  const m = loadMessaging();
  if (!m) return null;
  return m.getInitialNotification(m.getMessaging());
}
