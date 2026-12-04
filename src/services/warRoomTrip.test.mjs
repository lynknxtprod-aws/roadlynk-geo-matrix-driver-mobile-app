import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createLiveState,
  matchesSelectedTruck,
  mergeWarRoomMessage,
} from "./warRoomTrip.ts";
import { subscribeTruckWhenReady } from "./warRoomSubscription.ts";

const companyId = "company-1";
const truckNumber = "TN30CH0818";
const initialTrip = {
  trip: {
    id: "trip-1",
    truckNumber,
    startedAt: "2025-01-01T10:00:00.000Z",
    routeStatus: "on_route",
    enteredDealerLocation: false,
    bagCountPending: false,
    unloadingCompleted: false,
    distanceTravelledKm: 1,
  },
  factory: { name: "Factory", location: null },
  dealer: {
    name: "Dealer",
    location: { lat: 14, lng: 81 },
    zoneRadiusMeters: 5000,
  },
  route: [],
  routeKm: 10,
  position: {
    lat: 13,
    lng: 80,
    speedKmph: 20,
    heading: 90,
    at: "2025-01-01T10:01:00.000Z",
  },
};

class FakeWarRoomSocket {
  connected = true;
  emitted = [];
  readyListeners = new Set();

  on(_event, listener) {
    this.readyListeners.add(listener);
  }

  off(_event, listener) {
    this.readyListeners.delete(listener);
  }

  emit(event, payload) {
    this.emitted.push({ event, payload });
  }

  fireReady() {
    for (const listener of this.readyListeners) listener();
  }
}

test("subscribes only after war_room_ready and restores subscription after reconnect", () => {
  const socket = new FakeWarRoomSocket();
  const subscription = { companyId, truckNumber };
  const stop = subscribeTruckWhenReady(socket, subscription, () => {});

  assert.equal(socket.emitted.length, 0);
  socket.fireReady();
  socket.fireReady();
  assert.deepEqual(
    socket.emitted.map(({ event }) => event),
    ["subscribe_truck_location", "subscribe_truck_location"],
  );

  stop();
  assert.equal(socket.emitted.at(-1)?.event, "unsubscribe_truck_location");
  socket.fireReady();
  assert.equal(socket.emitted.length, 3);
});

test("does not emit unsubscribe after the socket has disconnected", () => {
  const socket = new FakeWarRoomSocket();
  const stop = subscribeTruckWhenReady(socket, { companyId, truckNumber }, () => {});
  socket.fireReady();
  socket.connected = false;

  stop();

  assert.deepEqual(
    socket.emitted.map(({ event }) => event),
    ["subscribe_truck_location"],
  );
});

test("filters messages by both company and normalized truck number", () => {
  assert.equal(
    matchesSelectedTruck(
      { companyId, truckNumber: "TN30-CH 0818" },
      companyId,
      truckNumber,
    ),
    true,
  );
  assert.equal(
    matchesSelectedTruck(
      { companyId: "another-company", truckNumber },
      companyId,
      truckNumber,
    ),
    false,
  );
  assert.equal(
    matchesSelectedTruck(
      { companyId, truckNumber: "TN31CH0818" },
      companyId,
      truckNumber,
    ),
    false,
  );
});

test("ignores older location and trip data", () => {
  const state = createLiveState(initialTrip);
  const next = mergeWarRoomMessage(
    state,
    {
      companyId,
      truckNumber,
      timestamp: "2025-01-01T10:00:00.000Z",
      lat: 1,
      lng: 2,
      activeTrip: {
        activeTripId: "trip-1",
        status: "active",
        distanceTravelledMeters: 9000,
        lastRecordedAt: "2025-01-01T10:00:00.000Z",
        truck: { truckNumber },
      },
    },
    companyId,
    truckNumber,
    "location",
  );

  assert.equal(next.trip?.trip.distanceTravelledKm, 1);
  assert.deepEqual(next.location, initialTrip.position);
});

test("applies newer location and active-trip fields", () => {
  const state = createLiveState(initialTrip);
  const next = mergeWarRoomMessage(
    state,
    {
      companyId,
      truckNumber,
      timestamp: "2025-01-01T10:02:00.000Z",
      lat: 14,
      lng: 81,
      speedKmph: 42,
      heading: 180,
      source: "gps",
      activeTrip: {
        activeTripId: "trip-1",
        status: "active",
        routeStatus: "deviated",
        enteredDealerLocation: true,
        unloadingCompleted: true,
        distanceTravelledMeters: 2500,
        lastRecordedAt: "2025-01-01T10:02:00.000Z",
        truck: { truckNumber },
        factory: { factoryName: "Factory" },
      },
    },
    companyId,
    truckNumber,
    "location",
  );

  assert.equal(next.trip?.trip.routeStatus, "deviated");
  assert.equal(next.trip?.trip.enteredDealerLocation, true);
  assert.equal(next.trip?.trip.unloadingCompleted, true);
  assert.equal(next.trip?.trip.distanceTravelledKm, 2.5);
  assert.equal(next.trip?.dealer?.zoneRadiusMeters, 5000);
  assert.equal(next.location?.lat, 14);
  assert.equal(next.location?.lng, 81);
  assert.equal(next.location?.at, "2025-01-01T10:02:00.000Z");
  assert.equal(typeof next.location?.receivedAt, "string");
  assert.equal(next.location?.speedKmph, 42);
  assert.equal(next.location?.heading, 180);
  assert.equal(next.location?.provider, "gps");
});

test("clears trip and location on closure and ignores later location events", () => {
  const state = createLiveState(initialTrip);
  const next = mergeWarRoomMessage(
    state,
    {
      companyId,
      truckNumber,
      event: "trip_closed",
      at: "2025-01-01T10:02:00.000Z",
      location: { lat: 15, lng: 82 },
      activeTrip: {
        activeTripId: "trip-1",
        status: "closed",
        truck: { truckNumber },
      },
    },
    companyId,
    truckNumber,
    "trip",
  );

  assert.equal(next.trip, null);
  assert.equal(next.location, null);
  assert.equal(next.completed, true);

  const laterLocation = mergeWarRoomMessage(
    next,
    {
      companyId,
      truckNumber,
      timestamp: "2025-01-01T10:03:00.000Z",
      lat: 16,
      lng: 83,
    },
    companyId,
    truckNumber,
    "location",
  );
  assert.equal(laterLocation.location, null);
});

test("clears trip and location when the snapshot has no active trip", () => {
  const state = createLiveState(initialTrip);
  const next = mergeWarRoomMessage(
    state,
    {
      companyId,
      truck: { truckNumber },
      activeTrip: null,
      location: null,
    },
    companyId,
    truckNumber,
    "snapshot",
  );

  assert.equal(next.trip, null);
  assert.equal(next.location, null);
  assert.equal(next.completed, true);
});
