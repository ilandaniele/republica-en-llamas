import type { ConquestBallot } from '../politics/types.js';
import type { PresidentialDecision } from '../types.js';
import { planEventChoiceAi, planSeatAi, planVoteAi } from './ai.js';
import type { ConquestAiPolicy } from './ai.js';
import { resolveSeatEvent } from './events.js';
import { planPresidentialDecisionAi } from './presidency.js';
import { redactMatchFor } from './privacy.js';
import { findSeat, isSeatActive } from './seats.js';
import type { ConquestMatch, ConquestMatchAction, ConquestRoundInput, EventChoice } from './types.js';

export interface ConquestBotTurn {
  plan: ConquestMatchAction[];
  choice?: EventChoice;
  decision?: PresidentialDecision;
  vote?: ConquestBallot;
}

const PEACE_STYLES: readonly ConquestAiPolicy[] = ['politician', 'politician', 'plotter'];
const WAR_STYLES: readonly ConquestAiPolicy[] = ['aggressive', 'politician', 'builder', 'plotter'];

/**
 * Styles rotate over the seats from the hidden seed, so clients cannot tell which one a bot plays. At
 * peace there are no armies: bots play politics, and some would rather rise if their province follows.
 */
function botStyle(match: ConquestMatch, seatId: string): ConquestAiPolicy {
  const styles = match.war ? WAR_STYLES : PEACE_STYLES;
  const index = match.seats.findIndex((seat) => seat.id === seatId);
  return styles[(match.seed + index) % styles.length]!;
}

/**
 * What a bot submits for the round, decided at the same moment and from the same redacted match a
 * player in its seat would get: no rival cards, governments or plans, and no dice.
 */
export function planBotTurn(match: ConquestMatch, seatId: string): ConquestBotTurn {
  const visible = redactMatchFor(match, seatId);
  const choice = findSeat(visible, seatId)?.event ? planEventChoiceAi(visible, seatId) : undefined;
  const decision = planPresidentialDecisionAi(match, seatId);
  const vote = planVoteAi(visible, seatId);
  return {
    plan: planSeatAi(resolveSeatEvent(visible, seatId, choice), seatId, botStyle(match, seatId)),
    ...(choice !== undefined && { choice }),
    ...(decision && { decision }),
    ...(vote && { vote }),
  };
}

/** Adds every bot's turn to what the players submitted; nobody else can answer for a bot. */
export function withBotTurns(match: ConquestMatch, input: ConquestRoundInput): ConquestRoundInput {
  const bots = match.seats.filter((seat) => seat.bot && isSeatActive(seat));
  if (!bots.length) return input;
  const plans = { ...input.plans };
  const choices = { ...input.choices };
  const decisions = { ...input.decisions };
  const votes = { ...input.votes };
  for (const { id } of bots) {
    const turn = planBotTurn(match, id);
    plans[id] = turn.plan;
    if (turn.choice !== undefined) choices[id] = turn.choice;
    if (turn.decision) decisions[id] = turn.decision;
    if (turn.vote) votes[id] = turn.vote;
  }
  return { plans, choices, decisions, votes };
}
