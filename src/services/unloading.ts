import type { LatLng } from "./trips";

/** One unloading entry, placed where the truck was when the bags came off. */
export type Unloading = { id: string; bagsUnloaded: number; location: LatLng | null; at: string | null };

/** Unloading entries made at exactly the same spot, shown as one map marker. */
export type UnloadingSpot = { key: string; location: LatLng; totalBags: number; counts: number[] };

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/** Accepts the socket's { lat, lng } and the REST API's GeoJSON point ([lng, lat]). */
const parseLocation = (value: unknown): LatLng | null => {
  if (!isObject(value)) return null;
  const [lng, lat] = Array.isArray(value.coordinates) ? value.coordinates : [value.lng, value.lat];
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat: lat as number, lng: lng as number } : null;
};

/** The trip's `unloadingRecords`, or undefined when the message doesn't include them. */
export const parseUnloadings = (value: unknown): Unloading[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  return value.filter(isObject).flatMap((item, index) => {
    const bagsUnloaded = Number(item.bagsUnloaded);
    if (!Number.isFinite(bagsUnloaded) || bagsUnloaded <= 0) return [];
    return [
      {
        id: typeof item.submissionId === "string" ? item.submissionId : String(index),
        bagsUnloaded,
        location: parseLocation(item.location),
        at: typeof item.at === "string" ? item.at : null,
      },
    ];
  });
};

/**
 * Quantities for the driver. The server subtracts every unloading from `bagCount`, so that
 * is what's still on the truck; the trip's total is `bagCount` plus what was unloaded.
 */
export const unloadingTotals = (bagCount: number | null, unloadings: Unloading[]) => {
  const unloaded = unloadings.reduce((sum, item) => sum + item.bagsUnloaded, 0);
  return { total: bagCount === null ? null : bagCount + unloaded, unloaded };
};

/** Groups entries by exact location, so markers on the same spot don't hide each other. */
export const groupUnloadings = (unloadings: Unloading[]): UnloadingSpot[] => {
  const spots = new Map<string, UnloadingSpot>();
  for (const { location, bagsUnloaded } of unloadings) {
    if (!location) continue;
    const key = `${location.lat},${location.lng}`;
    const spot = spots.get(key) ?? { key, location, totalBags: 0, counts: [] };
    spot.totalBags += bagsUnloaded;
    spot.counts.push(bagsUnloaded);
    spots.set(key, spot);
  }
  return [...spots.values()];
};
