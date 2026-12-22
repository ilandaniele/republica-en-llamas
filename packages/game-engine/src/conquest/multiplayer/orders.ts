import { isRecord } from '../../runValidation.js';
import { parseConquestMove } from '../moves.js';
import type { ConquestMove } from '../moves.js';
import { parsePoliticsMove } from '../politics/moves.js';
import type { ConquestBallot } from '../politics/types.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import { MATCH_ACTION_TYPES } from './types.js';
import type { ConquestMatchAction } from './types.js';

function isMatchAction(move: ConquestMove): move is ConquestMatchAction {
  return (MATCH_ACTION_TYPES as readonly string[]).includes(move.type);
}

/** Rebuilds an untrusted order from known fields only, or null when it is not a match action. */
export function parseConquestMatchAction(value: unknown): ConquestMatchAction | null {
  const move = parseConquestMove(value);
  return move && isMatchAction(move) ? move : null;
}

export function parseConquestPlan(value: unknown): ConquestMatchAction[] | null {
  if (!Array.isArray(value) || value.length > MATCH_ACTIONS_PER_ROUND) return null;
  const plan = value.map(parseConquestMatchAction);
  return plan.every((action) => action !== null) ? (plan as ConquestMatchAction[]) : null;
}

/** Rebuilds an untrusted ballot, `{ ballot }`, or null when nobody can be voted with it. */
export function parseConquestVote(value: unknown): ConquestBallot | null {
  if (!isRecord(value)) return null;
  const move = parsePoliticsMove({ type: 'cast_vote', ballot: value.ballot });
  return move?.type === 'cast_vote' ? move.ballot : null;
}
