import {
  CELL_COUNT,
  adjacentCells,
  capitalAt,
  cellDistance,
  foreignCityAt,
  isAbroad,
  isRoad,
  isSea,
  terrainAt,
} from './grid.js';
import { UNIT_PROFILES } from './units.js';
import type { Domain } from './units.js';
import type { Terrain } from './grid.js';
import type { ConquestState } from '../types.js';
import type { FieldUnit } from './types.js';

const GROUND_COST: Record<Exclude<Terrain, 'sea' | 'peak'>, number> = {
  plain: 2,
  woods: 3,
  hills: 4,
  mountains: 6,
};
const ROAD_COST = 1;
const OPEN_COST = 2;
/** The Strait of Magellan: the ferry between Santa Cruz and Tierra del Fuego. */
const FERRY_COST = 6;
const FERRY: readonly [number, number] = [5896, 6138];

/** What a step into a cell costs, or null when that kind of unit cannot stand there. */
export function stepCost(domain: Domain, cell: number, isExpedition = false): number | null {
  if (domain === 'air') return OPEN_COST;
  if (domain === 'sea') return isSea(cell) ? OPEN_COST : null;
  const terrain = terrainAt(cell);
  if (terrain === 'sea' || terrain === 'peak') return null;
  if (isAbroad(cell) && !isExpedition) return null;
  return isRoad(cell) ? ROAD_COST : GROUND_COST[terrain];
}

export interface Trip {
  domain: Domain;
  from: number;
  /** Land units may cross the border. */
  isExpedition?: boolean;
  /** Cells the traveller cannot even cross. */
  isBlocked?: (cell: number) => boolean;
  /** Stop looking further than this. */
  budget?: number;
  /** Stop once this cell is reached; it can be entered even when blocked. */
  goal?: number;
}

export interface Travel {
  /** Cost of reaching each cell, or -1. */
  cost: Int32Array;
  previous: Int32Array;
}

function exits(domain: Domain, cell: number): readonly number[] {
  if (domain !== 'land' || !FERRY.includes(cell)) return adjacentCells(cell);
  return [...adjacentCells(cell), FERRY[0] === cell ? FERRY[1] : FERRY[0]];
}

/** Cheapest way to every cell within a budget. Costs are small whole numbers, so a queue per cost is enough. */
export function travel({ domain, from, isExpedition, isBlocked, budget = 4000, goal }: Trip): Travel {
  const cost = new Int32Array(CELL_COUNT).fill(-1);
  const previous = new Int32Array(CELL_COUNT).fill(-1);
  const queues: number[][] = [[from]];
  cost[from] = 0;
  for (let spent = 0; spent < queues.length && spent <= budget; spent++) {
    for (const cell of queues[spent] ?? []) {
      if (cost[cell] !== spent) continue;
      if (cell === goal) return { cost, previous };
      if (cell !== from && isBlocked?.(cell)) continue;
      for (const next of exits(domain, cell)) {
        const step = stepCost(domain, next, isExpedition);
        if (step === null || (next !== goal && isBlocked?.(next))) continue;
        const total = spent + (cellDistance(cell, next) > 1 ? FERRY_COST : step);
        if (total > budget || (cost[next]! >= 0 && cost[next]! <= total)) continue;
        cost[next] = total;
        previous[next] = cell;
        (queues[total] ??= []).push(next);
      }
    }
  }
  return { cost, previous };
}

/** The cells from a start to an end, both included, or null when there is no way. */
export function pathTo({ cost, previous }: Travel, to: number): number[] | null {
  if (cost[to]! < 0) return null;
  const path = [to];
  while (previous[path[0]!]! >= 0) path.unshift(previous[path[0]!]!);
  return path;
}

export const unitAt = (units: readonly FieldUnit[], cell: number): FieldUnit | undefined =>
  units.find((unit) => unit.cell === cell);

/** Whether two sides shoot at each other: everyone does, except the state and its own. */
export const areEnemies = (a: FieldUnit['side'], b: FieldUnit['side']): boolean => a !== b;

/** A city held by another side stops an army as a wall would. */
export function isHostileCity(state: ConquestState, side: FieldUnit['side'], cell: number): boolean {
  if (foreignCityAt(cell)) return side !== 'foreign';
  const province = capitalAt(cell);
  return province !== null && areEnemies(side, state.provinces[province]!.force);
}

const SIGHT = 2;
const COVER: readonly Terrain[] = ['woods', 'hills', 'mountains'];

/** Submarines dive and armed bands take to the woods and hills, unseen until whoever hunts them comes close. */
export function isHidden(state: ConquestState, unit: FieldUnit, watcher: FieldUnit['side']): boolean {
  if (unit.side === watcher) return false;
  const isSubmerged = unit.type === 'submarine';
  if (!isSubmerged && !(unit.type === 'rebels' && COVER.includes(terrainAt(unit.cell)))) return false;
  const world = state.world!;
  if (watcher === 'state' && world.research.done.includes('satellites')) return false;
  return !world.units.some(
    (other) =>
      other.side === watcher &&
      (!isSubmerged || UNIT_PROFILES[other.type].domain === 'sea') &&
      cellDistance(other.cell, unit.cell) <= SIGHT,
  );
}

function blockedFor(state: ConquestState, unit: FieldUnit): (cell: number) => boolean {
  const { domain } = UNIT_PROFILES[unit.type];
  const enemies = new Set(
    state
      .world!.units.filter(
        (other) => areEnemies(unit.side, other.side) && UNIT_PROFILES[other.type].domain !== 'air',
      )
      .map((other) => other.cell),
  );
  if (domain === 'air') return () => false;
  return (cell) => enemies.has(cell) || (domain === 'land' && isHostileCity(state, unit.side, cell));
}

/** Only an army at war with a bordering country, or one that comes from it, walks on foreign soil. */
export function canCrossBorder(state: ConquestState, unit: FieldUnit): boolean {
  return unit.side === 'foreign' || (unit.side === 'state' && state.world!.wars.length > 0);
}

export function unitTrip(state: ConquestState, unit: FieldUnit, goal?: number): Trip {
  return {
    domain: UNIT_PROFILES[unit.type].domain,
    from: unit.cell,
    isExpedition: canCrossBorder(state, unit),
    isBlocked: blockedFor(state, unit),
    ...(goal !== undefined && { goal }),
  };
}

/** Cells a unit can stop at this turn, with what each one costs. */
export function reachableCells(state: ConquestState, unit: FieldUnit): Map<number, number> {
  const { cost } = travel({ ...unitTrip(state, unit), budget: unit.moves });
  const occupied = new Set(state.world!.units.map(({ cell }) => cell));
  const reachable = new Map<number, number>();
  cost.forEach((spent, cell) => {
    if (spent > 0 && !occupied.has(cell)) reachable.set(cell, spent);
  });
  return reachable;
}
