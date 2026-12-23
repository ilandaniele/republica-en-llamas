import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiGet, isOfflineMode } from '../lib/api.js';

async function fetchProfileUsername(): Promise<string | null> {
  return (await apiGet<{ username: string | null }>('profile')).username;
}

export function profileUsernameQuery(userId: string | undefined) {
  return queryOptions({
    queryKey: ['profile-username', userId],
    queryFn: fetchProfileUsername,
    enabled: !!userId && !isOfflineMode,
  });
}

export function useProfileUsername(userId: string | undefined) {
  return useQuery(profileUsernameQuery(userId));
}
