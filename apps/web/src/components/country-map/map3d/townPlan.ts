import type { Matrix4, Vector3 } from 'three';
import { CAPITAL, PLACES } from '@republica/game-engine';
import { argentineCitySpots, cityAnchor, neighbourCitySpots, onGround } from './campaign.js';
import type { CitySpot } from './campaign.js';
import { CAPITAL_CITIES, CAPITAL_NAMES } from '../map/capitals.js';
import { provinceRegion, regionOfPoint } from './regions.js';
import type { Region } from './regions.js';
import type { MapModelName } from './models.js';
import { groundAt } from './ground.js';
import {
  BLOCK,
  cellMatrix,
  edgeLots,
  growth,
  headed,
  lotOf,
  tallestFirst,
  townBlocks,
  townRadius,
} from './townLayout.js';
import type { Cell, Civic } from './townLayout.js';
import { townStyle } from './townStyles.js';
import type { FacadeTone, TownStyle } from './townStyles.js';
import { isInRiver } from './waterways.js';
import { toMap } from './world.js';
import { cellSpot } from './world/cells.js';
import { BUILDING_FACTOR, MIN_FACTOR } from './zoomScale.js';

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
/** A stadium fills four blocks. */
const STADIUM_SCALE = 1.2;
/** Room around a place of the map, from its middle to that of the closest block. */
export const PLACE_REACH = 0.065;
/** Towns farther apart than this never touch, in world units. */
const MEETING_DISTANCE = 1.2;
/** Homes a town keeps for each park, station or factory it is given. */
const HOMES_PER_WORK = 2;

/** La Plata shares its corner of the map with Buenos Aires, so it grows no further than this. */
const BLOCKS: Record<string, number> = { [CAPITAL]: 30, '06': 13 };
/** Buenos Aires grows inland from the river, off the middle of its tiny province. */
const CAPITAL_SHIFT = { x: -0.08, z: 0.02 } as const;

/** The seat of the province on the main square, with the church beside it. */
const provincialCentre = ({ statehouse, plaza, church }: TownStyle): Civic => [
  { model: statehouse, cell: [0, 0] },
  { model: plaza, cell: [0, 1] },
  { model: church, cell: [1, 1] },
];
const cityCentre = ({ plaza, church }: TownStyle): Civic => [
  { model: plaza, cell: [0, 0] },
  { model: church, cell: [0, -1] },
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
  /** Heading of its streets, in radians. */
  turn: number;
  pieces: TownPiece[];
  /** How many of the first pieces are sights, which keep their own colours. */
  sights: number;
  facades: FacadeTone;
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

/** Half the diagonal of a block at the largest size towns are drawn with. */
const BLOCK_REACH = BLOCK * BUILDING_FACTOR * Math.SQRT1_2;
let townCentres: readonly Vector3[] | null = null;

/** The towns close enough to meet the one at `base` as they grow. */
function neighboursOf(base: Vector3): Vector3[] {
  townCentres ??= [
    ...Object.keys(CAPITAL_CITIES).map(townBase),
    ...[...argentineCitySpots(), ...neighbourCitySpots()].map(({ position }) => position),
  ];
  const isNear = (gap: number) => gap > 0 && gap < MEETING_DISTANCE;
  return townCentres.filter((centre) => isNear(Math.hypot(centre.x - base.x, centre.z - base.z)));
}

/** Whether a block stays on its own side of the line halfway to each neighbouring town. */
function isOwnSide(base: Vector3, neighbours: readonly Vector3[], cell: Cell, turn: number): boolean {
  const [x, z] = headed(cell, turn).map((blocks) => blocks * BLOCK * BUILDING_FACTOR) as [number, number];
  return neighbours.every((other) => {
    const [dx, dz] = [other.x - base.x, other.z - base.z];
    const gap = Math.hypot(dx, dz);
    return (x * dx + z * dz) / gap + BLOCK_REACH < gap / 2;
  });
}

/** Whether a block leaves clear the bases, ports and universities that stand on the map by themselves. */
function leavesPlaces(base: Vector3, cell: Cell, turn: number): boolean {
  const [x, z] = headed(cell, turn).map((blocks) => blocks * BLOCK * BUILDING_FACTOR) as [number, number];
  return PLACES.every(({ cell: place }) => {
    const spot = cellSpot(place);
    return Math.hypot(base.x + x - spot.x, base.z + z - spot.z) > PLACE_REACH;
  });
}

const provinceBlocks = (id: string, size: number) => BLOCKS[id] ?? townBlocks(size);

/** How far from its centre a provincial capital reaches. */
export const provinceTownRadius = (id: string, size: number) => townRadius(provinceBlocks(id, size));

/** The middle of a block of a town, then its corners. */
function placesUnder(base: Vector3, [along, across]: Cell, turn: number) {
  return CORNERS.map(([dx, dz]) => {
    const [east, south] = headed([along + dx, across + dz], turn);
    return [base.x + east * BLOCK_SIDE, base.z + south * BLOCK_SIDE] as const;
  });
}

const groundUnder = (base: Vector3, cell: Cell, turn: number) =>
  placesUnder(base, cell, turn).map((place) => groundAt(...place));

/** Whether a block of a town falls on dry and fairly level ground of its own country. */
function hasRoom(base: Vector3, cell: Cell, turn: number, steepest = MAX_SLOPE): boolean {
  if (placesUnder(base, cell, turn).some((place) => isInRiver(...toMap(...place)))) return false;
  const ground = groundUnder(base, cell, turn);
  const heights = ground.map(({ y }) => y);
  const isAbroad = groundAt(base.x, base.z).province === null;
  const isHome = ground.every(({ isLand, province }) => isLand && (province === null) === isAbroad);
  return isHome && Math.max(...heights) - Math.min(...heights) < steepest;
}

/** Height of a block over the centre of its town, in the town's own scale. */
const blockHeight = (base: Vector3, cell: Cell, turn: number) =>
  (Math.max(...groundUnder(base, cell, turn).map(({ y }) => y)) + TOWN_LIFT - base.y) / MIN_FACTOR;

/** Where each monument of Buenos Aires stands around the Obelisco. */
export function monumentSpots(): TownPiece[] {
  const base = townBase(CAPITAL);
  return MONUMENTS.map(({ model, cell }) => ({
    model,
    matrix: cellMatrix(cell, 0, blockHeight(base, [0, 0], 0)),
  }));
}

/** The kinds of blocks of a town from its centre out, one for each block it still has to build. */
function blockModels(style: TownStyle, count: number, towers: number): MapModelName[] {
  const cycle = (models: readonly MapModelName[], length: number) =>
    Array.from({ length }, (_, index) => models[index % models.length]!);
  const tall = Math.min(towers, count);
  const apartments = Math.min(count - tall, Math.ceil(count * style.apartmentShare));
  const rest = count - tall - apartments;
  const works = [...style.middle, ...style.edge].slice(0, Math.floor(rest / (HOMES_PER_WORK + 1)));
  const middle = works.slice(0, style.middle.length);
  return [
    ...cycle(style.downtown, tall),
    ...cycle(style.apartments, apartments),
    ...middle,
    ...cycle(style.homes, rest - works.length),
    ...works.slice(middle.length),
  ];
}

/** Takes the first `count` cells that pass, leaving the rest unasked: looking at the ground is slow. */
function firstFree(cells: readonly Cell[], count: number, isFree: (cell: Cell) => boolean): Cell[] {
  const found: Cell[] = [];
  for (const cell of cells) {
    if (found.length >= count) break;
    if (isFree(cell)) found.push(cell);
  }
  return found;
}

function planTown(
  base: Vector3,
  style: TownStyle,
  blocks: number,
  towers: number,
  civic: Civic,
  taken: readonly Cell[] = [],
): TownPlan {
  const { turn } = style;
  const at = (cell: Cell, quarterTurns?: number, scale?: number, height = blockHeight(base, cell, turn)) =>
    cellMatrix(cell, turn, height, quarterTurns, scale);
  const neighbours = neighboursOf(base);
  const occupied = new Set(taken.map(String));
  const isFree = (cell: Cell) =>
    !occupied.has(String(cell)) &&
    isOwnSide(base, neighbours, cell, turn) &&
    leavesPlaces(base, cell, turn) &&
    hasRoom(base, cell, turn);
  const claim = (cells: readonly Cell[]) => cells.forEach((cell) => occupied.add(String(cell)));
  const queue = growth(style);
  const inView = queue.filter((cell) => headed(cell, turn)[1] > -0.6);

  const sights: { model: MapModelName; cell: Cell }[] = [];
  for (const { model, cell } of [...civic, ...style.sights.map((model) => ({ model, cell: null }))]) {
    const isSeat = sights.length === 0 && cell;
    const [spot] = isSeat ? [cell] : firstFree(cell ? [cell, ...inView] : inView, 1, isFree);
    if (!spot) continue;
    sights.push({ model, cell: spot });
    claim([spot]);
  }

  const grounds = style.stadiums.flatMap((model) => {
    const middle = edgeLots(blocks, style).find((lot) => lotOf(lot).every(isFree));
    if (!middle) return [];
    const lot = lotOf(middle);
    claim(lot);
    return [{ model, middle, lot, height: Math.max(...lot.map((cell) => blockHeight(base, cell, turn))) }];
  });

  const built = tallestFirst(firstFree(queue, blocks, isFree), style);
  claim(built);
  const models = blockModels(style, built.length, towers);
  const fringe = firstFree(queue, Math.ceil(blocks * FRINGE_SHARE), isFree).filter((cell) =>
    hasRoom(base, cell, turn, MAX_FRINGE_SLOPE),
  );
  return {
    turn,
    facades: style.facades,
    sights: sights.length + grounds.length,
    pieces: [
      ...sights.map(({ model, cell }) => ({ model, matrix: at(cell) })),
      ...grounds.map(({ model, middle, height }) => ({
        model,
        matrix: at(middle, 0, STADIUM_SCALE, height),
      })),
      ...built.map((cell, index) => ({ model: models[index]!, matrix: at(cell, (index * 7) % 4) })),
    ],
    suburbs: fringe.map((cell, index) => ({
      model: style.suburbs[index % style.suburbs.length]!,
      matrix: at(cell, index % 4),
    })),
    streets: [
      ...sights.map(({ cell }) => at(cell)),
      ...grounds.flatMap(({ lot, height }) => lot.map((cell) => at(cell, 0, 1, height))),
      ...built.map((cell) => at(cell)),
    ],
  };
}

const capitals = new Map<string, TownPlan>();
const cities = new WeakMap<CitySpot, TownPlan>();

const capitalStyle = (id: string, region: Region, towers: number) =>
  townStyle(CAPITAL_NAMES[id] ?? 'Buenos Aires', region, towers);

function planCapital(id: string, size: number, region: Region): TownPlan {
  const towers = Math.min(MAX_TOWERS, Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP)));
  const blocks = provinceBlocks(id, size);
  const style = capitalStyle(id, region, id === CAPITAL ? CAPITAL_TOWERS : towers);
  if (id === CAPITAL) return planTown(townBase(id), style, blocks, CAPITAL_TOWERS, [], AVENUE);
  return planTown(townBase(id), style, blocks, towers, provincialCentre(style));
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

function planCity({ name, position, point, size }: CitySpot): TownPlan {
  const blocks = Math.round(CITY_BLOCKS.min + Math.sqrt(size) * (CITY_BLOCKS.max - CITY_BLOCKS.min));
  const towers = Math.round(size * TOWERS_AT_FULL_SIZE);
  const style = townStyle(name, regionOfPoint(point), towers);
  return planTown(position, style, blocks, towers, cityCentre(style));
}

/** Any other city, planned once: the ground, the buildings and the labels all ask for it. */
export function cityTown(city: CitySpot): TownPlan {
  const plan = cities.get(city) ?? planCity(city);
  cities.set(city, plan);
  return plan;
}

/** A spot in front of the seat of a provincial capital, `front` units from its middle, in the town's own scale. */
export function forecourt(id: string, front: number): readonly [number, number, number] {
  const base = townBase(id);
  const { turn } = capitalStyle(id, provinceRegion(id), 0);
  const [east, south] = headed([0, front], turn);
  return [east, blockHeight(base, [0, 0], turn), south];
}
