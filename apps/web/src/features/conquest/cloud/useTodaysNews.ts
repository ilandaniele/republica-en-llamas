import { queryOptions, useQuery } from '@tanstack/react-query';
import { parseTodaysWorld } from '@republica/game-engine';
import { apiGet, isOfflineMode } from '../../../lib/api.js';

const HOUR_MS = 3_600_000;

const todaysNewsQuery = queryOptions({
  queryKey: ['conquest-news'],
  queryFn: async () => parseTodaysWorld(await apiGet<unknown>('conquest/news')),
  staleTime: HOUR_MS,
});

/** The real news a game can begin with, or null while there are none. */
export function useTodaysNews() {
  return useQuery({ ...todaysNewsQuery, enabled: !isOfflineMode }).data ?? null;
}
