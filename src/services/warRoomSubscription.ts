type TruckSubscription = {
  companyId: string;
  truckNumber: string;
};

export type WarRoomSocket = {
  connected: boolean;
  on: (event: "war_room_ready", listener: () => void) => unknown;
  off: (event: "war_room_ready", listener: () => void) => unknown;
  emit: (
    event: "subscribe_truck_location" | "unsubscribe_truck_location",
    payload: TruckSubscription,
  ) => unknown;
};

export const subscribeTruckWhenReady = (
  socket: WarRoomSocket,
  subscription: TruckSubscription,
  onReady: () => void,
) => {
  let active = true;
  let subscribed = false;

  const handleReady = () => {
    if (!active) return;
    socket.emit("subscribe_truck_location", subscription);
    subscribed = true;
    onReady();
  };

  socket.on("war_room_ready", handleReady);

  return () => {
    active = false;
    socket.off("war_room_ready", handleReady);
    if (socket.connected && subscribed) {
      socket.emit("unsubscribe_truck_location", subscription);
    }
  };
};
