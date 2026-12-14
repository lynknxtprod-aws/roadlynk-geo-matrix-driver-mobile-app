import type { DriverTrip } from "./trips";

/**
 * The km shown on Home, or null when the server hasn't provided the value yet.
 * - Unloading not completed: permittedKm − km travelled. Negative once the truck has gone
 *   past its permitted distance.
 * - Unloading completed: the km left back to the factory (`backToFactoryDistanceMeters`,
 *   which the server counts down as the truck drives).
 */
export const remainingKm = ({
  unloadingCompleted,
  permittedKm,
  distanceTravelledKm,
  backToFactoryKm,
}: Pick<
  DriverTrip["trip"],
  "unloadingCompleted" | "permittedKm" | "distanceTravelledKm" | "backToFactoryKm"
>): number | null => {
  if (unloadingCompleted) return backToFactoryKm;
  if (permittedKm === null) return null;
  return Math.round((permittedKm - distanceTravelledKm) * 10) / 10;
};
