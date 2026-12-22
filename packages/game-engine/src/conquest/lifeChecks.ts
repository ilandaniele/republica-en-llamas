import { isRecord } from '../runValidation.js';
import { CONQUEST_TRADES } from './constants.js';
import { MAX_CHAPTERS, isRank } from './life.js';
import { isProvinceId } from './multiplayer/schema.js';
import { isCount, isOneOf } from './saveChecks.js';
import { MAX_CLASSROOMS_PER_PROVINCE } from './signatures.js';
import type { LifeLogEntry, StrikeStep } from './types.js';

type Json = Record<string, unknown>;

const STRIKE_STEPS: readonly StrikeStep[] = ['called', 'lifted', 'broken'];

/** Chapters follow one another, and only the last one can still be open: the player's current trade. */
function areChapters(chapters: unknown, path: unknown): boolean {
  if (!Array.isArray(chapters) || chapters.length > MAX_CHAPTERS) return false;
  const last = chapters.length - 1;
  const isChapter = (chapter: unknown, index: number) => {
    if (!isRecord(chapter) || !isOneOf(CONQUEST_TRADES, chapter.trade)) return false;
    const { trade, from, to, rank } = chapter;
    if (!isCount(from) || !isRank(rank)) return false;
    if (index === last) return to === null && trade === path;
    return isCount(to) && (to as number) >= (from as number);
  };
  return chapters.every(isChapter) && (chapters.length > 0 || path === 'none');
}

function areClassrooms(value: unknown): boolean {
  return (
    isRecord(value) &&
    Object.entries(value).every(
      ([id, count]) => isProvinceId(id) && isCount(count) && (count as number) <= MAX_CLASSROOMS_PER_PROVINCE,
    )
  );
}

const isStrike = (value: unknown) =>
  value === null || (isRecord(value) && isProvinceId(value.province) && isCount(value.since));

/** Whether the life story of an untrusted save, defaults already filled in, is one the game can hold. */
export function isLife(value: unknown, path: unknown): boolean {
  return (
    isRecord(value) &&
    areChapters(value.chapters, path) &&
    isCount(value.changeReadyAt) &&
    isCount(value.signatureReadyAt) &&
    areClassrooms(value.classrooms) &&
    isStrike(value.strike) &&
    typeof value.convicted === 'boolean'
  );
}

const LIFE_ENTRIES: Record<LifeLogEntry['kind'], (entry: Json) => boolean> = {
  trade: ({ trade }) => isOneOf(CONQUEST_TRADES, trade),
  strike: ({ province, step }) => isProvinceId(province) && isOneOf(STRIKE_STEPS, step),
  expose: ({ province }) => isProvinceId(province),
  stream: ({ viral }) => typeof viral === 'boolean',
};

/** True for any other kind of log entry. */
export function isLifeEntry(entry: Json): boolean {
  const { kind } = entry;
  return !Object.hasOwn(LIFE_ENTRIES, kind as string) || LIFE_ENTRIES[kind as LifeLogEntry['kind']](entry);
}
