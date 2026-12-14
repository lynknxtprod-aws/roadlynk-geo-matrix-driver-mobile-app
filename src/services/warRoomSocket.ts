import { io } from "socket.io-client";

import { BASE_URL, readSession } from "./api";

export const createWarRoomSocket = () => {
  const socket = io(`${BASE_URL}/war-room`, {
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 15000,
    auth: (callback) => {
      void readSession().then((session) => {
        callback(session?.accessToken ? { token: session.accessToken } : {});
      });
    },
  });

  // Development only: print every message the server sends, in full.
  if (__DEV__) {
    socket.onAny((event: string, ...args: unknown[]) => {
      console.log(`[war-room] ${event}`, ...args.map((arg) => JSON.stringify(arg, null, 2)));
    });
  }

  return socket;
};
