import { MathUtils, Vector3 } from 'three';
import { SOUTH_AMERICA } from '../map/southAmerica.js';
import { toWorld } from './world.js';

/** Tilted strategy view from the south, framing the whole of Argentina. */
export const HOME_POSITION = new Vector3(0, 18.5, 12.5);
export const HOME_TARGET = new Vector3(0, 0, 1.2);
export const MIN_DISTANCE = 0.9;
/** Limits of the camera's tilt, in radians from straight above. */
export const MIN_TILT = 0.15;
export const MAX_TILT = 1.22;
export const HOME_DISTANCE = HOME_POSITION.distanceTo(HOME_TARGET);
/** Far enough to fit the continent on a phone held upright. */
export const MAX_DISTANCE = 48;
/** What the farthest view looks at, so all of South America is on screen. */
const CONTINENT_TARGET = { x: 2.2, z: -6.4 } as const;

const outline = SOUTH_AMERICA.rings.flat().map(([x, y]) => toWorld(x, y));
const xs = outline.map(([x]) => x);
const zs = outline.map(([, z]) => z);
const CONTINENT = {
  minX: Math.min(...xs),
  maxX: Math.max(...xs),
  minZ: Math.min(...zs),
  maxZ: Math.max(...zs),
} as const;

/**
 * Keeps a camera target over the continent. Zooming out past the home view narrows the choice until, at the
 * farthest point, it is the centre: wherever the player starts from, they end up seeing all of it.
 */
export function clampToContinent(target: Vector3, distance: number): Vector3 {
  const t = MathUtils.clamp((distance - HOME_DISTANCE) / (MAX_DISTANCE - HOME_DISTANCE), 0, 1);
  const { x, z } = CONTINENT_TARGET;
  const { minX, maxX, minZ, maxZ } = CONTINENT;
  return new Vector3(
    MathUtils.clamp(target.x, MathUtils.lerp(minX, x, t), MathUtils.lerp(maxX, x, t)),
    target.y,
    MathUtils.clamp(target.z, MathUtils.lerp(minZ, z, t), MathUtils.lerp(maxZ, z, t)),
  );
}

/** Camera distances and the angle from straight above that suits each: lower as the player comes close. */
const TILT = { far: 17, near: 2.6, high: 0.55, low: 1.02 } as const;

/** Natural tilt of the camera at a distance, in radians from straight above. */
export function tiltAt(distance: number): number {
  const closeness = MathUtils.clamp(Math.log(TILT.far / distance) / Math.log(TILT.far / TILT.near), 0, 1);
  return MathUtils.lerp(TILT.high, TILT.low, MathUtils.smoothstep(closeness, 0, 1));
}

/** Near plane and fog that follow the camera: depth stays precise and the horizon hazy at any distance. */
export function viewDepth(distance: number) {
  return {
    near: MathUtils.clamp(distance * 0.04, 0.04, 2),
    fogNear: Math.max(34, distance * 1.5),
    fogFar: Math.max(90, distance * 2.6),
  };
}
