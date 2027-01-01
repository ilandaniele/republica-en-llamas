import type { ConquestState } from '../types.js';
import { attackTarget } from './battle.js';
import { cellDistance } from './grid.js';
import { heroMoves, heroTrip, isLanding } from './hero.js';
import { pathTo, stepCost, travel, unitTrip } from './movement.js';
import { UNIT_PROFILES } from './units.js';
import type { Domain } from './units.js';
import type { FieldUnit } from './types.js';

export interface PlannedRoute {
  /** Every cell of the way, the first one included. */
  path: number[];
  /** Index in the path of the last cell reached this turn. */
  today: number;
  /** Index in the path of the cell where each day ends, the arrival last. */
  stops: number[];
  /** Turns the trip takes, this one included. */
  turns: number;
}

interface Pace {
  domain: Domain;
  /** Points left this turn, and the ones of every turn after it. */
  left: number;
  full: number;
  isExpedition?: boolean;
}

/** Splits a way into the days it takes. */
function schedule(path: number[], { domain, left, full, isExpedition }: Pace): PlannedRoute {
  let points = left;
  let turns = 1;
  const stops: number[] = [];
  for (let step = 1; step < path.length; step++) {
    const cost = Math.min(full, stepCost(domain, path[step]!, isExpedition) ?? full);
    if (points < cost) {
      stops.push(step - 1);
      turns += 1;
      points = full;
    }
    points -= cost;
  }
  stops.push(path.length - 1);
  return { path, today: stops[0]!, stops, turns };
}

/** The way the player would follow to a place and how long it takes, or null when there is none. */
export function heroRoute(state: ConquestState, to: number): PlannedRoute | null {
  const { cell, moves } = state.world!.hero;
  if (to === cell || !isLanding(to)) return null;
  const trip = heroTrip(state, to);
  const path = pathTo(travel(trip), to);
  const { domain, isExpedition } = trip;
  return path && schedule(path, { domain, left: moves, full: heroMoves(state), isExpedition });
}

/** The way a unit would follow: up to its enemy's range when it attacks. */
export function unitRoute(state: ConquestState, unit: FieldUnit, to: number): PlannedRoute | null {
  if (to === unit.cell) return null;
  const path = pathTo(travel(unitTrip(state, unit, to)), to);
  if (!path) return null;
  const { domain, moves, range } = UNIT_PROFILES[unit.type];
  const reach = attackTarget(state, unit, to) ? range : 0;
  const way = path.slice(0, path.findIndex((cell) => cellDistance(cell, to) <= reach) + 1);
  return schedule(way, {
    domain,
    left: unit.moves,
    full: moves,
    isExpedition: unitTrip(state, unit).isExpedition === true,
  });
}
