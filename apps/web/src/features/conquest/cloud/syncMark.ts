import { browserStorage } from '../../../lib/browserStorage.js';

export const SYNC_MARK_KEY = 'conquest.cloud.v1';

/** What this browser knows about the cloud save: the revision it last saw and whether it moved on since. */
export interface SyncMark {
  revision: string | null;
  dirty: boolean;
}

interface StoredMark extends SyncMark {
  userId: string;
}

function readStored(): StoredMark | null {
  try {
    const mark = JSON.parse(browserStorage.getItem(SYNC_MARK_KEY) ?? 'null') as Partial<StoredMark> | null;
    if (typeof mark?.userId !== 'string' || typeof mark.dirty !== 'boolean') return null;
    return {
      userId: mark.userId,
      dirty: mark.dirty,
      revision: typeof mark.revision === 'string' ? mark.revision : null,
    };
  } catch {
    return null;
  }
}

/** A browser that never synced counts as changed; one synced by another account knows no revision. */
export function readSyncMark(userId: string): SyncMark {
  const stored = readStored();
  if (!stored) return { revision: null, dirty: true };
  return { revision: stored.userId === userId ? stored.revision : null, dirty: stored.dirty };
}

export function writeSyncMark(userId: string, { revision, dirty }: SyncMark): void {
  browserStorage.setItem(SYNC_MARK_KEY, JSON.stringify({ userId, revision, dirty }));
}

export function markLocalChange(): void {
  const stored = readStored();
  if (stored && !stored.dirty) writeSyncMark(stored.userId, { ...stored, dirty: true });
}
