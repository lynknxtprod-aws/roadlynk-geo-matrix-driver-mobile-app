import { io } from "socket.io-client";

import { BASE_URL, readSession } from "./api";

export const createWarRoomSocket = () =>
  io(`${BASE_URL}/war-room`, {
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
