import { clamp, createRng } from '../../utils.js';
import { CONQUEST_PARTIES } from '../constants.js';
import { countryStress } from '../economy.js';
import type { ConquestPartyId, ConquestState } from '../types.js';
import { currentGovernment } from './government.js';
import { updatePolitics } from './state.js';

/** Most points the national mood gives a party, or takes from it, at one election. */
const MOOD_SWING = 6;
/** Points each term in government costs a party from then on, whoever its president was. */
const TERM_WEAR = 4;
/** Nobody can be more worn out than this, however long the story. */
const MAX_WEAR = 100;
/** Points each point of economic stress is worth to the government that adds or removes it. */
const WALLET_WEIGHT = 0.4;
const WALLET_SWING = 6;
const MOOD_SALT = 0x6d2b79f5;

/** The winds of each election, known to the polls: they turn the turn after people vote. */
export function seasonalMood(state: ConquestState, party: ConquestPartyId): number {
  const published = state.politics?.season;
  if (published) return published[party] ?? 0;
  const election = Math.ceil(state.turn / state.electionEvery);
  const rng = createRng((state.seed ^ Math.imul(election, MOOD_SALT)) >>> 0);
  const moods = CONQUEST_PARTIES.map(() => (rng() * 2 - 1) * MOOD_SWING);
  return moods[CONQUEST_PARTIES.indexOf(party)]!;
}

/** Points a party has worn out by governing, the current term included. */
function governingWear(state: ConquestState, party: ConquestPartyId): number {
  const governs = currentGovernment(state)?.party === party;
  return (state.politics?.wear[party] ?? 0) + (governs ? TERM_WEAR : 0);
}

/** Points the wallet gives whoever governs: stress they took off the economy they inherited, or added to it. */
export function economicVote(state: ConquestState, party: ConquestPartyId): number {
  if (!state.politics || currentGovernment(state)?.party !== party) return 0;
  return clamp(
    (state.politics.inherited - countryStress(state)) * WALLET_WEIGHT,
    -WALLET_SWING,
    WALLET_SWING,
  );
}

/** Points an election adds to a party, or takes from it: the mood of the day, the wallet and the wear of governing. */
export function nationalMood(state: ConquestState, party: ConquestPartyId): number {
  return state.politics
    ? seasonalMood(state, party) + economicVote(state, party) - governingWear(state, party)
    : 0;
}

/** Closes a term: `before` is the country as it voted, and whoever governed it pays for that. */
export function settleWear(before: ConquestState, after: ConquestState): ConquestState {
  const party = currentGovernment(before)?.party;
  if (!party) return after;
  const wear = Math.min(MAX_WEAR, governingWear(before, party));
  return updatePolitics(after, { wear: { ...before.politics!.wear, [party]: wear } });
}
