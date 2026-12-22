import { useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth.js';
import { connectCloudSave, useCloudSyncStore } from './cloudSync.js';

/** Syncs the game with the signed-in account; returns the two games when the player has to choose. */
export function useCloudSave() {
  const { user } = useAuth();
  const userId = user?.id;
  useEffect(() => (userId ? connectCloudSave(userId) : undefined), [userId]);
  return useCloudSyncStore((s) => s.conflict);
}
