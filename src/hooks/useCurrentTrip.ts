import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { Socket } from "socket.io-client";

import { getErrorMessage, readSession, refreshSessionForSocket } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { localizedErrorMessage } from "../utils/localizedErrorMessage";
import { getCurrentTrip } from "../services/trips";
import { subscribeTruckWhenReady } from "../services/warRoomSubscription";
import { createWarRoomSocket } from "../services/warRoomSocket";
import {
  createLiveState,
  matchesSelectedTruck,
  mergeWarRoomMessage,
} from "../services/warRoomTrip";
import type { DriverTrip } from "../services/trips";

type ConnectionStatus =
  | "idle"
  | "loading"
  | "connecting"
  | "syncing"
  | "connected"
  | "reconnecting"
  | "error";

const SNAPSHOT_TIMEOUT_MS = 15_000;

const socketErrorMessage = (value: unknown, fallback: string, language: "ta" | "en") => {
  if (language === "ta") return fallback;
  if (value !== null && typeof value === "object" && "message" in value) {
    const message = (value as { message: unknown }).message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message)) return message.filter((part) => typeof part === "string").join(", ");
    return getErrorMessage(message, fallback);
  }
  return getErrorMessage(value, fallback);
};

/** Loads the current trip once per screen focus, then keeps it live via War Room events. */
export const useCurrentTrip = (companyId?: string) => {
  const { language, t } = useLanguage();
  const languageRef = useRef(language);
  const translateRef = useRef(t);
  useEffect(() => {
    languageRef.current = language;
    translateRef.current = t;
  }, [language, t]);
  const [trip, setTrip] = useState<DriverTrip | null>(null);
  const [location, setLocation] = useState<DriverTrip["position"]>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("loading");
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);
  const refreshAction = useRef<(() => Promise<void>) | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let loadRequest = 0;
      let socket: Socket | null = null;
      let snapshotReceived = false;
      let snapshotTimeout: ReturnType<typeof setTimeout> | null = null;
      let liveState = createLiveState(null);
      let subscription: { companyId: string; truckNumber: string } | null = null;
      let stopTruckSubscription: (() => void) | null = null;

      const clearSnapshotTimeout = () => {
        if (snapshotTimeout) clearTimeout(snapshotTimeout);
        snapshotTimeout = null;
      };

      const disconnectSocket = () => {
        clearSnapshotTimeout();
        stopTruckSubscription?.();
        stopTruckSubscription = null;
        if (socket) {
          socket.off();
          socket.disconnect();
          socket = null;
        }
        subscription = null;
      };

      const applyMessage = (
        message: unknown,
        kind: "snapshot" | "location" | "trip",
        requestId: number,
      ) => {
        if (!active || requestId !== loadRequest || !subscription) return false;
        if (!matchesSelectedTruck(message, subscription.companyId, subscription.truckNumber)) {
          return false;
        }

        liveState = mergeWarRoomMessage(
          liveState,
          message,
          subscription.companyId,
          subscription.truckNumber,
          kind,
        );
        setTrip(liveState.trip);
        setLocation(liveState.location);
        setLastUpdatedAt(new Date());
        if (liveState.completed) {
          setConnectionStatus("idle");
          setError(null);
          disconnectSocket();
        }
        return true;
      };

      const startSocket = async (initialTrip: DriverTrip, requestId: number) => {
        const session = await readSession();
        if (!active || requestId !== loadRequest) return;
        if (!session?.accessToken) {
          setConnectionStatus("error");
          setError(translateRef.current("error.sessionUnavailable"));
          return;
        }
        if (!companyId) {
          setConnectionStatus("error");
          setError(translateRef.current("error.companyUnavailable"));
          return;
        }

        subscription = {
          companyId,
          truckNumber: initialTrip.trip.truckNumber,
        };
        socket = createWarRoomSocket();

        const onConnect = () => {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("syncing");
        };

        const onReady = () => {
          if (!active || requestId !== loadRequest || !socket || !subscription) return;
          snapshotReceived = false;
          setConnectionStatus("syncing");
          setError(null);
          clearSnapshotTimeout();
          snapshotTimeout = setTimeout(() => {
            if (active && !snapshotReceived) {
              setConnectionStatus("error");
              setError(translateRef.current("error.snapshotTimeout"));
            }
          }, SNAPSHOT_TIMEOUT_MS);
        };

        const onSnapshot = (message: unknown) => {
          if (!applyMessage(message, "snapshot", requestId)) return;
          snapshotReceived = true;
          clearSnapshotTimeout();
          if (liveState.completed) return;
          setConnectionStatus("connected");
          setError(null);
        };

        const onLocation = (message: unknown) => {
          applyMessage(message, "location", requestId);
        };

        const onTripEvent = (message: unknown) => {
          applyMessage(message, "trip", requestId);
        };

        const onDisconnect = (reason: string) => {
          if (!active || requestId !== loadRequest) return;
          clearSnapshotTimeout();
          setConnectionStatus("reconnecting");
          setError(translateRef.current("error.liveDisconnected"));

          if (reason === "io server disconnect") {
            void refreshSessionForSocket().then((token) => {
              if (!active || requestId !== loadRequest) return;
              if (token) socket?.connect();
              else {
                setConnectionStatus("error");
                setError(translateRef.current("error.sessionExpired"));
              }
            });
          }
        };

        const onConnectError = (connectError: unknown) => {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("reconnecting");
          setError(
            socketErrorMessage(
              connectError,
              translateRef.current("error.liveConnect"),
              languageRef.current,
            ),
          );
        };

        const onException = (message: unknown) => {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("error");
          setError(
            socketErrorMessage(
              message,
              translateRef.current("error.liveSubscription"),
              languageRef.current,
            ),
          );
        };

        socket.on("connect", onConnect);
        socket.on("truck_location_snapshot", onSnapshot);
        socket.on("truck_location", onLocation);
        socket.on("trip_event", onTripEvent);
        socket.on("disconnect", onDisconnect);
        socket.on("connect_error", onConnectError);
        socket.on("exception", onException);
        stopTruckSubscription = subscribeTruckWhenReady(socket, subscription, onReady);
        socket.connect();
      };

      const loadCurrentTrip = async (manual: boolean) => {
        const requestId = ++loadRequest;
        disconnectSocket();
        liveState = createLiveState(null);
        setTrip(null);
        setLocation(null);
        setIsLoading(true);
        setIsRefreshing(manual);
        setError(null);
        setConnectionStatus("loading");
        setLastUpdatedAt(null);

        try {
          const initialTrip = await getCurrentTrip();
          if (!active || requestId !== loadRequest) return;

          liveState = createLiveState(initialTrip);
          setTrip(initialTrip);
          setLocation(initialTrip?.position ?? null);

          if (!initialTrip) {
            setConnectionStatus("idle");
            return;
          }

          setConnectionStatus("connecting");
          void startSocket(initialTrip, requestId).catch((startError: unknown) => {
            if (!active || requestId !== loadRequest) return;
            setConnectionStatus("error");
            setError(localizedErrorMessage(startError, languageRef.current, "error.liveStart"));
          });
        } catch (loadError: unknown) {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("error");
          setError(localizedErrorMessage(loadError, languageRef.current, "error.tripLoad"));
        } finally {
          if (active && requestId === loadRequest) {
            setIsLoading(false);
            setIsRefreshing(false);
          }
        }
      };

      refreshAction.current = () => loadCurrentTrip(true);
      void loadCurrentTrip(false);

      return () => {
        active = false;
        loadRequest += 1;
        refreshAction.current = null;
        disconnectSocket();
      };
    }, [companyId]),
  );

  const refresh = useCallback(async () => {
    await refreshAction.current?.();
  }, []);

  return {
    trip,
    location,
    isLoading,
    isRefreshing,
    refresh,
    error,
    connectionStatus,
    lastUpdatedAt,
  };
};
