import { shiftCareer } from '../paths.js';
import type { ConquestActionError } from '../rules.js';
import { shiftSupport, supportLeader, withProvince } from '../support.js';
import type { ConquestEventChoice, ConquestState } from '../types.js';
import { logPolitics, updatePolitics } from './state.js';

/** Renown lost for walking out, and what more it costs from a seat won with the party's votes. */
const LEAVE_RENOWN = -10;
const SEAT_RENOWN = -5;
/** Support the old party loses at home: people who only voted for the player. */
const LEAVE_SUPPORT = -4;

export function leaveError(state: ConquestState): ConquestActionError | null {
  const { party, office, status } = state.player;
  if (!state.politics) return 'politics_off';
  if (!party) return 'needs_party';
  if (status !== 'active') return 'not_active';
  return office === 'presidente' ? 'party_in_government' : null;
}

/** What leaving costs right now; a party the player founded also dissolves. */
export function leaveCost({ player }: ConquestState): ConquestEventChoice {
  const renown = LEAVE_RENOWN + (player.office === 'civilian' ? 0 : SEAT_RENOWN);
  return player.party === 'player' ? { renown } : { renown, support: LEAVE_SUPPORT };
}

/** Without its founder the party closes: its voters and its governors go to the others. */
function dissolveOwnParty(state: ConquestState): ConquestState {
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => {
      const support = shiftSupport(p.support, 'player', -100);
      return [id, { ...p, support, governor: p.governor === 'player' ? supportLeader(support) : p.governor }];
    }),
  );
  const { player: _wear, ...wear } = state.politics!.wear;
  const { vote } = state.politics!;
  return updatePolitics(
    { ...state, provinces, playerParty: null },
    { wear, vote: vote === 'player' ? null : vote },
  );
}

/**
 * The player resigns from the party: the candidacy, the allies and the campaign belonged to it.
 * A seat is personal and stays until the next election, which nobody wins without a party.
 */
export function leaveParty(state: ConquestState): ConquestState {
  const party = state.player.party!;
  const { support = 0, ...career } = leaveCost(state);
  const name = party === 'player' ? state.playerParty!.name : null;
  const player = { ...shiftCareer(state.player, career), party: null, candidacy: null, allies: [] };
  const alone = updatePolitics(
    { ...state, player },
    { momentum: 0, pacts: {}, nominees: {}, section: undefined },
  );
  const left =
    party === 'player'
      ? dissolveOwnParty(alone)
      : withProvince(alone, player.home, (p) => ({ support: shiftSupport(p.support, party, support) }));
  return logPolitics(left, { kind: 'left_party', party, name });
}
