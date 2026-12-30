import { queryOptions, useQuery } from '@tanstack/react-query';
import type { SavedGame } from '@republica/game-engine';
import { apiGet, isOfflineMode } from '../lib/api.js';
import { useAuth } from './useAuth.js';

/** A game the account keeps, as the lists show it. */
export interface AccountGame extends SavedGame {
  revision: string;
  updatedAt: string;
}

export const SAVED_GAMES_LISTS = ['conquest-saves'] as const;

const savedGamesQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: [...SAVED_GAMES_LISTS, userId],
    queryFn: async () => {
      const { saves } = await apiGet<{ saves: AccountGame[] }>('conquest/saves', { cache: 'no-store' });
      return saves;
    },
    staleTime: 0,
    enabled: userId !== undefined && !isOfflineMode,
  });

/** The games of the signed-in account, the one played last first; guests keep theirs in the browser. */
export function useSavedGames() {
  const { user } = useAuth();
  return useQuery(savedGamesQuery(user?.id));
}
