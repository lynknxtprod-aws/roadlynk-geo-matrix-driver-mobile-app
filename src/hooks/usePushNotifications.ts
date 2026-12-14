import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAlarm } from '../context/AlarmContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { localizedErrorMessage } from '../utils/localizedErrorMessage';
import { dismissBackgroundAlarm } from '../services/alarm';
import { getErrorMessage } from '../services/api';
import {
  getInitialPush,
  isBagCountPush,
  PushMessage,
  registerForPush,
  subscribeToPushMessages,
  subscribeToTokenRefresh,
} from '../services/push';
import { ActiveTrip, getActiveTrip, isDistanceAlertActive } from '../services/trips';

/** Trip whose alarm the driver already closed; kept across app restarts. */
const CLOSED_ALARM_TRIP_KEY = 'roadlynk.closedAlarmTripId';

/**
 * Push + distance-alarm wiring for a logged-in driver. Mounted by the Main navigator, so it
 * runs after login and on every app start while logged in, and stops on logout.
 *
 * - Registers this phone's FCM token (POST /api/driver-notifications/register) and
 *   re-registers it when Firebase rotates it.
 * - Distance alert push (tapped, or received while the app is open), app start and back to
 *   foreground: if the active trip's distance alert fired, ring the full-screen alarm. It is
 *   only a warning: closing it is all the driver does, and it won't ring again for that trip.
 */
export const usePushNotifications = () => {
  const { triggerAlarm, stop: stopAlarm } = useAlarm();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const initialHandled = useRef(false);
  const closedTripId = useRef<string | null>(null);
  // The active-trip request in flight, shared by every caller that asks meanwhile.
  const inFlight = useRef<Promise<ActiveTrip | null> | null>(null);

  /** The active trip if its distance alert fired, else null. Concurrent calls share one request. */
  const fetchAlertTrip = useCallback((): Promise<ActiveTrip | null> => {
    inFlight.current ??= getActiveTrip()
      .then((trip) => (trip && isDistanceAlertActive(trip) ? trip : null))
      .finally(() => {
        inFlight.current = null;
      });
    return inFlight.current;
  }, []);

  /** Alert fired and not closed yet → alarm. Otherwise → silence any background alarm. */
  const checkDistanceAlert = useCallback(
    async (source: 'push' | 'check') => {
      try {
        const trip = await fetchAlertTrip();
        const storedTripId = await AsyncStorage.getItem(CLOSED_ALARM_TRIP_KEY).catch(() => null);
        if (!trip || trip._id === closedTripId.current || trip._id === storedTripId) {
          dismissBackgroundAlarm();
          return;
        }

        await triggerAlarm({
          // The app's own text: the server's push still asks for a bag count.
          title: t('push.distanceTitle'),
          message: t('push.distanceMessage', { truck: trip.truck.truckNumber }),
          onClosed: () => {
            closedTripId.current = trip._id;
            AsyncStorage.setItem(CLOSED_ALARM_TRIP_KEY, trip._id).catch(() => {});
          },
        });
      } catch (e) {
        // App-side checks stay quiet; only a push deserves an error message.
        if (source === 'push') {
          showToast({
            type: 'error',
            message: localizedErrorMessage(e, language, 'push.alertError'),
          });
        }
      }
    },
    [fetchAlertTrip, language, showToast, t, triggerAlarm],
  );

  const handlePush = useCallback(
    (msg: PushMessage) => {
      if (isBagCountPush(msg)) checkDistanceAlert('push');
    },
    [checkDistanceAlert],
  );

  // Logged out (this hook unmounts): don't leave the alarm ringing.
  useEffect(() => () => void stopAlarm(), [stopAlarm]);

  // Register for push and keep the token current.
  useEffect(() => {
    registerForPush().catch((e) => console.warn('[push] registration failed', getErrorMessage(e)));
    return subscribeToTokenRefresh();
  }, []);

  // App start (or opened by tapping the notification), taps and foreground pushes.
  useEffect(() => {
    let cancelled = false;
    if (!initialHandled.current) {
      initialHandled.current = true;
      getInitialPush()
        .catch(() => null)
        .then((msg) => {
          if (cancelled) return;
          if (msg && isBagCountPush(msg)) handlePush(msg);
          else checkDistanceAlert('check');
        });
    }

    const unsubscribe = subscribeToPushMessages({
      onOpened: handlePush,
      // FCM shows no banner while the app is open, so ring the alarm directly.
      onForeground: handlePush,
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [handlePush, checkDistanceAlert]);

  // Re-check when the app returns to the foreground.
  useEffect(() => {
    let previous = AppState.currentState;
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && previous !== 'active') checkDistanceAlert('check');
      previous = next;
    });
    return () => sub.remove();
  }, [checkDistanceAlert]);
};
