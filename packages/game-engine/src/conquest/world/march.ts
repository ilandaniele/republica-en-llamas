import type { ConquestState } from '../types.js';
import { attackCell, attackTarget, isInRange } from './battle.js';
import { cellDistance } from './grid.js';
import { pathTo, stepCost, travel, unitTrip } from './movement.js';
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
    const cost = isFerry ? unit.moves - spent : (stepCost(domain, path[step]!, isExpedition) ?? Infinity);
    spent += cost;
    if (spent > unit.moves) break;
    if (!taken.has(path[step]!)) stop = [step, spent];
  }
  return stop;
}

/** Walks towards a cell; what is left of the way stays as its heading for the turns to come. */
export function marchUnit(state: ConquestState, id: number, to: number): ConquestState {
  const unit = findUnit(state, id);
  if (!unit || unit.cell === to) return unit ? clearTarget(state, id) : state;
  const isAttack = attackTarget(state, unit, to) !== null;
  if (isAttack && isInRange(unit, to)) return unit.hasFought ? state : attackCell(state, id, to);

  const path = pathTo(travel(unitTrip(state, unit, to)), to);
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
  if (attackTarget(state, unit, to) && isInRange(unit, to)) return true;
  return travel(unitTrip(state, unit, to)).cost[to]! > 0;
}
