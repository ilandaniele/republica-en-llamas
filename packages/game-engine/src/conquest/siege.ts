import { unrestLevel } from './crisis.js';
import { shiftNation } from './economy.js';
import { holdsPresidency } from './presidency.js';
import type { ConquestActionError } from './rules.js';
import type { ConquestState, NationalEffect } from './types.js';

/** The day troops patrol the streets: unrest drops and half the country is outraged. */
export const SIEGE_DECLARED: NationalEffect = { unrest: -8, support: -2, approval: -5, markets: -4 };
/** Every turn it lasts. */
export const SIEGE_UPKEEP: NationalEffect = {
  unrest: -3,
  support: -1,
  approval: -2,
  dollar: 1.5,
  unemployment: 0.3,
  markets: -1,
};

const HOT: readonly string[] = ['riot', 'revolt'];

export function siegeError(state: ConquestState, active: boolean): ConquestActionError | null {
  if (!state.economy || !holdsPresidency(state)) return 'not_president';
  if (!active) return state.siege ? null : 'no_siege';
  if (state.siege) return 'siege_active';
  return Object.values(state.provinces).some((p) => HOT.includes(unrestLevel(p))) ? null : 'too_calm';
}

/** Declares or lifts the national state of siege. */
export function applySiege(state: ConquestState, active: boolean): ConquestState {
  const { siege: _siege, ...rest } = state;
  const decreed: ConquestState = {
    ...rest,
    ...(active && { siege: true }),
    log: [...state.log, { turn: state.turn, kind: active ? 'siege_declared' : 'siege_lifted' }],
  };
  return active ? shiftNation(decreed, SIEGE_DECLARED) : decreed;
}

export function runSiege(state: ConquestState): ConquestState {
  return state.siege ? shiftNation(state, SIEGE_UPKEEP) : state;
}
