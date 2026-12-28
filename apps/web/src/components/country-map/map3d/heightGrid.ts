import { SOUTH_AMERICA } from '../map/southAmerica.js';
import { terrainY } from './terrainMesh.js';
import { toMap, toWorld } from './world.js';

/** Side of a cell, in world units: about the width of a ridge of the Andes. */
const CELL = 0.05;

const outline = SOUTH_AMERICA.rings.flat();
const xs = outline.map(([x]) => x);
const ys = outline.map(([, y]) => y);
const [LEFT, TOP] = toWorld(Math.min(...xs), Math.min(...ys));
const [RIGHT, BOTTOM] = toWorld(Math.max(...xs), Math.max(...ys));
const COLUMNS = Math.ceil((RIGHT - LEFT) / CELL) + 1;
const ROWS = Math.ceil((BOTTOM - TOP) / CELL) + 1;

/** Heights at the corners of the cells, each worked out the first time somebody asks and kept. */
const heights = new Float32Array(COLUMNS * ROWS).fill(NaN);

function cornerHeight(column: number, row: number): number {
  const index = row * COLUMNS + column;
  const known = heights[index]!;
  if (!Number.isNaN(known)) return known;
  return (heights[index] = terrainY(...toMap(LEFT + column * CELL, TOP + row * CELL)));
}

/** The height of the land around a place, by one of the corners of its cell; `none` outside the continent. */
function around(pick: (...corners: number[]) => number, none: number) {
  return (x: number, z: number): number => {
    const column = Math.floor((x - LEFT) / CELL);
    const row = Math.floor((z - TOP) / CELL);
    if (column < 0 || row < 0 || column > COLUMNS - 2 || row > ROWS - 2) return none;
    return pick(
      cornerHeight(column, row),
      cornerHeight(column + 1, row),
      cornerHeight(column, row + 1),
      cornerHeight(column + 1, row + 1),
    );
  };
}

/** The land is at least this high all around a place. */
export const lowestAround = around(Math.min, -Infinity);
/** The land is no higher than this around a place. */
export const highestAround = around(Math.max, 0);
