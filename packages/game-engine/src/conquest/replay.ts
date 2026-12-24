import { isRecord } from '../runValidation.js';
import type { ScenarioId } from '../types.js';
import { OFFICE_LADDER } from './constants.js';
import { MAX_CONQUEST_MOVES, applyConquestMove, parseConquestMove } from './moves.js';
import type { ConquestMove } from './moves.js';
import { isProvinceId } from './multiplayer/schema.js';
import { isScenarioId } from './scenarios.js';
import { createConquestGame } from './setup.js';
import type { ConquestOffice, ConquestOptions, ConquestStart, ConquestState } from './types.js';

/** How a game was set up, without what never changes the result (the player's name). */
export interface ConquestSetupRecord {
  home: string;
  warMode: boolean;
  scenarioId: ScenarioId | null;
  startAs: ConquestStart;
  /** Missing in games from before a card opened the first turn. */
  openingCard?: true;
}

/**
 * Version of the solo rules. Raise it with any change that makes the same moves end differently: numbers,
 * cards, dice. Games recorded under another version can be played on, but never replayed or ranked.
 */
export const CONQUEST_RULES = 4;

/** What it takes to play a solo game again, move by move. Only a server-issued ticket can rank. */
export interface ConquestRecord {
  ticketId: string | null;
  rules: number;
  setup: ConquestSetupRecord;
  moves: ConquestMove[];
}

export interface ConquestReplay {
  game: ConquestState;
  bestOffice: ConquestOffice;
}

const MAX_TICKET_ID = 64;

export function conquestSetupRecord(options: ConquestOptions): ConquestSetupRecord {
  const { home, warMode = false, scenarioId = null, startAs, openingCard } = options;
  const asPresident = scenarioId !== null && startAs === 'president';
  return {
    home,
    warMode,
    scenarioId,
    startAs: asPresident || startAs === 'voter' ? startAs : 'civilian',
    ...(openingCard && { openingCard }),
  };
}

/** The empty record of a game about to start. */
export function newConquestRecord(options: ConquestOptions, ticketId: string | null = null): ConquestRecord {
  return { ticketId, rules: CONQUEST_RULES, setup: conquestSetupRecord(options), moves: [] };
}

const STARTS: readonly unknown[] = ['civilian', 'president', 'voter'];
const isStart = (value: unknown): value is ConquestStart => STARTS.includes(value);

export function parseConquestSetupRecord(value: unknown): ConquestSetupRecord | null {
  if (!isRecord(value)) return null;
  const { home, warMode, scenarioId, startAs, openingCard } = value;
  if (!isProvinceId(home) || typeof warMode !== 'boolean') return null;
  if (scenarioId !== null && !isScenarioId(scenarioId)) return null;
  if (!isStart(startAs)) return null;
  if (startAs === 'president' && scenarioId === null) return null;
  if (openingCard !== undefined && openingCard !== true) return null;
  return { home, warMode, scenarioId, startAs, ...(openingCard && { openingCard }) };
}

export function parseConquestMoves(value: unknown): ConquestMove[] | null {
  if (!Array.isArray(value) || value.length > MAX_CONQUEST_MOVES) return null;
  const moves: ConquestMove[] = [];
  for (const item of value) {
    const move = parseConquestMove(item);
    if (!move) return null;
    moves.push(move);
  }
  return moves;
}

/** Reads a record played under the current rules; any other cannot be replayed. */
export function parseConquestRecord(value: unknown): ConquestRecord | null {
  if (!isRecord(value) || value.rules !== CONQUEST_RULES) return null;
  const { ticketId } = value;
  if (ticketId !== null && (typeof ticketId !== 'string' || ticketId.length > MAX_TICKET_ID)) return null;
  const setup = parseConquestSetupRecord(value.setup);
  const moves = parseConquestMoves(value.moves);
  return setup && moves && { ticketId, rules: CONQUEST_RULES, setup, moves };
}

/** Adds a move in its canonical form; a move that cannot be recorded ends the record for good. */
export function recordConquestMove(record: ConquestRecord | null, move: ConquestMove): ConquestRecord | null {
  const recorded = record && parseConquestMove(move);
  return recorded && { ...record, moves: [...record.moves, recorded] };
}

const higherOffice = (a: ConquestOffice, b: ConquestOffice) =>
  OFFICE_LADDER.indexOf(b) > OFFICE_LADDER.indexOf(a) ? b : a;

/** Plays the moves in order; throws on any the rules would refuse. */
export function replayMoves<Move extends { type: string }>(
  start: ConquestState,
  moves: readonly Move[],
  apply: (state: ConquestState, move: Move) => ConquestState,
): ConquestReplay {
  let game = start;
  let bestOffice = game.player.office;
  moves.forEach((move, index) => {
    const next = apply(game, move);
    if (next === game) throw new Error(`Illegal conquest move ${index}: ${move.type}`);
    game = next;
    bestOffice = higherOffice(bestOffice, game.player.office);
  });
  return { game, bestOffice };
}

/** Plays a recorded game again from its seed. */
export function replayConquest(
  seed: number,
  setup: ConquestSetupRecord,
  moves: readonly ConquestMove[],
): ConquestReplay {
  const { home, warMode, scenarioId, startAs, openingCard = false } = setup;
  const start = createConquestGame(seed, {
    playerName: '',
    home,
    warMode,
    startAs,
    openingCard,
    ...(scenarioId && { scenarioId }),
  });
  return replayMoves(start, moves, applyConquestMove);
}
