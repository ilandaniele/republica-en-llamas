import { shiftCareer } from '../../paths.js';
import { holdsPresidency } from '../../presidency.js';
import type { ConquestState } from '../../types.js';
import { isPresidentId } from '../../../presidents.js';
import { logWorld, updateWorld } from '../state.js';
import { CAMPAIGNS, CAMPAIGN_OF, CHAPTERS } from './chapters.js';
import { MEASURES } from './measures.js';
import type { CampaignGoal, CampaignId, CampaignProgress, ChapterId, GoalId } from './types.js';

/** What the player's people put together when a goal is met. */
export const GOAL_REWARD = { funds: 4 } as const;
export const CHAPTER_REWARD = { funds: 15, renown: 5 } as const;
export const CHAPTER_POINTS = 10;

/** The campaign that suits whoever the player chose to be; an era's own president has no character. */
export function campaignOf(state: ConquestState): CampaignId {
  const { character, household } = state;
  if (household) return 'household';
  const isPresident = character === undefined ? holdsPresidency(state) : isPresidentId(character);
  return isPresident ? 'government' : (CAMPAIGN_OF[character ?? ''] ?? 'people');
}

/** Missing in games from before there were campaigns, and until the first goal is met. */
export const campaignProgress = (state: ConquestState): CampaignProgress =>
  state.world?.campaign ?? { id: campaignOf(state), chapter: 0, met: [] };

/** The chapters of the player's campaign, in order. */
export const campaignChapters = (state: ConquestState): readonly ChapterId[] =>
  CAMPAIGNS[campaignProgress(state).id];

/** The chapter under way, or null once the campaign is over. */
export const currentChapter = (state: ConquestState): ChapterId | null =>
  campaignChapters(state)[campaignProgress(state).chapter] ?? null;

/** What the chapter under way asks for and how close the player is. */
export function campaignGoals(state: ConquestState): CampaignGoal[] {
  const chapter = currentChapter(state);
  if (!chapter) return [];
  const { met } = campaignProgress(state);
  return Object.entries(CHAPTERS[chapter].goals).map(([key, target]) => {
    const id = key as GoalId;
    const value = Math.floor(Math.min(target, Math.max(0, MEASURES[id](state))));
    const isMet = met.includes(id) || value >= target;
    return { id, target, value: isMet ? target : value, isMet };
  });
}

function closeChapter(state: ConquestState, chapter: ChapterId): ConquestState {
  const { id, chapter: closed } = campaignProgress(state);
  const rewarded = {
    ...state,
    score: state.score + CHAPTER_POINTS,
    player: shiftCareer(state.player, CHAPTER_REWARD),
  };
  return logWorld(updateWorld(rewarded, { campaign: { id, chapter: closed + 1, met: [] } }), 'chapter_done', {
    chapter,
  });
}

/** Marks the goals the last move met, and closes the chapter when none is left. */
export function followCampaign(state: ConquestState): ConquestState {
  const chapter = state.world && !state.isOver ? currentChapter(state) : null;
  if (!chapter) return state;
  const progress = campaignProgress(state);
  const goals = campaignGoals(state);
  const met = goals.filter(({ isMet }) => isMet).map(({ id }) => id);
  const fresh = met.length - progress.met.length;
  if (!fresh) return state;
  const helped = {
    ...state,
    player: shiftCareer(state.player, { funds: GOAL_REWARD.funds * fresh }),
  };
  const marked = updateWorld(helped, { campaign: { ...progress, met } });
  return met.length === goals.length ? closeChapter(marked, chapter) : marked;
}
