import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { getErrorMessage } from '../services/api';
import { DriverTrip, getCurrentTrip } from '../services/trips';

export const TRIP_POLL_INTERVAL_MS = 30_000;

/**
 * Loads the driver's current trip and refreshes it every 30 s while the app is
 * open. Polling pauses in the background and resumes (with an immediate
 * refresh) when the app comes back to the foreground.
 */
export const useCurrentTrip = () => {
  const [trip, setTrip] = useState<DriverTrip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) return; // never stack requests on a slow network
    inFlight.current = true;
    try {
      const next = await getCurrentTrip();
      setTrip(next);
      setError(null);
      setUpdatedAt(new Date());
    } catch (e) {
      // A 401 RDL30003 is handled globally (api.ts → AuthContext logs out).
      // Keep showing the last known trip; just surface the error.
      setError(getErrorMessage(e, 'Could not load your trip.'));
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer) return;
      refresh();
      timer = setInterval(refresh, TRIP_POLL_INTERVAL_MS);
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    if (AppState.currentState !== 'background') start();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') start();
      else if (state === 'background') stop();
    });

    return () => {
      stop();
      sub.remove();
    };
  }, [refresh]);

  return { trip, isLoading, error, updatedAt, refresh };
};
