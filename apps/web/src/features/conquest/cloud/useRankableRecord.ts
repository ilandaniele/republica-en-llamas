import type { ConquestRecord } from '@republica/game-engine';
import { useAuth } from '../../../hooks/useAuth.js';
import { useConquestStore } from '../conquestStore.js';

/** The record of a game the signed-in player can send to the ranking. */
export function useRankableRecord(): ConquestRecord | null {
  const { user } = useAuth();
  const record = useConquestStore((s) => s.record);
  return user && record?.ticketId ? record : null;
}
