import { SWING_CANDIDATE_COUNT, SWING_LEGISLATOR_IDS } from '../congressSession.js';
import type { SwingLegislatorId } from '../congressSession.js';
import { applyConquestAction } from './actions.js';
import { CONQUEST_DEFAULTS, CONQUEST_TRADES, PLAYER_PARTY_COLORS } from './constants.js';
import { UNIT_TYPES } from './forces.js';
import { LAW_CONCESSIONS, LAW_ROUTES } from './lawSession.js';
import { ECONOMIC_MEASURE_IDS } from './measures.js';
import {
  isAiParty,
  isProvinceId,
  parseBasicAction,
  parseEventChoice,
  parsePresidentialDecision,
} from './multiplayer/schema.js';
import { isRecord } from '../runValidation.js';
import { parsePoliticsMove } from './politics/moves.js';
import { MAX_PARTY_NAME } from './rules.js';
import { endConquestTurn } from './turn.js';
import type {
  CapitalMove,
  ConquestAction,
  ConquestState,
  LawDecision,
  PresidentialDecision,
  ProtestMethod,
} from './types.js';

/** Everything a player can do in a solo game, in the order it happened. */
export type ConquestMove = ConquestAction | { type: 'end_turn' };

const { turnLimit, electionEvery, actionPoints } = CONQUEST_DEFAULTS;
/** A turn holds its actions, two card answers and its end; before each election there is also a vote. */
export const MAX_CONQUEST_MOVES = turnLimit * (actionPoints + 3) + Math.floor(turnLimit / electionEvery);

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

const isOptionalTrue = (value: unknown): value is true | undefined => value === undefined || value === true;

function parseBought(value: unknown): SwingLegislatorId[] | null {
  if (!Array.isArray(value) || !value.length || value.length > SWING_CANDIDATE_COUNT) return null;
  const bought = value.flatMap((id) => memberOf(SWING_LEGISLATOR_IDS, id) ?? []);
  return bought.length === value.length ? bought : null;
}

function parseLawDecision(value: Record<string, unknown>): LawDecision | null {
  const { concession, bought, consulta, veto } = value;
  const congress = memberOf(LAW_ROUTES, value.congress);
  const agreed = memberOf(LAW_CONCESSIONS, concession);
  const deals = parseBought(bought);
  if (!congress || !isOptionalTrue(consulta) || !isOptionalTrue(veto)) return null;
  if ((concession !== undefined && !agreed) || (bought !== undefined && !deals)) return null;
  return {
    congress,
    ...(agreed && { concession: agreed }),
    ...(deals && { bought: deals }),
    ...(consulta && { consulta }),
    ...(veto && { veto }),
  };
}

/** An answer to the president's card; only solo games decree a bill, negotiate it or veto one. */
function parseSoloDecision(value: unknown): PresidentialDecision | null {
  const isLaw = isRecord(value) && 'congress' in value && !('choice' in value);
  return isLaw ? parseLawDecision(value) : parsePresidentialDecision(value);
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
    case 'signature':
    case 'public_duty':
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

/** Adds the type of troops an order may name. */
function withUnit(move: ConquestMove | null, unit: unknown): ConquestMove | null {
  if (unit === undefined || !move) return move;
  if (move.type !== 'train_troops' && move.type !== 'move_troops' && move.type !== 'handle_protest')
    return move;
  const known = memberOf(UNIT_TYPES, unit);
  return known && { ...move, unit: known };
}

/** Rebuilds an untrusted solo move from known fields only, or null when it is not one. */
export function parseConquestMove(value: unknown): ConquestMove | null {
  if (!isRecord(value)) return null;
  const { type } = value;
  switch (type) {
    case 'end_turn':
    case 'work':
    case 'march':
    case 'volunteer':
    case 'organize_cell':
    case 'disband_cells':
    case 'pass_event':
      return { type };
    case 'resolve_event': {
      const choice = parseEventChoice(value.choice);
      return choice === null ? null : { type, choice };
    }
    case 'presidential_decision': {
      const decision = parseSoloDecision(value.decision);
      return decision && { type, decision };
    }
    default:
      return withUnit(
        parsePoliticsMove(value) ??
          parseCareerMove(value) ??
          parseNationalMove(value) ??
          parseBasicAction(value),
        value.unit,
      );
  }
}

/** Applies a move; one that is not allowed right now returns the same state object. */
export function applyConquestMove(state: ConquestState, move: ConquestMove): ConquestState {
  return move.type === 'end_turn' ? endConquestTurn(state) : applyConquestAction(state, move);
}
