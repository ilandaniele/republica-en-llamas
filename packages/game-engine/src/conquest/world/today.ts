import { isRecord } from '../../runValidation.js';
import type { ConquestState } from '../types.js';
import { FLASHPOINTS, FLASHPOINT_KINDS, isFreeTopic, openTopic } from './flashpoints.js';
import { isNation, nationOf } from './nations.js';
import { updateWorld } from './state.js';
import type { FlashpointKind, RealTopic, TodaysWorld } from './types.js';

/** Topics already going on when the game begins; the rest wait for their turn to break out. */
const OPEN_AT_START = 2;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Whether the game can tell this topic: a trouble it knows, in a country where it makes sense. */
export function isRealTopic(value: unknown): value is RealTopic {
  if (!isRecord(value) || !FLASHPOINT_KINDS.includes(value.kind as FlashpointKind)) return false;
  const { nation, rival } = value;
  const { starts, against } = FLASHPOINTS[value.kind as FlashpointKind];
  if (!isNation(nation) || !starts(nationOf(nation))) return false;
  return against ? isNation(rival) && rival !== nation : rival === undefined;
}

/** Reads what the real news talked about on a day; a list with anything unknown in it is no good. */
export function parseTodaysWorld(value: unknown): TodaysWorld | null {
  if (!isRecord(value) || typeof value.day !== 'string' || !DAY.test(value.day)) return null;
  const { day, topics } = value;
  if (!Array.isArray(topics) || !topics.every(isRealTopic)) return null;
  if (new Set(topics.map(({ kind }) => kind)).size !== topics.length) return null;
  return {
    day,
    topics: topics.map(({ kind, nation, rival }) => ({ kind, nation, ...(rival && { rival }) })),
  };
}

/** The world begins as the real one was that day. An old era has its own news. */
export function withToday(state: ConquestState, today: TodaysWorld | undefined): ConquestState {
  if (!today || state.scenarioId) return state;
  const start = updateWorld(state, { today });
  return today.topics
    .slice(0, OPEN_AT_START)
    .reduce((next, topic) => (isFreeTopic(next, topic) ? openTopic(next, topic) : next), start);
}
