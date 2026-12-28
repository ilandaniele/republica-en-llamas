import type { Vector3 } from 'three';
import { highestAround, lowestAround } from './heightGrid.js';

/** What hides behind the land: a circle on the ground and how high it stands over its centre. */
export interface Standpoint {
  position: Vector3;
  reach: number;
  top: number;
}

/** Nothing on the map is higher: a line of sight over this has left the mountains behind. */
export const HIGHEST_LAND = 0.65;
/** Ground covered between two looks at the terrain along a line of sight. */
const STRIDE = 0.06;
/** The drawn surface is made of flat facets, lower in places than the terrain they follow. */
const CLEARANCE = 0.03;

/** Whether a mountain stands between the camera and a point. */
function isBlocked(x: number, y: number, z: number, camera: Vector3): boolean {
  const [dx, dy, dz] = [camera.x - x, camera.y - y, camera.z - z];
  const flat = Math.hypot(dx, dz);
  const climb = dy / flat;
  const inMountains = climb > 0 ? Math.min(flat, (HIGHEST_LAND - y) / climb) : flat;
  for (let gone = STRIDE; gone < inMountains; gone += STRIDE) {
    const share = gone / flat;
    if (lowestAround(x + dx * share, z + dz * share) - CLEARANCE > y + dy * share) return true;
  }
  return false;
}

/** Whether the land hides all of something: the middle of it, both sides and the back, each at its full height. */
export function isBehindLand({ position, reach, top }: Standpoint, camera: Vector3): boolean {
  const { x, z } = position;
  const flat = Math.hypot(camera.x - x, camera.z - z);
  if (flat < STRIDE) return false;
  const [ahead, aside] = [((camera.x - x) / flat) * reach, ((camera.z - z) / flat) * reach];
  const isHidden = (atX: number, atZ: number) =>
    isBlocked(atX, Math.max(position.y, highestAround(atX, atZ)) + top, atZ, camera);
  return (
    isHidden(x, z) &&
    isHidden(x - ahead, z - aside) &&
    isHidden(x - aside, z + ahead) &&
    isHidden(x + aside, z - ahead)
  );
}
