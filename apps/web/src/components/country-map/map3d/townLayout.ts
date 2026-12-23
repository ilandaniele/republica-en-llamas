import type { MapModelName } from './models.js';
import { placed } from './placement.js';

/** Side of a city block with its half of the streets around it, as the `street` model draws it. */
export const BLOCK = 0.104;
const MIN_BLOCKS = 4;
const MAX_BLOCKS = 32;
/** Farthest block from the centre, in blocks, that a town looks for room at. */
const REACH = 6;
/** How far a block may jump the queue, in blocks, so the edge of a town is ragged instead of round. */
const RAGGED = 1.1;
/** Share of a town, right around its towers, that is apartment blocks; the rest are modern houses and the region's own homes. */
const APARTMENT_SHARE = 0.22;

/** Place of a block on the grid of a town, in blocks east and south of its centre. */
export type Cell = readonly [east: number, south: number];

export type BuildingKind = 'tall' | 'apartments' | 'houses' | 'regional';

export interface TownBlock {
  kind: BuildingKind;
  cell: Cell;
  quarterTurns: number;
}

function kindOf(index: number, count: number, towers: number): BuildingKind {
  if (index < towers) return 'tall';
  if (index < towers + Math.ceil(count * APARTMENT_SHARE)) return 'apartments';
  return index % 3 === 0 ? 'houses' : 'regional';
}

/** Blocks of a provincial capital, from the province's weight relative to the heaviest one. */
export const townBlocks = (size: number) =>
  Math.round(MIN_BLOCKS + Math.sqrt(size) * (MAX_BLOCKS - MIN_BLOCKS));

/** How far from its centre a town of so many blocks reaches. */
export const townRadius = (blocks: number) => BLOCK * (Math.sqrt(blocks / Math.PI) + 0.4);

export const cellMatrix = ([east, south]: Cell, height = 0, quarterTurns = 0, scale = 1) =>
  placed([east * BLOCK, height, south * BLOCK], (quarterTurns * Math.PI) / 2, scale);

/** How late in the growth of a town a block is built. */
function remoteness([east, south]: Cell): number {
  const chance = Math.sin(east * 12.9898 + south * 78.233) * 43758.5453;
  return Math.hypot(east, south) + (chance - Math.floor(chance)) * RAGGED;
}

const LATTICE: readonly Cell[] = Array.from({ length: (2 * REACH + 1) ** 2 }, (_, index): Cell => [
  (index % (2 * REACH + 1)) - REACH,
  Math.floor(index / (2 * REACH + 1)) - REACH,
]).sort((a, b) => remoteness(a) - remoteness(b));

/** The camera looks from the south, so the tallest blocks go north of the centre and hide nothing. */
const lowness = (cell: Cell) => remoteness(cell) + Math.max(0, cell[1] + 0.5) * 3;

/** Free blocks around a town, past its last street: where it frays into the country. */
export const townFringe = (blocks: number, count: number, isFree: (cell: Cell) => boolean): Cell[] =>
  LATTICE.filter(isFree).slice(blocks, blocks + count);

/** Models with a place of their own in a town, by the block they fill. */
export type Civic = readonly { model: MapModelName; cell: Cell }[];

/** Blocks on a street grid growing from the centre of a town, its towers first, where there is room for them. */
export function townLayout(count: number, towers: number, isFree: (cell: Cell) => boolean): TownBlock[] {
  return LATTICE.filter(isFree)
    .slice(0, count)
    .sort((a, b) => lowness(a) - lowness(b))
    .map((cell, index) => ({
      kind: kindOf(index, count, towers),
      cell,
      quarterTurns: (index * 7) % 4,
    }));
}
