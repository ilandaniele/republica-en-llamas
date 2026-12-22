import { applyConquestAction } from './actions.js';
import { CONQUEST_DEFAULTS, CONQUEST_TRADES, PLAYER_PARTY_COLORS } from './constants.js';
import { ECONOMIC_MEASURE_IDS } from './measures.js';
import {
  isAiParty,
  isProvinceId,
  parseConquestMatchAction,
  parseEventChoice,
  parsePresidentialDecision,
} from './multiplayer/schema.js';
import { isRecord } from '../runValidation.js';
import { MAX_PARTY_NAME } from './rules.js';
import { endConquestTurn } from './turn.js';
import type { CapitalMove, ConquestAction, ConquestState, ProtestMethod } from './types.js';

/** Everything a player can do in a solo game, in the order it happened. */
export type ConquestMove = ConquestAction | { type: 'end_turn' };

/** A turn holds its actions, two card answers and its end. */
export const MAX_CONQUEST_MOVES = CONQUEST_DEFAULTS.turnLimit * (CONQUEST_DEFAULTS.actionPoints + 3);

const PROTEST_METHODS: readonly ProtestMethod[] = ['negotiate', 'repress'];
const CAPITAL_MOVES: readonly CapitalMove[] = ['inject', 'withdraw'];

function memberOf<T extends string>(options: readonly T[], value: unknown): T | null {
  return options.find((option) => option === value) ?? null;
}

function parseFounding({ name, color }: Record<string, unknown>): ConquestMove | null {
  const chosen = memberOf(PLAYER_PARTY_COLORS, color);
  if (typeof name !== 'string' || !chosen) return null;
  const trimmed = name.trim();
  return trimmed && trimmed.length <= MAX_PARTY_NAME
    ? { type: 'found_party', name: trimmed, color: chosen }
    : null;
}

function parseCareerMove(value: Record<string, unknown>): ConquestMove | null {
  const { type, province } = value;
  switch (type) {
    case 'join_party':
      return isAiParty(value.party) ? { type, party: value.party } : null;
    case 'found_party':
      return parseFounding(value);
    case 'choose_path': {
      const path = memberOf(CONQUEST_TRADES, value.path);
      return path && { type, path };
    }
    case 'invest':
    case 'spy_on':
      return isProvinceId(province) ? { type, province } : null;
    default:
      return null;
  }
}

function parseNationalMove(value: Record<string, unknown>): ConquestMove | null {
  const { type, province } = value;
  switch (type) {
    case 'move_capital': {
      const move = memberOf(CAPITAL_MOVES, value.move);
      return move && { type, move };
    }
    case 'economic_measure': {
      const measure = memberOf(ECONOMIC_MEASURE_IDS, value.measure);
      return measure && { type, measure };
    }
    case 'state_of_siege':
      return typeof value.active === 'boolean' ? { type, active: value.active } : null;
    case 'handle_protest': {
      const method = memberOf(PROTEST_METHODS, value.method);
      return method && isProvinceId(province) ? { type, province, method } : null;
    }
    default:
      return null;
  }
}

/** Rebuilds an untrusted solo move from known fields only, or null when it is not one. */
export function parseConquestMove(value: unknown): ConquestMove | null {
  if (!isRecord(value)) return null;
  const { type } = value;
  switch (type) {
    case 'end_turn':
    case 'work':
      return { type };
    case 'resolve_event': {
      const choice = parseEventChoice(value.choice);
      return choice === null ? null : { type, choice };
    }
    case 'presidential_decision': {
      const decision = parsePresidentialDecision(value.decision);
      return decision && { type, decision };
    }
    default:
      return parseConquestMatchAction(value) ?? parseCareerMove(value) ?? parseNationalMove(value);
  }
}

/** Applies a move; one that is not allowed right now returns the same state object. */
export function applyConquestMove(state: ConquestState, move: ConquestMove): ConquestState {
  return move.type === 'end_turn' ? endConquestTurn(state) : applyConquestAction(state, move);
}
