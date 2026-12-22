import { rivalShare, candidateShare, supportLeader } from '../support.js';
import type { ConquestPartyId, ConquestProvince, ConquestState } from '../types.js';

/** Points a named candidate adds to the party's vote for governor. */
export const NOMINEE_BONUS = 6;

export interface GovernorOutlook {
  share: number;
  rival: number;
  winning: boolean;
}

/** How the party's candidate for governor of a province would do today, allies included. */
export function governorOutlook(state: ConquestState, province: ConquestProvince): GovernorOutlook {
  const { party, allies } = state.player;
  const share = candidateShare(province.support, party!, allies) + NOMINEE_BONUS;
  const rival = rivalShare(province.support, party!, allies);
  return { share: Math.round(share), rival: Math.round(rival), winning: share > rival };
}

/** Who governs a province after the vote: the party with most support, or the player's named candidate. */
export function electedGovernor(state: ConquestState, province: ConquestProvince): ConquestPartyId {
  const nominated = !!state.politics?.nominees[province.id] && !!state.player.party;
  return nominated && governorOutlook(state, province).winning
    ? state.player.party!
    : supportLeader(province.support);
}
