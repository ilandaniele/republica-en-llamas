import type { ConquestState } from '../types.js';
import { seatProvince } from './atom/state.js';
import { capitalCell, cellDistance, nearestProvince } from './grid.js';
import { commandsUnit } from './command.js';
import { changeUnit, logWorld, placeUnit, unitsOf } from './state.js';
import { UNIT_PROFILES } from './units.js';
import type { FieldUnitType } from './types.js';

const NEARBY = 14;

/** The state sends a force to a place: the closest free unit of that type, or a new one from the nearest city. */
export function dispatchState(state: ConquestState, type: FieldUnitType, cell: number): ConquestState {
  const province = nearestProvince(cell);
  const closest = unitsOf(state, 'state')
    .filter((unit) => unit.type === type && cellDistance(unit.cell, cell) <= NEARBY)
    .sort((a, b) => cellDistance(a.cell, cell) - cellDistance(b.cell, cell) || a.id - b.id)[0];
  const from = state.provinces[province]!.force === 'state' ? province : seatProvince(state);
  const sent = closest
    ? changeUnit(state, closest.id, { target: cell })
    : placeUnit(state, capitalCell(from), {
        type,
        side: 'state',
        moves: UNIT_PROFILES[type].moves,
        target: cell,
      });
  return sent === state ? state : logWorld(sent, 'dispatched', { unit: type, province });
}

/** Whether the computer moves the state's army, because the player does not command that unit. */
export const isStateMovedByAi = (state: ConquestState, id: number): boolean => {
  const unit = state.world!.units.find((candidate) => candidate.id === id);
  return !!unit && unit.side === 'state' && !commandsUnit(state, unit);
};
