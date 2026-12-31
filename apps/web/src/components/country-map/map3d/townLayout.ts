import type { MapModelName } from './models.js';
import { placed } from './placement.js';

/** Side of a city block with its half of the streets around it, as the `street` model draws it. */
export const BLOCK = 0.104;
const MIN_BLOCKS = 4;
const MAX_BLOCKS = 32;
/** Farthest block from the centre, in blocks, that a town looks for room at. */
const REACH = 7;
/** How far a block may jump the queue, in blocks, so the edge of a town is ragged instead of round. */
const RAGGED = 1.6;

/** Place of a block on the grid of a town, in blocks along and across its main street from its centre. */
export type Cell = readonly [along: number, across: number];

/** What makes the plan of a town its own. */
export interface TownShape {
  /** Heading of its street grid, in radians. */
  turn: number;
  /** How much longer than wide it grows: a town along a river or between hills. */
  stretch: number;
  /** Shuffles which blocks are built first. */
  seed: number;
}

/** Blocks of a provincial capital, from the province's weight relative to the heaviest one. */
export const townBlocks = (size: number) =>
  Math.round(MIN_BLOCKS + Math.sqrt(size) * (MAX_BLOCKS - MIN_BLOCKS));

/** How far from its centre a town of so many blocks reaches. */
export const townRadius = (blocks: number) => BLOCK * (Math.sqrt(blocks / Math.PI) + 0.4);

/** Where a place on a town's grid falls, in blocks east and south of its centre. */
export function headed([along, across]: Cell, turn: number): readonly [east: number, south: number] {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return [along * cos + across * sin, across * cos - along * sin];
}

export function cellMatrix(cell: Cell, turn: number, height = 0, quarterTurns = 0, scale = 1) {
  const [east, south] = headed(cell, turn);
  return placed([east * BLOCK, height, south * BLOCK], turn + (quarterTurns * Math.PI) / 2, scale);
}

/** How late in the growth of a town a block is built. */
function remoteness([along, across]: Cell, { stretch, seed }: TownShape): number {
  const chance = Math.sin(along * 12.9898 + across * 78.233 + seed * 0.7311) * 43758.5453;
  return Math.hypot(along / stretch, across * stretch) + (chance - Math.floor(chance)) * RAGGED;
}

const SIDE = 2 * REACH + 1;
const LATTICE: readonly Cell[] = Array.from({ length: SIDE ** 2 }, (_, index): Cell => [
  (index % SIDE) - REACH,
  Math.floor(index / SIDE) - REACH,
]);

/** Every block a town could take, in the order it would. */
export function growth(shape: TownShape): Cell[] {
  const late = new Map(LATTICE.map((cell) => [cell, remoteness(cell, shape)]));
  return [...LATTICE].sort((a, b) => late.get(a)! - late.get(b)!);
}

/** The camera looks from the south, so the tallest blocks go north of the centre and hide nothing. */
export function tallestFirst(cells: readonly Cell[], shape: TownShape): Cell[] {
  const lowness = (cell: Cell) =>
    remoteness(cell, shape) + Math.max(0, headed(cell, shape.turn)[1] + 0.5) * 3;
  return [...cells].sort((a, b) => lowness(a) - lowness(b));
}

/** The four blocks a stadium fills, from their middle. */
export const lotOf = ([along, across]: Cell): Cell[] =>
  [-0.5, 0.5].flatMap((dx) => [-0.5, 0.5].map((dy): Cell => [along + dx, across + dy]));

/** Middles of the lots of four blocks around the edge of a town, those in full view of the camera first. */
export function edgeLots(blocks: number, { turn, stretch }: TownShape): Cell[] {
  const edge = Math.sqrt(blocks / Math.PI);
  const unfit = ([along, across]: Cell) =>
    Math.abs(Math.hypot(along / stretch, across * stretch) - edge) - headed([along, across], turn)[1] * 0.2;
  return LATTICE.map(([along, across]): Cell => [along + 0.5, across + 0.5]).sort(
    (a, b) => unfit(a) - unfit(b),
  );
}

/** Models with a place of their own in a town, by the block they fill. */
export type Civic = readonly { model: MapModelName; cell: Cell }[];
