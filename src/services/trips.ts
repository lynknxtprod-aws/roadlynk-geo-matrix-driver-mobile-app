import api, { getErrorStatus } from './api';

export type LatLng = { lat: number; lng: number };

/** A named stop on the trip (start = factory, end = dealer). */
export type TripStop = {
  name: string | null;
  location: LatLng | null;
};

type GeoPoint = { type: 'Point'; coordinates: [number, number] }; // [lng, lat]

/** GET /api/driver-trip/active → `trip` (the server's trip document, trimmed to what the app uses). */
export type ActiveTrip = {
  _id: string;
  truck: { truckId: string; truckNumber: string };
  factory: { factoryName: string; location?: GeoPoint };
  dcId?: string | null;
  dcNumber?: string | null;
  startedAt: string;
  sapKm?: number | null;
  permittedKm?: number | null;
  distanceTravelledMeters: number;
  routeStatus: 'on_route' | 'deviated';
  /** When the truck last left the approved route (ISO), or null if it never has. */
  lastDeviationAt?: string | null;
  enteredDealerLocation: boolean;
  /** The distance alert (bag-count push) was sent. */
  thresholdAlertSent: boolean;
  bagCountSubmittedAt?: string | null;
  unloadingCompleted?: boolean;
};

/** GET /api/driver-trip/:tripId/details (fields the app uses). */
type TripDetailsResponse = {
  trip: {
    dealerZoneKm?: number | null;
    factory?: { factoryName?: string | null } | null;
    dealer: { dealerName: string; location?: GeoPoint | null } | null;
    dc?: {
      snapshot?: {
        client?: { zoneKm?: number | null } | null;
        dealer?: { dealerName?: string | null } | null;
      } | null;
    } | null;
  };
  truckLocation: {
    location: {
      lat: number;
      lng: number;
      heading: number;
      recordedAt: string;
      receivedAt?: string;
      speedKmph?: number;
      provider?: string;
    } | null;
  } | null;
};

/** GET /api/driver-trip/:tripId/route. */
type TripRouteResponse = {
  tripId: string;
  approvedRoute: {
    from: { name: string; location: GeoPoint };
    to: { name: string; location: GeoPoint };
    sapKm: number;
    route: { distanceMeters: number; durationSeconds: number; geometry: { coordinates: [number, number][] } };
  };
};

/** The trip as the screens show it. */
export type DriverTrip = {
  trip: {
    id: string;
    truckNumber: string;
    dcNumber?: string | null;
    startedAt: string;
    routeStatus: string;
    /** When the truck last left the approved route (ISO), or null. */
    lastDeviationAt?: string | null;
    enteredDealerLocation: boolean;
    bagCountPending: boolean;
    unloadingCompleted?: boolean;
    distanceTravelledKm: number;
  };
  factory: TripStop;
  dealer: (TripStop & { zoneRadiusMeters?: number | null }) | null;
  /** Approved route as GeoJSON coordinates: [lng, lat]. */
  route: [number, number][];
  routeKm: number | null;
  /** Truck's last reported location. */
  position: (LatLng & {
    at?: string;
    receivedAt?: string;
    heading?: number;
    speedKmph?: number;
    provider?: string;
  }) | null;
};

export type BagCountAnswer = { answer: 'yes'; bagCount: number } | { answer: 'no' };

const toLatLng = (p?: GeoPoint | null): LatLng | null =>
  p?.coordinates ? { lat: p.coordinates[1], lng: p.coordinates[0] } : null;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** The distance alert fired and no bag count has been submitted yet: show the form. */
export const isBagCountPending = (trip: ActiveTrip) =>
  !!trip.dcId && trip.thresholdAlertSent && !trip.bagCountSubmittedAt;

/** The driver's active trip, or null when there is none (404 RDL50001). */
export async function getActiveTrip(): Promise<ActiveTrip | null> {
  try {
    const { data } = await api.get<{ trip: ActiveTrip }>('/api/driver-trip/active');
    return data?.trip ?? null;
  } catch (error) {
    if (getErrorStatus(error) === 404) return null;
    throw error;
  }
}

/** Details and route are optional extras: a missing route (404 RDL50004) or DC must not hide the trip. */
const optional = <T>(promise: Promise<{ data: T }>) =>
  promise.then((r) => r.data).catch((error: unknown) => {
    if (getErrorStatus(error) === 404) return null;
    throw error;
  });

/** Active trip + dealer + truck location + approved route, or null when there's no trip. */
export async function getCurrentTrip(): Promise<DriverTrip | null> {
  const trip = await getActiveTrip();
  if (!trip) return null;

  const [details, route] = await Promise.all([
    optional(api.get<TripDetailsResponse>(`/api/driver-trip/${trip._id}/details`)),
    optional(api.get<TripRouteResponse>(`/api/driver-trip/${trip._id}/route`)),
  ]);
  const approved = route?.approvedRoute;
  const truckAt = details?.truckLocation?.location;
  const dealerZoneKm =
    details?.trip.dealerZoneKm ??
    details?.trip.dc?.snapshot?.client?.zoneKm;
  const dealerZoneRadiusMeters =
    typeof dealerZoneKm === 'number' && Number.isFinite(dealerZoneKm) && dealerZoneKm > 0
      ? dealerZoneKm * 1000
      : null;
  // Names: trip.factory.factoryName and trip.dc.snapshot.dealer.dealerName (or trip.dealer.dealerName).
  const factoryName = details?.trip.factory?.factoryName || trip.factory.factoryName;
  const dealerName =
    details?.trip.dc?.snapshot?.dealer?.dealerName ||
    details?.trip.dealer?.dealerName ||
    approved?.to.name ||
    null;

  return {
    trip: {
      id: trip._id,
      truckNumber: trip.truck.truckNumber,
      dcNumber: trip.dcNumber,
      startedAt: trip.startedAt,
      routeStatus: trip.routeStatus,
      lastDeviationAt: trip.lastDeviationAt ?? null,
      enteredDealerLocation: trip.enteredDealerLocation,
      bagCountPending: isBagCountPending(trip),
      unloadingCompleted: trip.unloadingCompleted,
      distanceTravelledKm: round1(trip.distanceTravelledMeters / 1000),
    },
    factory: {
      name: factoryName,
      location: toLatLng(trip.factory.location) ?? toLatLng(approved?.from.location),
    },
    dealer:
      details?.trip.dealer || dealerName || approved
        ? {
            name: dealerName,
            location:
              toLatLng(details?.trip.dealer?.location) ??
              toLatLng(approved?.to.location),
            zoneRadiusMeters: dealerZoneRadiusMeters,
          }
        : null,
    route: approved?.route.geometry.coordinates ?? [],
    routeKm: approved ? round1(approved.route.distanceMeters / 1000) : (trip.sapKm ?? null),
    position: truckAt
      ? {
          lat: truckAt.lat,
          lng: truckAt.lng,
          heading: truckAt.heading,
          at: truckAt.recordedAt,
          receivedAt: truckAt.receivedAt,
          speedKmph: truckAt.speedKmph,
          provider: truckAt.provider,
        }
      : null,
  };
}

/**
 * POST /api/driver-trip/:tripId/bag-count → 202.
 * Errors: 409 RDL50002 (not open yet), 409 RDL50003 (already submitted), 404 RDL50001 (no active trip).
 */
export async function submitBagCount(tripId: string, body: BagCountAnswer): Promise<void> {
  await api.post(`/api/driver-trip/${tripId}/bag-count`, body);
}

/** POST /api/driver-trip/:tripId/unloading-completed. */
export async function submitUnloadingCompleted(tripId: string): Promise<void> {
  await api.post(`/api/driver-trip/${tripId}/unloading-completed`, { unloadingCompleted: true });
}
