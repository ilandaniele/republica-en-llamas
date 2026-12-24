import { queryOptions, useQuery } from '@tanstack/react-query';
import type { CharacterGroup, ConquestOffice, ConquestStart, ScenarioId } from '@republica/game-engine';
import { PERSISTED_GC_TIME } from '../app/queryClient.js';
import { apiGet } from '../lib/api.js';

export interface ConquestLeaderboardEntry {
  id: string;
  user_id: string;
  username: string;
  score: number;
  turns: number;
  status: string;
  best_office: ConquestOffice;
  scenario_id: ScenarioId | null;
  war_mode: boolean;
  created_at: string;
}

/** The tables of the endless game, one per kind of character. */
export const STORY_GROUPS: readonly CharacterGroup[] = ['civilian', 'figure', 'president'];

export interface StoryLeaderboardEntry extends ConquestLeaderboardEntry {
  /** Who they were; missing for the president of a historical era. */
  character: string | null;
}

export function conquestLeaderboardQuery(start: ConquestStart) {
  return queryOptions({
    queryKey: ['leaderboard', 'conquest', start],
    queryFn: () =>
      apiGet<ConquestLeaderboardEntry[]>(`conquest/leaderboard?start=${start}`, { cache: 'no-cache' }),
    staleTime: 60_000,
    gcTime: PERSISTED_GC_TIME,
  });
}

export function storyLeaderboardQuery(group: CharacterGroup) {
  return queryOptions({
    queryKey: ['leaderboard', 'conquest', 'story', group],
    queryFn: () => apiGet<StoryLeaderboardEntry[]>(`conquest/stories?group=${group}`, { cache: 'no-cache' }),
    staleTime: 60_000,
    gcTime: PERSISTED_GC_TIME,
  });
}

export function useStoryLeaderboard(group: CharacterGroup) {
  return useQuery(storyLeaderboardQuery(group));
}

export function useConquestLeaderboard(start: ConquestStart) {
  return useQuery(conquestLeaderboardQuery(start));
}
