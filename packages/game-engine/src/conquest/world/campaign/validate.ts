import { isRecord } from '../../../runValidation.js';
import { isCount } from '../../saveChecks.js';
import { CAMPAIGNS, CHAPTERS } from './chapters.js';
import type { CampaignId, ChapterId } from './types.js';

const isKeyOf = (table: object, value: unknown): boolean =>
  typeof value === 'string' && Object.hasOwn(table, value);

export const isChapter = (value: unknown): value is ChapterId => isKeyOf(CHAPTERS, value);

/** Every goal met belongs to the chapter under way, and at least one is still open. */
export function isCampaign(value: unknown): boolean {
  if (!isRecord(value) || !isKeyOf(CAMPAIGNS, value.id) || !isCount(value.chapter)) return false;
  const { met } = value;
  const chapters = CAMPAIGNS[value.id as CampaignId];
  const place = value.chapter as number;
  if (!Array.isArray(met) || place > chapters.length) return false;
  const goals = place < chapters.length ? Object.keys(CHAPTERS[chapters[place]!].goals) : [];
  const isPartial = met.length < Math.max(goals.length, 1);
  return isPartial && new Set(met).size === met.length && met.every((goal) => goals.includes(goal as string));
}
