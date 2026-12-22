import { queryOptions, useQuery } from '@tanstack/react-query';
import type { ConquestOffice, ConquestStart, ScenarioId } from '@republica/game-engine';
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

export function conquestLeaderboardQuery(start: ConquestStart) {
  return queryOptions({
    queryKey: ['leaderboard', 'conquest', start],
    queryFn: () =>
      apiGet<ConquestLeaderboardEntry[]>(`conquest/leaderboard?start=${start}`, { cache: 'no-cache' }),
    staleTime: 60_000,
    gcTime: PERSISTED_GC_TIME,
  });
}

export function useConquestLeaderboard(start: ConquestStart) {
  return useQuery(conquestLeaderboardQuery(start));
}
