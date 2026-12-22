import { queryOptions, useQuery } from '@tanstack/react-query';
import { PERSISTED_GC_TIME } from '../app/queryClient.js';
import { apiGet } from '../lib/api.js';

/** One account's record in online Conquest; the server sends no id, only the public name. */
export interface OnlineLeaderboardEntry {
  username: string;
  wins: number;
  matches: number;
  best_score: number;
}

export const onlineLeaderboardQuery = queryOptions({
  queryKey: ['leaderboard', 'online'],
  queryFn: () => apiGet<OnlineLeaderboardEntry[]>('conquest/online-leaderboard', { cache: 'no-cache' }),
  /** Matches are ranked by the server, so nothing here knows when to invalidate: ask on every visit. */
  staleTime: 0,
  gcTime: PERSISTED_GC_TIME,
});

export const useOnlineLeaderboard = () => useQuery(onlineLeaderboardQuery);
