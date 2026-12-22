import { applyCareerAction } from '../actions.js';
import { conquestActionError } from '../rules.js';
import { MATCH_ACTION_TYPES } from './types.js';
import type { ConquestMatch, ConquestMatchAction, ConquestMatchError, EventChoice } from './types.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import { resolveSeatEvent } from './events.js';
import { absorbView, findSeat, isSeatActive, seatView } from './seats.js';
import { applySeatWarAction, isWarAction, seatWarError } from './war.js';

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
  if (isWarAction(action)) return seatWarError(match, seatId, action);
  if (action.type === 'alliance' && match.seats.some((seat) => seat.career.party === action.party))
    return 'party_taken';
  return conquestActionError(seatView(match, seatId, MATCH_ACTIONS_PER_ROUND - used), action);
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
  if (isWarAction(action)) return [applySeatWarAction(match, seatId, action, simulate), null];
  return [absorbView(match, seatId, applyCareerAction(seatView(match, seatId), action)), null];
}

/**
 * Checks a player's whole plan against the current state as if the seat acted alone, after answering
 * its event card with `choice` (or the default). Runs on a zeroed seed and without rolling battles,
 * so the server's answer matches the client's and never depends on the hidden dice.
 * Other seats may still change the board before it runs; then the action is skipped.
 */
export function conquestPlanError(
  match: ConquestMatch,
  seatId: string,
  plan: readonly ConquestMatchAction[],
  choice?: EventChoice,
): { index: number; error: ConquestMatchError } | null {
  const error = seatError(match, seatId) ?? (findSeat(match, seatId)!.left ? 'seat_inactive' : null);
  if (error) return { index: 0, error };
  let next = resolveSeatEvent({ ...match, seed: 0 }, seatId, choice);
  for (const [index, action] of plan.entries()) {
    const [after, actionError] = applySeatAction(next, seatId, action, index, true);
    if (actionError) return { index, error: actionError };
    next = after;
  }
  return null;
}
