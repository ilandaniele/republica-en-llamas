import { campaignChapters, campaignGoals, campaignProgress, currentChapter } from '@republica/game-engine';
import type { CampaignGoal, ChapterId, ConquestState } from '@republica/game-engine';

/** What a move did for the player's campaign. */
export interface Feat {
  goals: readonly CampaignGoal[];
  /** The chapter those goals closed. */
  closed: ChapterId | null;
}

/** The goals a move met, or null when it met none. */
export function featBetween(before: ConquestState, after: ConquestState): Feat | null {
  if (!before.world || !after.world || before.world.campaign === after.world.campaign) return null;
  const old = campaignProgress(before);
  const isClosed = campaignProgress(after).chapter > old.chapter;
  if (isClosed) return { goals: [], closed: currentChapter(before) };
  const { met } = campaignProgress(after);
  const goals = campaignGoals(after).filter(({ id }) => met.includes(id) && !old.met.includes(id));
  return goals.length ? { goals, closed: null } : null;
}

export const hasFinishedCampaign = (game: ConquestState): boolean =>
  campaignProgress(game).chapter >= campaignChapters(game).length;
