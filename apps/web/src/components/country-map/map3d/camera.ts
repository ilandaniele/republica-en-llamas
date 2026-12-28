import { MathUtils, Vector3 } from 'three';
import { WORLD_BOUNDS } from '../atlas/atlas.js';
import { toWorld } from './world.js';

/** Tilted strategy view from the south, framing the whole of Argentina. */
export const HOME_POSITION = new Vector3(0, 18.5, 12.5);
export const HOME_TARGET = new Vector3(0, 0, 1.2);
export const MIN_DISTANCE = 0.4;
/** Limits of the camera's tilt, in radians from straight above. */
export const MIN_TILT = 0.15;
export const MAX_TILT = 1.22;
export const HOME_DISTANCE = HOME_POSITION.distanceTo(HOME_TARGET);
export const FIELD_OF_VIEW = 38;
/** From here on the camera looks at the world, and the towns and troops of one country are too small to see. */
export const WORLD_FROM = 46;

const [WEST, NORTH] = toWorld(WORLD_BOUNDS.x, WORLD_BOUNDS.y);
const [EAST, SOUTH] = toWorld(WORLD_BOUNDS.x + WORLD_BOUNDS.width, WORLD_BOUNDS.y + WORLD_BOUNDS.height);
export const WORLD_CENTRE = new Vector3((WEST + EAST) / 2, 0, (NORTH + SOUTH) / 2);

/** How far the camera has to go for the whole world to fit a screen, whichever side is short of room. */
export function farthestFor(aspect: number): number {
  const lens = 2 * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW) / 2);
  return Math.max((EAST - WEST) / aspect, SOUTH - NORTH) / lens;
}

/**
 * Keeps a camera target on the map. Zooming out past the home view narrows the choice until, at the farthest
 * point, it is the centre: wherever the player starts from, they end up seeing the whole world.
 */
export function clampToWorld(target: Vector3, distance: number, farthest: number): Vector3 {
  const t = MathUtils.clamp((distance - HOME_DISTANCE) / (farthest - HOME_DISTANCE), 0, 1);
  const { x, z } = WORLD_CENTRE;
  return new Vector3(
    MathUtils.clamp(target.x, MathUtils.lerp(WEST, x, t), MathUtils.lerp(EAST, x, t)),
    target.y,
    MathUtils.clamp(target.z, MathUtils.lerp(NORTH, z, t), MathUtils.lerp(SOUTH, z, t)),
  );
}

/** Camera distances and the angle from straight above that suits each: lower as the player comes close. */
const TILT = { far: 17, near: 2.6, high: 0.55, low: 1.02 } as const;

/** Natural tilt of the camera at a distance, in radians from straight above. */
export function tiltAt(distance: number): number {
  const closeness = MathUtils.clamp(Math.log(TILT.far / distance) / Math.log(TILT.far / TILT.near), 0, 1);
  const local = MathUtils.lerp(TILT.high, TILT.low, MathUtils.smoothstep(closeness, 0, 1));
  return MathUtils.lerp(local, MIN_TILT, MathUtils.smoothstep(distance, WORLD_FROM * 0.8, WORLD_FROM * 2));
}

/** Near plane and fog that follow the camera: depth stays precise and the horizon hazy at any distance. */
export function viewDepth(distance: number) {
  return {
    near: MathUtils.clamp(distance * 0.04, 0.04, 12),
    fogNear: Math.max(34, distance * 1.5),
    fogFar: Math.max(90, distance * 2.6),
  };
}
