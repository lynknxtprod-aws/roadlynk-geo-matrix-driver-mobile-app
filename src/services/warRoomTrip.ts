import type { DriverTrip, LatLng } from "./trips";
import { parseUnloadings } from "./unloading";

type LiveState = {
  trip: DriverTrip | null;
  location: DriverTrip["position"];
  locationTimestamp: number;
  tripTimestamp: number;
  completed: boolean;
};

type RecordValue = Record<string, unknown>;

const record = (value: unknown): RecordValue | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as RecordValue)
    : null;

const stringValue = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : null;

const numberValue = (value: unknown): number | null => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/** null from the server means "no value"; a missing field keeps what we had. */
const nullableNumber = (value: unknown, previous: number | null | undefined): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return value === null ? null : previous ?? null;
};

const timestampValue = (...values: unknown[]): { value: string | undefined; time: number } => {
  for (const value of values) {
    if (typeof value !== "string" || !value) continue;
    const time = new Date(value).getTime();
    if (Number.isFinite(time)) return { value, time };
  }
  return { value: undefined, time: 0 };
};

const coordinates = (value: unknown): LatLng | null => {
  const source = record(value);
  const lat = numberValue(source?.lat);
  const lng = numberValue(source?.lng);
  return lat === null || lng === null ? null : { lat, lng };
};

export const normalizeTruckNumber = (value: unknown): string =>
  typeof value === "string" ? value.replace(/[\s-]/g, "").toUpperCase() : "";

export const matchesSelectedTruck = (
  value: unknown,
  companyId: string,
  truckNumber: string,
): boolean => {
  const message = record(value);
  const activeTrip = record(message?.activeTrip);
  const truck = record(message?.truck) ?? record(activeTrip?.truck);
  return (
    String(message?.companyId ?? activeTrip?.companyId ?? "") === companyId &&
    normalizeTruckNumber(message?.truckNumber ?? truck?.truckNumber) ===
      normalizeTruckNumber(truckNumber)
  );
};

export const createLiveState = (trip: DriverTrip | null): LiveState => {
  const initialTime = timestampValue(trip?.position?.at, trip?.trip.startedAt).time;
  return {
    trip,
    location: trip?.position ?? null,
    locationTimestamp: timestampValue(trip?.position?.at).time,
    tripTimestamp: initialTime,
    completed: false,
  };
};

const makeTrip = (
  activeValue: unknown,
  previous: DriverTrip | null,
  position: DriverTrip["position"],
): DriverTrip | null => {
  const active = record(activeValue);
  if (!active || active.status === "closed") return null;

  const activeTripId = stringValue(active.activeTripId ?? active._id ?? active.tripId);
  if (!activeTripId) return previous;

  const truck = record(active.truck);
  const factory = record(active.factory);
  const destination = record(active.destination);
  // Factory/dealer names come from the details API (trip.factory.factoryName,
  // trip.dc.snapshot.dealer.dealerName); socket values only fill in when the API had none.
  const socketDealerName =
    stringValue(record(record(record(active.dc)?.snapshot)?.dealer)?.dealerName) ??
    stringValue(record(active.dealer)?.dealerName) ??
    stringValue(destination?.name);
  const sameTrip = previous?.trip.id === activeTripId;
  const previousTrip = sameTrip ? previous : null;
  const distanceTravelledMeters = numberValue(active.distanceTravelledMeters);
  const sapKm = numberValue(active.sapKm);
  const factoryLocation = coordinates(factory?.location);
  const dealerLocation = coordinates(destination?.location);
  const enteredDealerLocation =
    typeof active.enteredDealerLocation === "boolean"
      ? active.enteredDealerLocation
      : previousTrip?.trip.enteredDealerLocation ?? false;

  return {
    trip: {
      id: activeTripId,
      truckNumber:
        stringValue(truck?.truckNumber) ?? previousTrip?.trip.truckNumber ?? "",
      dcNumber: stringValue(active.dcNumber) ?? (active.dcNumber === null ? null : previousTrip?.trip.dcNumber),
      startedAt: stringValue(active.startedAt) ?? previousTrip?.trip.startedAt ?? "",
      routeStatus:
        stringValue(active.routeStatus) ?? previousTrip?.trip.routeStatus ?? "on_route",
      // null from the server means "never deviated"; a missing field keeps what we had.
      lastDeviationAt:
        stringValue(active.lastDeviationAt) ??
        (active.lastDeviationAt === null ? null : previousTrip?.trip.lastDeviationAt ?? null),
      enteredDealerLocation,
      unloadingCompleted:
        typeof active.unloadingCompleted === "boolean"
          ? active.unloadingCompleted
          : previousTrip?.trip.unloadingCompleted,
      bagCount: nullableNumber(active.bagCount, previousTrip?.trip.bagCount),
      permittedKm: nullableNumber(active.permittedKm, previousTrip?.trip.permittedKm),
      backToFactoryKm:
        typeof active.backToFactoryDistanceMeters === "number"
          ? Math.round((active.backToFactoryDistanceMeters / 1000) * 10) / 10
          : nullableNumber(active.backToFactoryDistanceMeters, previousTrip?.trip.backToFactoryKm),
      unloadings:
        parseUnloadings(active.unloadingRecords) ?? previousTrip?.trip.unloadings ?? [],
      distanceTravelledKm:
        distanceTravelledMeters === null
          ? previousTrip?.trip.distanceTravelledKm ?? 0
          : Math.round((distanceTravelledMeters / 1000) * 10) / 10,
    },
    factory: {
      name: previousTrip?.factory.name || stringValue(factory?.factoryName) || "",
      location: factoryLocation ?? previousTrip?.factory.location ?? null,
    },
    dealer:
      destination || socketDealerName || previousTrip?.dealer
        ? {
            name: previousTrip?.dealer?.name || socketDealerName || null,
            location: dealerLocation ?? previousTrip?.dealer?.location ?? null,
            zoneRadiusMeters: previousTrip?.dealer?.zoneRadiusMeters ?? null,
          }
        : null,
    route: previousTrip?.route ?? [],
    routeKm: previousTrip?.routeKm ?? sapKm,
    position,
  };
};

export const mergeWarRoomMessage = (
  state: LiveState,
  value: unknown,
  companyId: string,
  truckNumber: string,
  kind: "snapshot" | "location" | "trip",
): LiveState => {
  if (!matchesSelectedTruck(value, companyId, truckNumber)) return state;
  if (state.completed) return state;

  const message = record(value);
  if (!message) return state;

  const activeValue = record(message.activeTrip);
  const locationValue =
    record(message.location) ??
    (numberValue(message.lat) !== null && numberValue(message.lng) !== null
      ? message
      : null) ??
    record(activeValue?.lastLocation);
  const locationTime = timestampValue(
    locationValue?.recordedAt,
    locationValue?.timestamp,
    message.timestamp,
    message.recordedAt,
    message.at,
    activeValue?.lastRecordedAt,
  );
  const hasActiveTrip = Object.prototype.hasOwnProperty.call(message, "activeTrip");
  const shouldClearTrip = message.event === "trip_closed";
  const isEmptySnapshot = kind === "snapshot" && hasActiveTrip && !activeValue;
  const tripTime = timestampValue(
    kind === "trip" ? message.at : undefined,
    message.timestamp,
    activeValue?.lastRecordedAt,
    locationTime.value,
  );
  const isClosedTrip =
    shouldClearTrip ||
    (hasActiveTrip && (!activeValue || activeValue.status === "closed"));

  if (
    isClosedTrip &&
    (tripTime.time >= state.tripTimestamp || isEmptySnapshot)
  ) {
    return {
      trip: null,
      location: null,
      locationTimestamp: state.locationTimestamp,
      tripTimestamp: Math.max(tripTime.time, state.tripTimestamp),
      completed: true,
    };
  }

  let location = state.location;
  let locationTimestamp = state.locationTimestamp;
  if (locationValue && locationTime.time >= state.locationTimestamp) {
    const point = coordinates(locationValue);
    if (point) {
      location = {
        ...point,
        at: locationTime.value ?? state.location?.at,
        receivedAt:
          stringValue(locationValue.receivedAt) ??
          stringValue(message.receivedAt) ??
          (kind === "snapshot" ? undefined : new Date().toISOString()) ??
          state.location?.receivedAt,
        speedKmph:
          numberValue(locationValue.speedKmph ?? message.speedKmph) ??
          state.location?.speedKmph,
        heading:
          numberValue(locationValue.heading ?? message.heading) ??
          state.location?.heading,
        provider:
          stringValue(locationValue.provider ?? message.source) ??
          state.location?.provider,
      };
      locationTimestamp = locationTime.time;
    }
  }

  let trip = state.trip;
  let tripTimestamp = state.tripTimestamp;

  if (
    (hasActiveTrip || shouldClearTrip) &&
    (tripTime.time >= state.tripTimestamp || isEmptySnapshot)
  ) {
    trip =
      shouldClearTrip || !activeValue || activeValue.status === "closed"
        ? null
        : makeTrip(activeValue, state.trip, location);
    tripTimestamp = Math.max(tripTime.time, state.tripTimestamp);
  }

  if (trip && location !== state.location) {
    trip = { ...trip, position: location };
  }

  return {
    trip,
    location,
    locationTimestamp,
    tripTimestamp,
    completed: false,
  };
};
