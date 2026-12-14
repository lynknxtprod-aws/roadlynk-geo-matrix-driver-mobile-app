import assert from "node:assert/strict";
import { test } from "node:test";

import { groupUnloadings, parseUnloadings, unloadingTotals } from "./unloading.ts";
import { createLiveState, mergeWarRoomMessage } from "./warRoomTrip.ts";

const socketRecord = { submissionId: "a", bagsUnloaded: 20, location: { lat: 9.353313, lng: 77.921309 }, at: "2026-12-14T14:02:29.577Z" };
const restRecord = { ...socketRecord, submissionId: "b", bagsUnloaded: 15, location: { type: "Point", coordinates: [77.921309, 9.353313] } };

test("reads both location formats the same way", () => {
  const [a, b] = parseUnloadings([socketRecord, restRecord]);
  assert.deepEqual(a.location, { lat: 9.353313, lng: 77.921309 });
  assert.deepEqual(b.location, a.location);
  assert.equal(parseUnloadings(undefined), undefined);
});

test("total stays the same as bags are unloaded", () => {
  assert.deepEqual(unloadingTotals(100, []), { total: 100, unloaded: 0 });
  assert.deepEqual(unloadingTotals(80, parseUnloadings([socketRecord])), { total: 100, unloaded: 20 });
  assert.deepEqual(unloadingTotals(null, []), { total: null, unloaded: 0 });
});

test("groups entries at the same spot and skips those without a location", () => {
  const spots = groupUnloadings(parseUnloadings([socketRecord, restRecord, { ...socketRecord, location: null }]));
  assert.equal(spots.length, 1);
  assert.equal(spots[0].totalBags, 35);
  assert.deepEqual(spots[0].counts, [20, 15]);
});

test("live messages update the unloading data and keep it when a message omits it", () => {
  const trip = {
    trip: { id: "t", truckNumber: "TN1", startedAt: "2026-12-14T10:00:00.000Z", routeStatus: "on_route", enteredDealerLocation: true, distanceTravelledKm: 1, bagCount: 100, unloadings: [] },
    factory: { name: "F", location: null }, dealer: null, route: [], routeKm: null, position: null,
  };
  const send = (state, at, extra) =>
    mergeWarRoomMessage(state, { companyId: "c", truckNumber: "TN1", timestamp: at, activeTrip: { activeTripId: "t", status: "active", truck: { truckNumber: "TN1" }, ...extra } }, "c", "TN1", "location");

  const updated = send(createLiveState(trip), "2026-12-14T14:03:00.000Z", { bagCount: 80, unloadingRecords: [socketRecord] });
  assert.equal(updated.trip.trip.bagCount, 80);
  assert.equal(updated.trip.trip.unloadings.length, 1);

  const kept = send(updated, "2026-12-14T14:04:00.000Z", {});
  assert.equal(kept.trip.trip.bagCount, 80);
  assert.equal(kept.trip.trip.unloadings.length, 1);

  assert.equal(send(kept, "2026-12-14T14:05:00.000Z", { bagCount: null }).trip.trip.bagCount, null);
});
