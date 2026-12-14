import assert from "node:assert/strict";
import { test } from "node:test";

import { remainingKm } from "./remainingDistance.ts";
import { createLiveState, mergeWarRoomMessage } from "./warRoomTrip.ts";

const base = { unloadingCompleted: false, permittedKm: 16, distanceTravelledKm: 1.6, backToFactoryKm: null };

test("before unloading completes: permitted minus travelled, negative once passed", () => {
  assert.equal(remainingKm(base), 14.4);
  assert.equal(remainingKm({ ...base, distanceTravelledKm: 18.5 }), -2.5);
  assert.equal(remainingKm({ ...base, permittedKm: null }), null);
});

test("after unloading completes: distance back to the factory", () => {
  const done = { ...base, unloadingCompleted: true, distanceTravelledKm: 18.5 };
  assert.equal(remainingKm({ ...done, backToFactoryKm: 12.4 }), 12.4);
  assert.equal(remainingKm(done), null); // not calculated by the server yet
});

test("live messages update both distances, and null is not read as 0", () => {
  const trip = {
    trip: { id: "t", truckNumber: "TN1", startedAt: "2026-12-14T10:00:00.000Z", routeStatus: "on_route", enteredDealerLocation: true, bagCount: 0, unloadings: [], ...base },
    factory: { name: "F", location: null }, dealer: null, route: [], routeKm: null, position: null,
  };
  const send = (state, at, extra) =>
    mergeWarRoomMessage(state, { companyId: "c", truckNumber: "TN1", timestamp: at, activeTrip: { activeTripId: "t", status: "active", truck: { truckNumber: "TN1" }, ...extra } }, "c", "TN1", "location");

  const pending = send(createLiveState(trip), "2026-12-14T14:00:00.000Z", { unloadingCompleted: true, backToFactoryDistanceMeters: null });
  assert.equal(remainingKm(pending.trip.trip), null);
  const back = send(pending, "2026-12-14T14:01:00.000Z", { backToFactoryDistanceMeters: 12380.9 });
  assert.equal(remainingKm(back.trip.trip), 12.4);
  assert.equal(back.trip.trip.permittedKm, 16);
});
