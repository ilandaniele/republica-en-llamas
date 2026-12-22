import { realIncome } from '../economy.js';
import { shiftCareer } from '../paths.js';
import type { ConquestActionError } from '../rules.js';
import { stepRng } from '../support.js';
import type { ConquestState } from '../types.js';
import { localFigure } from './figures.js';
import { leadershipError } from './party.js';
import { logPolitics, updatePolitics } from './state.js';

export const NOMINEE_COST = 12;
export const MAX_NOMINEES = 3;
/** Support the party needs in a province before anyone there will run for it. */
export const NOMINEE_BASE = 8;
/** Funds each governor sends the party every turn. */
export const GOVERNOR_DUES = 2;

export function nominateError(state: ConquestState, id: string): ConquestActionError | null {
  const error = leadershipError(state);
  if (error) return error;
  const province = state.provinces[id];
  const { nominees } = state.politics!;
  if (!province) return 'out_of_reach';
  if (id === state.player.home) return 'own_province';
  if (nominees[id]) return 'has_nominee';
  if (Object.keys(nominees).length >= MAX_NOMINEES) return 'max_nominees';
  if (province.support[state.player.party!] < NOMINEE_BASE) return 'needs_base';
  return state.player.funds < NOMINEE_COST ? 'needs_funds' : null;
}

export function nominateGovernor(state: ConquestState, id: string): ConquestState {
  const [rng, next] = stepRng(state);
  const { nominees } = state.politics!;
  const name = localFigure(rng(), Object.values(nominees));
  return updatePolitics(
    { ...next, player: shiftCareer(next.player, { funds: -NOMINEE_COST }) },
    { nominees: { ...nominees, [id]: name } },
  );
}

/** Provinces a named candidate governs for the player's party. */
export function heldProvinces(state: ConquestState): string[] {
  return Object.keys(state.politics?.nominees ?? {}).filter(
    (id) => state.provinces[id]!.governor === state.player.party,
  );
}

/** The party's governors send their dues. */
export function collectDues(state: ConquestState): ConquestState {
  const held = heldProvinces(state).length;
  if (!held) return state;
  return { ...state, player: shiftCareer(state.player, { funds: realIncome(state, held * GOVERNOR_DUES) }) };
}

/** Election results for the party's candidates: winners govern on, losers step aside. */
export function settleNominees(state: ConquestState): ConquestState {
  const held = heldProvinces(state);
  const races = Object.entries(state.politics!.nominees);
  const reported = races.reduce(
    (next, [province, name]) =>
      logPolitics(next, { kind: 'governor_race', province, name, won: held.includes(province) }),
    state,
  );
  return updatePolitics(reported, {
    nominees: Object.fromEntries(races.filter(([province]) => held.includes(province))),
  });
}
