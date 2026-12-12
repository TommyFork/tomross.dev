import { BOSTON } from "@/lib/boston";

export const RADIANS_PER_DEGREE = Math.PI / 180;

const MS_PER_DAY = 86_400_000;
const UNIX_EPOCH_JULIAN_DATE = 2440587.5;
const J2000_JULIAN_DATE = 2451545;

/** How far the sky over Boston has turned, in degrees (local sidereal time). */
export function bostonSiderealDegrees(at: Date) {
  const daysSinceJ2000 = at.getTime() / MS_PER_DAY + UNIX_EPOCH_JULIAN_DATE - J2000_JULIAN_DATE;
  const greenwichSiderealDegrees = 280.46061837 + 360.98564736629 * daysSinceJ2000;
  return greenwichSiderealDegrees + BOSTON.longitude;
}
