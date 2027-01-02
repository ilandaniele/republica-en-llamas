import { isPresidentId } from '../../presidents.js';
import { isRecord } from '../../runValidation.js';
import type { ScenarioId } from '../../types.js';
import { characterOf, isCharacterId } from '../characters.js';
import type { CharacterGroup } from '../characters.js';
import { isProvinceId } from '../multiplayer/schema.js';
import { replayMoves } from '../replay.js';
import type { ConquestReplay } from '../replay.js';
import { isScenarioId } from '../scenarios.js';
import { createConquestGame } from '../setup.js';
import type { ConquestOptions } from '../types.js';
import { applyStoryMove, packStoryMove, parseStoryMove, unpackStoryMove } from './moves.js';
import type { PackedMove, StoryMove } from './moves.js';
import { isSituationId } from './beginnings.js';
import type { SituationId } from './beginningsData.js';
import type { TodaysWorld } from './types.js';

/**
 * Version of the endless game's rules. Raise it with any change that makes the same moves end differently:
 * numbers, cards, dice, the map or the order of the packed moves. storyRecord.test.ts fails until it is raised.
 */
export const STORY_RULES = 12;

/** The log of a game shares a 64 KB cloud save with its state, which takes up to 35. */
export const MAX_STORY_LOG = 28_000;

/** Who the player was, where and when; an era's own president has no character of today's. */
export interface StorySetup {
  home: string;
  warMode: boolean;
  character: string | null;
  scenarioId: ScenarioId | null;
  /** What today's country was going through, if anything out of the ordinary. */
  situation: SituationId | null;
}

/** What it takes to play an endless game again, move by move. */
export interface StoryRecord {
  story: true;
  ticketId: string;
  rules: number;
  setup: StorySetup;
  moves: PackedMove[];
  /** The log ran out of room: the game goes on, and ranks with what it had by then. */
  full?: true;
}

const MAX_TICKET_ID = 64;

/** The empty record of a game about to start; only a server-issued ticket can rank. */
export function newStoryRecord(options: ConquestOptions, ticketId: string): StoryRecord {
  const { home, warMode = false, character = null, scenarioId = null, situation = null } = options;
  return {
    story: true,
    ticketId,
    rules: STORY_RULES,
    setup: { home, warMode, character, scenarioId, situation },
    moves: [],
  };
}

type Moment = Pick<StorySetup, 'scenarioId' | 'situation'>;

/** When a game can begin: an era, or today with or without something going on. */
const isMoment = (scenarioId: unknown, situation: unknown): boolean =>
  scenarioId === null
    ? situation === null || isSituationId(situation)
    : isScenarioId(scenarioId) && situation === null;

/** Presidents of today have no era, and an era without a character is its president's. */
export function parseStorySetup(value: unknown): StorySetup | null {
  if (!isRecord(value)) return null;
  const { home, warMode, character, scenarioId, situation = null } = value;
  if (!isProvinceId(home) || typeof warMode !== 'boolean') return null;
  if (character !== null && !isCharacterId(character)) return null;
  if (!isMoment(scenarioId, situation)) return null;
  const isEraPresident = character === null;
  const isPresidentToday = !isEraPresident && isPresidentId(character);
  if (isEraPresident ? scenarioId === null : isPresidentToday && scenarioId !== null) return null;
  return { home, warMode, character, ...({ scenarioId, situation } as Moment) };
}

/** The table of the ranking a game belongs to: each kind of start scores at its own pace. */
export const storyGroup = ({ character }: StorySetup): CharacterGroup =>
  characterOf(character ?? undefined)?.group ?? 'president';

const logLength = (moves: readonly PackedMove[]): number => JSON.stringify(moves).length;

export function unpackStoryLog(value: unknown): StoryMove[] | null {
  if (!Array.isArray(value) || logLength(value) > MAX_STORY_LOG) return null;
  const moves: StoryMove[] = [];
  for (const packed of value) {
    const move = unpackStoryMove(packed);
    if (!move) return null;
    moves.push(move);
  }
  return moves;
}

/** Reads a record played under the current rules; any other cannot be replayed. */
export function parseStoryRecord(value: unknown): StoryRecord | null {
  if (!isRecord(value) || value.story !== true || value.rules !== STORY_RULES) return null;
  const { ticketId, full } = value;
  if (typeof ticketId !== 'string' || ticketId.length > MAX_TICKET_ID) return null;
  if (full !== undefined && full !== true) return null;
  const setup = parseStorySetup(value.setup);
  const moves = unpackStoryLog(value.moves);
  if (!setup || !moves) return null;
  const record = {
    story: true,
    ticketId,
    rules: STORY_RULES,
    setup,
    moves: moves.map(packStoryMove),
  } as const;
  return full ? { ...record, full } : record;
}

/** Adds a move, or closes the log when it does not fit; a move that cannot be recorded ends the record. */
export function recordStoryMove(record: StoryRecord, move: StoryMove): StoryRecord | null {
  const known = parseStoryMove(move);
  if (!known) return null;
  if (record.full) return record;
  const moves = [...record.moves, packStoryMove(known)];
  return logLength(moves) > MAX_STORY_LOG ? { ...record, full: true } : { ...record, moves };
}

/** Plays a recorded game again from its seed and the real news it began with. */
export function replayStory(
  seed: number,
  setup: StorySetup,
  moves: readonly StoryMove[],
  today?: TodaysWorld,
): ConquestReplay {
  const { home, warMode, character, scenarioId, situation } = setup;
  const start = createConquestGame(seed, {
    playerName: '',
    home,
    warMode,
    world: true,
    openingCard: true,
    ...(character ? { character } : { startAs: 'president' }),
    ...(scenarioId && { scenarioId }),
    ...(situation && { situation }),
    ...(today && { today }),
  });
  return replayMoves(start, moves, applyStoryMove);
}
