import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { Socket } from "socket.io-client";

import { getErrorMessage, readSession, refreshSessionForSocket } from "../services/api";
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

const socketErrorMessage = (value: unknown, fallback: string) => {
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
          setError("Your driver session is unavailable. Please sign in again.");
          return;
        }
        if (!companyId) {
          setConnectionStatus("error");
          setError("Your company information is unavailable; live tracking cannot connect.");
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
              setError("The live trip snapshot was not received. Check your connection.");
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
          setError("Live connection lost. Reconnecting…");

          if (reason === "io server disconnect") {
            void refreshSessionForSocket().then((token) => {
              if (!active || requestId !== loadRequest) return;
              if (token) socket?.connect();
              else {
                setConnectionStatus("error");
                setError("Your session expired. Please sign in again.");
              }
            });
          }
        };

        const onConnectError = (connectError: unknown) => {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("reconnecting");
          setError(socketErrorMessage(connectError, "Could not connect to live trip updates."));
        };

        const onException = (message: unknown) => {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("error");
          setError(socketErrorMessage(message, "The live trip subscription failed."));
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
            setError(getErrorMessage(startError, "Could not start live trip updates."));
          });
        } catch (loadError: unknown) {
          if (!active || requestId !== loadRequest) return;
          setConnectionStatus("error");
          setError(getErrorMessage(loadError, "Could not load your trip."));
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
