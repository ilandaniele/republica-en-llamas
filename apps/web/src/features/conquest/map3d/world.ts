import { CONQUEST_MAP } from '../palette.js';

/** SVG map units to world units: the 400x830 map becomes an 8x16.6 table. */
export const WORLD_SCALE = 0.02;
export const MAP_HALF_WIDTH = (CONQUEST_MAP.width * WORLD_SCALE) / 2;
export const MAP_HALF_DEPTH = (CONQUEST_MAP.height * WORLD_SCALE) / 2;

/** World x and z for an SVG point; y is up. */
export function toWorld(x: number, y: number): [number, number] {
  return [(x - CONQUEST_MAP.width / 2) * WORLD_SCALE, (y - CONQUEST_MAP.height / 2) * WORLD_SCALE];
}
