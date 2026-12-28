import { campaignChapters, campaignGoals, campaignProgress, currentChapter } from '@republica/game-engine';
import type { CampaignGoal, ConquestState } from '@republica/game-engine';
import type { Translate } from '../labels.js';

/** What a goal asks for; an office has its own words. */
export const goalText = (t: Translate, { id, target }: Pick<CampaignGoal, 'id' | 'target'>): string =>
  t(`conquest.saga.goal.${id === 'office' ? `office_${target}` : id}`, { target });

export interface CampaignSummary {
  chapter: ReturnType<typeof currentChapter>;
  goals: CampaignGoal[];
  met: number;
  /** Place of the chapter under way, starting at one. */
  place: number;
  total: number;
}

export function campaignSummary(game: ConquestState): CampaignSummary {
  const goals = campaignGoals(game);
  return {
    chapter: currentChapter(game),
    goals,
    met: goals.filter(({ isMet }) => isMet).length,
    place: campaignProgress(game).chapter + 1,
    total: campaignChapters(game).length,
  };
}
