import { queryOptions, useQuery } from '@tanstack/react-query';
import { parseTodaysWorld } from '@republica/game-engine';
import { apiGet, isOfflineMode } from '../../../lib/api.js';

const HOUR_MS = 3_600_000;

const todaysNewsQuery = queryOptions({
  queryKey: ['conquest-news'],
  queryFn: async () => parseTodaysWorld(await apiGet<unknown>('conquest/news')),
  staleTime: HOUR_MS,
});

/** The real news for a game without a ticket, if they arrived: starting never waits for them. */
export function useTodaysNews(isGuest: boolean) {
  return useQuery({ ...todaysNewsQuery, enabled: isGuest && !isOfflineMode }).data ?? null;
}
