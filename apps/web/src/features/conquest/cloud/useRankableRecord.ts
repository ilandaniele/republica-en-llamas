import { useAuth } from '../../../hooks/useAuth.js';
import { useConquestStore } from '../conquestStore.js';
import type { RankableRecord } from './cloudApi.js';

/** The record of a game the signed-in player can send to the ranking. */
export function useRankableRecord(): RankableRecord | null {
  const { user } = useAuth();
  const record = useConquestStore((s) => s.record);
  return user && record?.ticketId ? record : null;
}
