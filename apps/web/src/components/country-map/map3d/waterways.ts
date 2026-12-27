import { RIVERS } from '../map/geography.js';
import type { Point } from '../map/rings.js';
import { wander } from './ribbon.js';
import type { Ribbon } from './ribbon.js';

export const MEANDER = 0.9;
export const WATERWAYS: readonly Ribbon[] = RIVERS.map(({ points, major }) => ({
  line: points,
  reach: major ? 0.85 : 0.36,
}));

/** Banks past the edge of the water, in map units, where nobody builds. */
const BANK = 1.5;
const CELL = 4;

interface Stretch {
  at: Point;
  width: number;
}

const cellOf = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;
let stretches: Map<string, Stretch[]> | null = null;

/** Every stretch of river, under each cell of a coarse grid it can reach. */
function riverStretches(): Map<string, Stretch[]> {
  if (stretches) return stretches;
  stretches = new Map();
  for (const { line, reach } of WATERWAYS) {
    for (const at of wander(line, MEANDER)) {
      for (const dx of [-CELL, 0, CELL]) {
        for (const dy of [-CELL, 0, CELL]) {
          const key = cellOf(at[0] + dx, at[1] + dy);
          if (!stretches.has(key)) stretches.set(key, []);
          stretches.get(key)!.push({ at, width: reach * BANK });
        }
      }
    }
  }
  return stretches;
}

/** Whether a point of the map lies in a river or on its banks. */
export const isInRiver = (x: number, y: number): boolean =>
  (riverStretches().get(cellOf(x, y)) ?? []).some(
    ({ at, width }) => Math.hypot(x - at[0], y - at[1]) < width,
  );
