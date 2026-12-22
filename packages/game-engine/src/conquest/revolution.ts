import { shiftNation } from './economy.js';
import type { ConquestState, NationalEffect } from './types.js';

/** Points for taking the capital by force: what a presidential term pays. */
export const REVOLUTION_POINTS = 60;
/** What the country pays for changing hands at gunpoint. */
export const REVOLUTION_COST = {
  inflation: 10,
  dollar: 12,
  unemployment: 3,
} as const satisfies NationalEffect;

/** The resistance holds the capital: its leader governs a wounded country, a whole term before elections. */
export function seizePower(state: ConquestState): ConquestState {
  const { turn, electionEvery, player } = state;
  return shiftNation(
    {
      ...state,
      score: state.score + REVOLUTION_POINTS,
      electionsFrom: turn + electionEvery,
      player: { ...player, status: 'active', office: 'presidente' },
      log: [...state.log, { turn, kind: 'restored' }],
    },
    REVOLUTION_COST,
  );
}
