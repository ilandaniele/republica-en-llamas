import { foundedOwnParty } from '../elections.js';
import { drawConquestEvent, triggerConquestEvent } from '../events.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestState } from '../types.js';
import { isHeroAbroad } from '../world/abroad/state.js';
import { DEBATE_CARD_IDS, INTERNAL_CARD_ID } from './cards.js';
import { updatePolitics } from './state.js';
import { isVotingTurn } from './vote.js';

function debateCard(state: ConquestState): string | null {
  const debates = !!state.player.candidacy || holdsPresidency(state);
  if (!isVotingTurn(state) || !debates) return null;
  const election = Math.floor(state.turn / state.electionEvery);
  return DEBATE_CARD_IDS[election % DEBATE_CARD_IDS.length]!;
}

function followUpCard({ politics, turn }: ConquestState): string | null {
  const followUp = politics?.followUp;
  return followUp && turn >= followUp.due ? followUp.cardId : null;
}

function internalCard(state: ConquestState): string | null {
  const { politics, player, turn } = state;
  if (!politics?.leads || !foundedOwnParty(state) || player.status !== 'active') return null;
  return turn >= politics.internalDue ? INTERNAL_CARD_ID : null;
}

/** The living world already put enough on the table, or the player is out of the country: a president also has the national card to answer. */
const hasFullTable = (state: ConquestState): boolean =>
  (isHeroAbroad(state) && !holdsPresidency(state)) ||
  (state.world?.cards.length ?? 0) >= (holdsPresidency(state) ? 1 : 2);

/** Deals the turn's card: a political date if one is due, the shuffled deck otherwise. */
export function drawTurnCard(state: ConquestState): ConquestState {
  if (state.world?.jail) return state;
  const debate = debateCard(state);
  if (debate) return triggerConquestEvent(state, debate);
  const followUp = followUpCard(state);
  if (followUp) return triggerConquestEvent(updatePolitics(state, { followUp: null }), followUp);
  const internal = internalCard(state);
  if (internal) return triggerConquestEvent(state, internal);
  return hasFullTable(state) ? state : drawConquestEvent(state);
}
