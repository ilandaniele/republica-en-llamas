import { shiftNation } from '../economy.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestState, NationalEffect } from '../types.js';
import { BORDERING_NATIONS } from './grid.js';
import { warmTo } from './nations.js';
import { logWorld, updateWorld } from './state.js';
import type { WorldError } from './errors.js';
import type { Decree } from './types.js';

interface DecreeRule {
  /** Turns it stays in force. */
  turns: number;
  /** Turns before it can be signed again, once over. */
  rest: number;
  once?: NationalEffect;
  perTurn?: NationalEffect;
}

export const DECREE_RULES: Record<Decree, DecreeRule> = {
  close_borders: { turns: 4, rest: 2, once: { approval: -1 }, perTurn: { dollar: 0.5 } },
  close_airspace: { turns: 3, rest: 2, perTurn: { dollar: 0.3 } },
  mobilization: {
    turns: 6,
    rest: 4,
    once: { approval: -4, deficit: 1 },
    perTurn: { unemployment: -0.2, unrest: 0.5 },
  },
  curfew: { turns: 3, rest: 4, once: { approval: -4 }, perTurn: { unrest: -2, support: -0.5 } },
  national_address: { turns: 1, rest: 4, once: { approval: 3, unrest: -2 } },
  evacuation: { turns: 2, rest: 2, once: { deficit: 1, unrest: -1 } },
};
export const DECREES = Object.keys(DECREE_RULES) as Decree[];

export const inForce = (state: ConquestState, decree: Decree): boolean =>
  (state.world!.decrees[decree] ?? 0) >= state.turn;

export function decreeError(state: ConquestState, decree: Decree): WorldError | null {
  if (!holdsPresidency(state)) return 'not_president';
  const until = state.world!.decrees[decree];
  if (until === undefined) return null;
  if (until >= state.turn) return 'in_force';
  return state.turn <= until + DECREE_RULES[decree].rest ? 'not_ready' : null;
}

export function signDecree(state: ConquestState, decree: Decree): ConquestState {
  const { turns, once } = DECREE_RULES[decree];
  const signed = updateWorld(state, {
    decrees: { ...state.world!.decrees, [decree]: state.turn + turns - 1 },
  });
  const felt = once ? shiftNation(signed, once) : signed;
  const told =
    decree === 'close_borders' ? BORDERING_NATIONS.reduce((next, id) => warmTo(next, id, -4), felt) : felt;
  return logWorld(told, 'decree', { decree });
}

/** What the orders in force cost or give every turn. */
export function runDecrees(state: ConquestState): ConquestState {
  return DECREES.filter((decree) => inForce(state, decree)).reduce((next, decree) => {
    const { perTurn } = DECREE_RULES[decree];
    return perTurn ? shiftNation(next, perTurn) : next;
  }, state);
}
