import { CELL_COUNT, GRID_COLS, cellPoint } from '@republica/game-engine';
import { WORLD_SCALE, toWorld } from '../world.js';

export const REACH_SIZE = { cols: GRID_COLS, rows: CELL_COUNT / GRID_COLS } as const;

/** World x and z of the grid's corner, then 1 / width and 1 / depth. */
export function reachRect(): [number, number, number, number] {
  const [first, second] = [cellPoint(0), cellPoint(1)];
  const side = second[0] - first[0];
  const [x, z] = toWorld(first[0] - side / 2, first[1] - side / 2);
  const { cols, rows } = REACH_SIZE;
  return [x, z, 1 / (cols * side * WORLD_SCALE), 1 / (rows * side * WORLD_SCALE)];
}
