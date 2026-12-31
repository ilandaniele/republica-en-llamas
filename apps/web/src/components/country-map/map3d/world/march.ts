import { CatmullRomCurve3, Vector3 } from 'three';
import { cellSpot, surfaceAt } from './cells.js';

/** Seconds a piece takes per cell, and the shortest and longest march worth watching. */
const PACE = 0.13;
const SHORTEST = 0.45;
const LONGEST = 3.2;

/** A person on foot takes their time, for the steps to be seen. */
const ON_FOOT = { pace: 0.36, shortest: 1.1, longest: 8 } as const;

export const marchSeconds = (cells: number, onFoot = false): number =>
  onFoot
    ? Math.min(ON_FOOT.longest, Math.max(ON_FOOT.shortest, (cells - 1) * ON_FOOT.pace))
    : Math.min(LONGEST, Math.max(SHORTEST, (cells - 1) * PACE));

export interface March {
  seconds: number;
  /** Writes the place at a share of the way, from 0 to 1, and gives back the heading there. */
  at: (share: number, place: Vector3) => number;
}

const ahead = new Vector3();
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** The way a piece walked, smoothed so that it turns corners instead of jumping from cell to cell. */
export function marchAlong(trail: readonly number[], onFoot = false): March | null {
  if (trail.length < 2) return null;
  const curve = new CatmullRomCurve3(
    trail.map((cell) => cellSpot(cell).clone().setY(0)),
    false,
    'centripetal',
  );
  return {
    seconds: marchSeconds(trail.length, onFoot),
    at: (share, place) => {
      const t = easeInOut(share);
      curve.getPointAt(t, place);
      curve.getTangentAt(t, ahead);
      place.y = surfaceAt(place.x, place.z).y;
      return Math.atan2(ahead.x, ahead.z);
    },
  };
}
