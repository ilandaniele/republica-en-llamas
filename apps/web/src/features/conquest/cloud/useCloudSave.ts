import { useCloudConnection } from '../../../hooks/useCloudConnection.js';
import { connectCloudSave, useCloudSyncStore } from './cloudSync.js';

/** Syncs the game with the signed-in account; returns the two games when the player has to choose. */
export function useCloudSave() {
  useCloudConnection(connectCloudSave);
  return useCloudSyncStore((s) => s.conflict);
}
