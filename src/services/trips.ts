import api, { getErrorStatus } from './api';
import { parseUnloadings, type Unloading } from './unloading';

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
  /** Distance left back to the factory, in metres; null until unloading is completed. */
  backToFactoryDistanceMeters?: number | null;
  routeStatus: 'on_route' | 'deviated';
  /** When the truck last left the approved route (ISO), or null if it never has. */
  lastDeviationAt?: string | null;
  enteredDealerLocation: boolean;
  /** The distance alert (bag-count push) was sent. */
  thresholdAlertSent: boolean;
  unloadingCompleted?: boolean;
  /** Bags still on the truck: the server subtracts every unloading. */
  bagCount?: number | null;
  /** Parsed by parseUnloadings. */
  unloadingRecords?: unknown;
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
    unloadingCompleted?: boolean;
    /** Bags still on the truck (see unloadingTotals), or null before a DC is attached. */
    bagCount: number | null;
    unloadings: Unloading[];
    distanceTravelledKm: number;
    /** Distance the truck may travel on this trip, or null before a DC is attached. */
    permittedKm: number | null;
    /** Distance left back to the factory, or null until unloading is completed. */
    backToFactoryKm: number | null;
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

const toLatLng = (p?: GeoPoint | null): LatLng | null =>
  p?.coordinates ? { lat: p.coordinates[1], lng: p.coordinates[0] } : null;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** The distance alert fired: the warning alarm applies, whatever the unloading status. */
export const isDistanceAlertActive = (trip: ActiveTrip) =>
  !!trip.dcId && trip.thresholdAlertSent;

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
      unloadingCompleted: trip.unloadingCompleted,
      bagCount: trip.bagCount ?? null,
      unloadings: parseUnloadings(trip.unloadingRecords) ?? [],
      distanceTravelledKm: round1(trip.distanceTravelledMeters / 1000),
      permittedKm: trip.permittedKm ?? null,
      backToFactoryKm:
        trip.backToFactoryDistanceMeters == null ? null : round1(trip.backToFactoryDistanceMeters / 1000),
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

/** One unloading entry: bags taken off, proof photo and where the truck was. */
export type UnloadRecord = { bagsUnloaded: number; imageUrl: string; location: LatLng };

/**
 * POST /api/driver-trip/:tripId/bag-count → 202, with the unloading body (Profile → Unload bag).
 * Errors: 409 RDL50002 (no remaining count), RDL50005 (not at the dealer), RDL50006 (too many bags), 404 RDL50001.
 */
export async function submitUnloadRecord(tripId: string, body: UnloadRecord): Promise<void> {
  await api.post(`/api/driver-trip/${tripId}/bag-count`, body);
}

/** The truck's last reported position (not the phone's), or null if the server has none. */
export async function getLastTruckPosition(tripId: string): Promise<LatLng | null> {
  const { data } = await api.get<TripDetailsResponse>(`/api/driver-trip/${tripId}/details`);
  const at = data.truckLocation?.location;
  return at ? { lat: at.lat, lng: at.lng } : null;
}
