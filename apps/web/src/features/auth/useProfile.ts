import { queryOptions, useQuery } from '@tanstack/react-query';
import { isOfflineMode } from '../../lib/api.js';
import { fetchRunHistory } from '../../lib/runHistory.js';
import type { RunSummary } from '../../lib/runHistory.js';

export type RecentRun = Pick<
  RunSummary,
  'id' | 'score' | 'turns_survived' | 'is_win' | 'difficulty' | 'created_at'
>;

const RECENT_RUNS_LIMIT = 10;

async function fetchRecentRuns(): Promise<{ runs: RecentRun[]; total: number }> {
  const { runs, total } = await fetchRunHistory();
  return { runs: runs.slice(0, RECENT_RUNS_LIMIT), total };
}

export function recentRunsQuery(userId: string | undefined) {
  return queryOptions({
    queryKey: ['recent-runs', userId],
    queryFn: fetchRecentRuns,
    enabled: !!userId && !isOfflineMode,
  });
}

export function useRecentRuns(userId: string | undefined) {
  return useQuery(recentRunsQuery(userId));
}
