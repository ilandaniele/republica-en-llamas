import { nationalShare } from '../support.js';
import { nationalMood } from './mood.js';
import type { ConquestOffice, ConquestPartyId, ConquestState } from '../types.js';

/** Followers of an independent, as if they led a party this strong at home. */
const INDEPENDENT_BASE = 10;
/** Share of the home base that follows a player with full renown to the polls. */
const LOYAL_FOLLOWERS = 0.2;
const MAX_FOLLOWERS = 8;
const NATIONAL_NAME = 1;

/**
 * National points the player's vote is worth: their followers in the home province, more with renown,
 * weighted by how much of the country lives there, plus what a known name moves everywhere else.
 */
export function voteWeight(state: ConquestState): number {
  const { home, party, renown } = state.player;
  const province = state.provinces[home]!;
  const base = party ? province.support[party] : INDEPENDENT_BASE;
  const followers = Math.min(MAX_FOLLOWERS, 1 + base * LOYAL_FOLLOWERS * (renown / 100));
  const fromHome = nationalShare(state, (p) => (p.id === home ? followers : 0));
  return fromHome + (renown / 100) * NATIONAL_NAME;
}

/** Points the player's own vote, 0 before casting it, and the other players online give a candidate. */
function voteBonus(state: ConquestState, party: ConquestPartyId): number {
  const { vote, backing } = state.politics ?? {};
  return (vote === party ? voteWeight(state) : 0) + (backing?.[party] ?? 0);
}

/** What election day adds to, or takes from, the votes of an established party's own candidate. */
export function rivalBonus(state: ConquestState, party: ConquestPartyId): number {
  return voteBonus(state, party) + nationalMood(state, party);
}

/**
 * Allies who drop their own candidate and back the player's bid for the presidency: only those
 * whose party does not outweigh the player's. A bigger partner runs on its own.
 */
export function presidentialAllies(state: ConquestState): readonly ConquestPartyId[] {
  const { party, allies } = state.player;
  if (!state.politics || !party) return allies;
  const weight = (id: ConquestPartyId) => nationalShare(state, (p) => p.support[id]);
  return allies.filter((ally) => weight(ally) <= weight(party));
}

/** Points the campaign, and the player's vote for themself, add to their own race. */
export function raceBonus(state: ConquestState, office: ConquestOffice): number {
  const { party } = state.player;
  if (!state.politics || !party) return 0;
  const national = office === 'presidente' ? voteBonus(state, party) + nationalMood(state, party) : 0;
  return state.politics.momentum + national;
}
