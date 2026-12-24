import { Vector3 } from 'three';
import { cellPoint } from '@republica/game-engine';
import { groundAt } from '../ground.js';
import { toWorld } from '../world.js';

/** Side of a cell in world units. */
export const CELL = 0.16;
const UP = new Vector3(0, 1, 0);

/** The surface something travels over: the drawn ground, or the water where there is none. */
export function surfaceAt(x: number, z: number): { y: number; normal: Vector3 } {
  const { y, normal, isLand } = groundAt(x, z);
  return isLand && y > 0 ? { y, normal } : { y: 0, normal: UP };
}

const spots = new Map<number, Vector3>();

/** World position of the middle of a cell, on the surface. */
export function cellSpot(cell: number): Vector3 {
  let spot = spots.get(cell);
  if (!spot) {
    const [x, z] = toWorld(...cellPoint(cell));
    spot = new Vector3(x, surfaceAt(x, z).y, z);
    spots.set(cell, spot);
  }
  return spot;
}
