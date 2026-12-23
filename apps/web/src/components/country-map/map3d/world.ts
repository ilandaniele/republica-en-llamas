import { CONQUEST_MAP } from '../palette.js';

/** SVG map units to world units: the 400x830 map becomes an 8x16.6 table. */
export const WORLD_SCALE = 0.02;

/** World x and z for an SVG point; y is up. */
export function toWorld(x: number, y: number): [number, number] {
  return [(x - CONQUEST_MAP.width / 2) * WORLD_SCALE, (y - CONQUEST_MAP.height / 2) * WORLD_SCALE];
}

/** The SVG point under a world x and z. */
export function toMap(x: number, z: number): [number, number] {
  return [x / WORLD_SCALE + CONQUEST_MAP.width / 2, z / WORLD_SCALE + CONQUEST_MAP.height / 2];
}

/** Earth of the banks where land meets the sea, or a province stands over its neighbours. */
export const BANK_COLOR = '#6b5a44';
