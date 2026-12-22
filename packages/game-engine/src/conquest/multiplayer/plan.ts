import { applyWarAction } from '../actions.js';
import { recordRank } from '../life.js';
import { conquestActionError } from '../rules.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import { resolveSeatEvent } from './events.js';
import { publishedMatch } from './privacy.js';
import { findSeat, isSeatActive } from './seats.js';
import { MATCH_ACTION_TYPES } from './types.js';
import type { ConquestMatch, ConquestMatchAction, ConquestMatchError, EventChoice } from './types.js';
import { declareSeatCivilWar, risingError } from './uprising.js';
import { playSeat, seatView } from './view.js';
import { marchSeatTroops, settleWar } from './war.js';

function seatError(match: ConquestMatch, seatId: string): ConquestMatchError | null {
  const seat = findSeat(match, seatId);
  if (!seat) return 'not_seated';
  if (match.isOver) return 'game_over';
  return isSeatActive(seat) ? null : 'seat_inactive';
}

/** Why a seat cannot take this action as its `used`-th action of the round, or null. */
export function seatActionError(
  match: ConquestMatch,
  seatId: string,
  action: ConquestMatchAction,
  used = 0,
): ConquestMatchError | null {
  const error = seatError(match, seatId);
  if (error) return error;
  if (used >= MATCH_ACTIONS_PER_ROUND) return 'too_many_actions';
  if (!MATCH_ACTION_TYPES.includes(action.type)) return 'bad_action';
  if (action.type === 'alliance' && match.seats.some((seat) => seat.career.party === action.party))
    return 'party_taken';
  return (
    conquestActionError(seatView(match, seatId, MATCH_ACTIONS_PER_ROUND - used), action) ??
    risingError(match, seatId, action)
  );
}

export function applySeatAction(
  match: ConquestMatch,
  seatId: string,
  action: ConquestMatchAction,
  used = 0,
  simulate = false,
): [ConquestMatch, ConquestMatchError | null] {
  const error = seatActionError(match, seatId, action, used);
  if (error) return [match, error];
  if (action.type === 'move_troops')
    return [settleWar(marchSeatTroops(match, seatId, action, simulate)), null];
  if (action.type === 'civil_war') return [declareSeatCivilWar(match, seatId, simulate), null];
  return [playSeat(match, seatId, (view) => recordRank(applyWarAction(view, action))), null];
}

export interface PlannedMatch {
  /** The match once the seat played what it could of its plan. */
  match: ConquestMatch;
  refusal: { index: number; error: ConquestMatchError } | null;
}

/**
 * Plays a player's whole plan against the current state as if the seat acted alone, after answering its
 * event card with `choice` (or the default), and stops at the first refused action. Runs on what the seat
 * may know, without the seed and without rolling battles, so the server's answer matches the client's and
 * never depends on the hidden dice. Other seats may still change the board before it runs; then the
 * action is skipped.
 */
export function projectConquestPlan(
  match: ConquestMatch,
  seatId: string,
  plan: readonly ConquestMatchAction[],
  choice?: EventChoice,
): PlannedMatch {
  const error = seatError(match, seatId) ?? (findSeat(match, seatId)!.left ? 'seat_inactive' : null);
  if (error) return { match, refusal: { index: 0, error } };
  let next = resolveSeatEvent(publishedMatch(match), seatId, choice);
  for (const [index, action] of plan.entries()) {
    const [after, actionError] = applySeatAction(next, seatId, action, index, true);
    if (actionError) return { match: next, refusal: { index, error: actionError } };
    next = after;
  }
  return { match: next, refusal: null };
}

/** The first action of a plan the engine refuses, with its reason, or null. */
export function conquestPlanError(...plan: Parameters<typeof projectConquestPlan>): PlannedMatch['refusal'] {
  return projectConquestPlan(...plan).refusal;
}
