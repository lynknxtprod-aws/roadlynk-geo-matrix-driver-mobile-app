import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { useAlarm } from '../context/AlarmContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { localizedErrorMessage } from '../utils/localizedErrorMessage';
import type { RootStackParamList } from '../navigation/MainNavigator';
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
import { ActiveTrip, getActiveTrip, isBagCountPending } from '../services/trips';

/**
 * Push + bag-count wiring for a logged-in driver. Mounted by the Main navigator, so it
 * runs after login and on every app start while logged in, and stops on logout.
 *
 * - Registers this phone's FCM token (POST /api/driver-notifications/register) and
 *   re-registers it when Firebase rotates it.
 * - "Bag count required" push (tapped, or received while the app is open), app start and
 *   back to foreground: if the active trip's bag count is pending, open the form and ring
 *   the full-screen alarm. "Enter bag count" hides the popup; the alarm rings until the
 *   bag count is submitted.
 */
export const usePushNotifications = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { triggerAlarm } = useAlarm();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const initialHandled = useRef(false);
  // The active-trip request in flight, shared by every caller that asks meanwhile.
  const inFlight = useRef<Promise<ActiveTrip | null> | null>(null);

  /** The active trip if its bag count is pending, else null. Concurrent calls share one request. */
  const fetchPendingTrip = useCallback((): Promise<ActiveTrip | null> => {
    inFlight.current ??= getActiveTrip()
      .then((trip) => (trip && isBagCountPending(trip) ? trip : null))
      .finally(() => {
        inFlight.current = null;
      });
    return inFlight.current;
  }, []);

  /** Pending bag count → form + alarm. Nothing pending → silence any background alarm. */
  const promptBagCount = useCallback(
    async (source: 'push' | 'check', msg?: PushMessage) => {
      try {
        const trip = await fetchPendingTrip();
        if (!trip) {
          dismissBackgroundAlarm();
          return;
        }

        const state = navigation.getState();
        if (state?.routes[state.index]?.name !== 'BagCount') {
          navigation.navigate('BagCount', { tripId: trip._id, truckNumber: trip.truck.truckNumber });
        }

        triggerAlarm({
          title: language === 'ta' ? t('push.bagRequired') : msg?.notification?.title ?? t('push.bagRequired'),
          message:
            language === 'ta'
              ? t('push.bagMessage', { truck: trip.truck.truckNumber })
              : msg?.notification?.body ?? t('push.bagMessage', { truck: trip.truck.truckNumber }),
          stopLabel: t('home.enterBagCount'),
          keepRinging: true,
        });
      } catch (e) {
        // App-side checks stay quiet; only a push deserves an error message.
        if (source === 'push') {
          showToast({
            type: 'error',
            message: localizedErrorMessage(e, language, 'push.openBagError'),
          });
        }
      }
    },
    [fetchPendingTrip, language, navigation, showToast, t, triggerAlarm],
  );

  const handlePush = useCallback(
    (msg: PushMessage) => {
      if (isBagCountPush(msg)) promptBagCount('push', msg);
    },
    [promptBagCount],
  );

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
          else promptBagCount('check');
        });
    }

    const unsubscribe = subscribeToPushMessages({
      onOpened: handlePush,
      // FCM shows no banner while the app is open, so go straight to the form.
      onForeground: handlePush,
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [handlePush, promptBagCount]);

  // Re-check when the app returns to the foreground.
  useEffect(() => {
    let previous = AppState.currentState;
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && previous !== 'active') promptBagCount('check');
      previous = next;
    });
    return () => sub.remove();
  }, [promptBagCount]);
};
