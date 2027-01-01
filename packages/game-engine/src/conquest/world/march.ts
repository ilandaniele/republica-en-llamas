import type { ConquestState } from '../types.js';
import { attackCell, attackTarget, isInRange } from './battle.js';
import { cellDistance } from './grid.js';
import { canCrossBorder, pathTo, stepCost, travel, unitTrip } from './movement.js';
import { changeUnit, clearTarget, findUnit } from './state.js';
import { UNIT_PROFILES } from './units.js';
import type { FieldUnit } from './types.js';

/** How far along a path a unit gets with what it has left, never stopping on someone else. */
function lastStop(state: ConquestState, unit: FieldUnit, path: readonly number[]): [number, number] {
  const { domain } = UNIT_PROFILES[unit.type];
  const { isExpedition } = unitTrip(state, unit);
  const taken = new Set(state.world!.units.filter(({ id }) => id !== unit.id).map(({ cell }) => cell));
  let spent = 0;
  let stop: [number, number] = [0, 0];
  for (let step = 1; step < path.length; step++) {
    const isFerry = cellDistance(path[step - 1]!, path[step]!) > 1;
    const left = unit.moves - spent;
    const cost = isFerry ? left || Infinity : (stepCost(domain, path[step]!, isExpedition) ?? Infinity);
    spent += cost;
    if (spent > unit.moves) break;
    if (!taken.has(path[step]!)) stop = [step, spent];
  }
  return stop;
}

/** The way to a cell or, for a gun aimed at ground it cannot enter, to the nearest place it reaches from. */
function wayTo(state: ConquestState, unit: FieldUnit, to: number, isAttack: boolean): number[] | null {
  const { domain, range } = UNIT_PROFILES[unit.type];
  if (!isAttack || stepCost(domain, to, canCrossBorder(state, unit)) !== null)
    return pathTo(travel(unitTrip(state, unit, to)), to);
  const ways = travel(unitTrip(state, unit));
  let post = -1;
  ways.cost.forEach((cost, cell) => {
    if (cost > 0 && cellDistance(cell, to) <= range && (post < 0 || cost < ways.cost[post]!)) post = cell;
  });
  return post < 0 ? null : pathTo(ways, post);
}

/** Walks towards a cell; what is left of the way stays as its heading for the turns to come. */
export function marchUnit(state: ConquestState, id: number, to: number): ConquestState {
  const unit = findUnit(state, id);
  if (!unit || unit.cell === to) return unit ? clearTarget(state, id) : state;
  const isAttack = attackTarget(state, unit, to) !== null;
  if (isAttack && isInRange(unit, to)) return unit.hasFought ? state : attackCell(state, id, to);

  const path = wayTo(state, unit, to, isAttack);
  if (!path) return clearTarget(state, id);
  const reach = isAttack ? UNIT_PROFILES[unit.type].range : 0;
  const enough = path.findIndex((cell) => cellDistance(cell, to) <= reach);
  const way = path.slice(0, enough + 1);
  const [stop, spent] = lastStop(state, unit, way);
  let next = changeUnit(state, id, {
    cell: way[stop]!,
    moves: unit.moves - spent,
    target: to,
    ...(stop > 0 && { trail: way.slice(0, stop + 1) }),
  });
  const arrived = findUnit(next, id)!;
  if (isAttack && !arrived.hasFought && isInRange(arrived, to)) next = attackCell(next, id, to);
  else if (arrived.cell === to) next = clearTarget(next, id);
  return next;
}

/** Whether there is any way for a unit to get somewhere, or to its enemy there. */
export function canMarch(state: ConquestState, unit: FieldUnit, to: number): boolean {
  if (unit.cell === to) return false;
  const isAttack = attackTarget(state, unit, to) !== null;
  return (isAttack && isInRange(unit, to)) || wayTo(state, unit, to, isAttack) !== null;
}
