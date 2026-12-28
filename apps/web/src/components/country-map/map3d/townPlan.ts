import type { Matrix4, Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import { cityAnchor, onGround } from './campaign.js';
import type { CitySpot } from './campaign.js';
import { TOWN_HOME, regionOfPoint } from './regions.js';
import type { Region } from './regions.js';
import type { MapModelName } from './models.js';
import { groundAt } from './ground.js';
import { BLOCK, cellMatrix, townBlocks, townFringe, townLayout, townRadius } from './townLayout.js';
import type { BuildingKind, Cell, Civic } from './townLayout.js';
import { isInRiver } from './waterways.js';
import { toMap } from './world.js';
import { MIN_FACTOR } from './zoomScale.js';

const CAPITAL_TOWERS = 9;
/** Provinces heavier than this grow a tall centre: one tower per step above it. */
const TOWER_FROM = 0.3;
const TOWER_STEP = 0.1;
const MAX_TOWERS = 4;
/** Keeps the roadway just clear of the ground it is laid on. */
const TOWN_LIFT = 0.0008;
/** Steepest a block may be from one corner to another, in world units: beyond it the foundations would show. */
const MAX_SLOPE = 0.01;
/** The loose homes past the last street have shallow foundations. */
const MAX_FRINGE_SLOPE = 0.006;
/** Blocks of suburbs for each paved block of a town. */
const FRINGE_SHARE = 0.55;
/** Side of a block where it matters: up close towns have their smallest size. */
const BLOCK_SIDE = BLOCK * MIN_FACTOR;
const CORNERS = [
  [0, 0],
  [-0.5, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, 0.5],
] as const;
/** Towns this tall have a stadium in their outskirts. */
const STADIUM_TOWERS = 2;
/** The stadium is drawn on a larger lot than a block. */
const STADIUM_SCALE = 0.68;

/** La Plata shares its corner of the map with Buenos Aires, so it grows no further than this. */
const BLOCKS: Record<string, number> = { [CAPITAL]: 30, '06': 13 };
/** Buenos Aires grows inland from the river, off the middle of its tiny province. */
const CAPITAL_SHIFT = { x: -0.08, z: 0.02 } as const;

/** The seat of the province on the main square, with the church beside it. */
const PROVINCIAL_CENTRE: Civic = [
  { model: 'statehouse', cell: [0, 0] },
  { model: 'plaza', cell: [0, 1] },
  { model: 'church', cell: [1, 1] },
];
const CITY_CENTRE: Civic = [
  { model: 'plaza', cell: [0, 0] },
  { model: 'church', cell: [0, -1] },
];

/** The monuments of Buenos Aires, along the avenue that joins them; each palace fills two blocks. */
const MONUMENTS: Civic = [
  { model: 'congreso', cell: [-1.5, -0.12] },
  { model: 'obelisk', cell: [0, 0] },
  { model: 'casa_rosada', cell: [1.5, -0.12] },
];
const AVENUE: readonly Cell[] = [-2, -1, 0, 1, 2].map((east) => [east, 0]);

/** A model standing in a town; the first ones are the last to go as the camera leaves. */
export interface TownPiece {
  model: MapModelName;
  matrix: Matrix4;
}

export interface TownPlan {
  pieces: TownPiece[];
  /** Loose homes around the edge of the town, with no pavement under them. */
  suburbs: TownPiece[];
  /** The roadway around every block. */
  streets: Matrix4[];
}

/** Where a provincial capital stands. */
export function townBase(id: string): Vector3 {
  const base = cityAnchor(id);
  return id === CAPITAL ? onGround(toMap(base.x + CAPITAL_SHIFT.x, base.z + CAPITAL_SHIFT.z)) : base;
}

const provinceBlocks = (id: string, size: number) => BLOCKS[id] ?? townBlocks(size);

/** How far from its centre a provincial capital reaches. */
export const provinceTownRadius = (id: string, size: number) => townRadius(provinceBlocks(id, size));

/** The middle of a block of a town, then its corners. */
function placesUnder(base: Vector3, [east, south]: Cell) {
  return CORNERS.map(
    ([dx, dz]) => [base.x + (east + dx) * BLOCK_SIDE, base.z + (south + dz) * BLOCK_SIDE] as const,
  );
}

const groundUnder = (base: Vector3, cell: Cell) => placesUnder(base, cell).map((place) => groundAt(...place));

/** Whether a block of a town falls on dry and fairly level ground of its own country. */
function hasRoom(base: Vector3, cell: Cell, steepest = MAX_SLOPE): boolean {
  if (placesUnder(base, cell).some((place) => isInRiver(...toMap(...place)))) return false;
  const ground = groundUnder(base, cell);
  const heights = ground.map(({ y }) => y);
  const isAbroad = groundAt(base.x, base.z).province === null;
  const isHome = ground.every(({ isLand, province }) => isLand && (province === null) === isAbroad);
  return isHome && Math.max(...heights) - Math.min(...heights) < steepest;
}

/** Height of a block over the centre of its town, in the town's own scale. */
const blockHeight = (base: Vector3, cell: Cell) =>
  (Math.max(...groundUnder(base, cell).map(({ y }) => y)) + TOWN_LIFT - base.y) / MIN_FACTOR;

/** Height of the main square of a provincial capital over its base, in the town's own scale. */
export const squareHeight = (id: string) => blockHeight(townBase(id), [0, 0]);

/** Where each monument of Buenos Aires stands around the Obelisco. */
export function monumentSpots(): TownPiece[] {
  const base = townBase(CAPITAL);
  return MONUMENTS.map(({ model, cell }) => ({ model, matrix: cellMatrix(cell, blockHeight(base, [0, 0])) }));
}

function modelOf(kind: BuildingKind, region: Region): MapModelName {
  const models = {
    tall: 'tower',
    apartments: 'apartment',
    houses: 'house',
    regional: TOWN_HOME[region],
  } as const;
  return models[kind];
}

/** What stands on the last block of a town: the water tank of the small ones, the stadium of the big ones. */
function outskirts(towers: number, region: Region): { model: MapModelName; scale: number } | null {
  if (towers >= STADIUM_TOWERS) return { model: 'stadium', scale: STADIUM_SCALE };
  return region === 'pampa' ? { model: 'water_tower', scale: 1 } : null;
}

function planTown(
  base: Vector3,
  region: Region,
  blocks: number,
  towers: number,
  civic: Civic,
  taken: readonly Cell[] = [],
): TownPlan {
  const at = (cell: Cell, quarterTurns?: number, scale?: number) =>
    cellMatrix(cell, blockHeight(base, cell), quarterTurns, scale);
  const seats = civic.filter(({ cell }, index) => index === 0 || hasRoom(base, cell));
  const occupied = new Set([...civic.map(({ cell }) => cell), ...taken].map(String));
  const isFree = (cell: Cell) => !occupied.has(String(cell)) && hasRoom(base, cell);
  const layout = townLayout(blocks, towers, isFree);
  const fringe = townFringe(blocks, Math.ceil(blocks * FRINGE_SHARE), isFree).filter((cell) =>
    hasRoom(base, cell, MAX_FRINGE_SLOPE),
  );
  const last = layout.at(-1);
  const edge = last && outskirts(towers, region);
  const built = edge ? layout.slice(0, -1) : layout;
  return {
    pieces: [
      ...seats.map(({ model, cell }) => ({ model, matrix: at(cell) })),
      ...built.map(({ kind, cell, quarterTurns }) => ({
        model: modelOf(kind, region),
        matrix: at(cell, quarterTurns),
      })),
      ...(edge ? [{ model: edge.model, matrix: at(last.cell, 0, edge.scale) }] : []),
    ],
    suburbs: fringe.map((cell, index) => ({ model: 'suburb', matrix: at(cell, index % 4) })),
    streets: [...seats, ...layout].map(({ cell }) => at(cell)),
  };
}

const capitals = new Map<string, TownPlan>();
const cities = new WeakMap<CitySpot, TownPlan>();

function planCapital(id: string, size: number, region: Region): TownPlan {
  const towers = Math.min(MAX_TOWERS, Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP)));
  const blocks = provinceBlocks(id, size);
  if (id === CAPITAL) return planTown(townBase(id), region, blocks, CAPITAL_TOWERS, [], AVENUE);
  return planTown(townBase(id), region, blocks, towers, PROVINCIAL_CENTRE);
}

/** A provincial capital: its blocks grow with the province's weight, around the seat that flies its banner. */
export function provinceTown(id: string, size: number, region: Region): TownPlan {
  const key = `${id} ${size} ${region}`;
  const plan = capitals.get(key) ?? planCapital(id, size, region);
  capitals.set(key, plan);
  return plan;
}

const CITY_BLOCKS = { min: 3, max: 20 } as const;
const TOWERS_AT_FULL_SIZE = 5;

function planCity({ position, point, size }: CitySpot): TownPlan {
  const blocks = Math.round(CITY_BLOCKS.min + Math.sqrt(size) * (CITY_BLOCKS.max - CITY_BLOCKS.min));
  const towers = Math.round(size * TOWERS_AT_FULL_SIZE);
  return planTown(position, regionOfPoint(point), blocks, towers, CITY_CENTRE);
}

/** Any other city, planned once: the ground, the buildings and the labels all ask for it. */
export function cityTown(city: CitySpot): TownPlan {
  const plan = cities.get(city) ?? planCity(city);
  cities.set(city, plan);
  return plan;
}
