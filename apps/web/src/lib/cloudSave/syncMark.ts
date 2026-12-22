import { browserStorage } from '../browserStorage.js';

/** What this browser knows about the cloud save: the revision it last saw and whether it moved on since. */
export interface SyncMark {
  revision: string | null;
  dirty: boolean;
}

interface StoredMark extends SyncMark {
  userId: string;
}

export type SyncMarkStorage = ReturnType<typeof createSyncMark>;

export function createSyncMark(storageName: string) {
  function readStored(): StoredMark | null {
    try {
      const mark = JSON.parse(browserStorage.getItem(storageName) ?? 'null') as Partial<StoredMark> | null;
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

  function write(userId: string, { revision, dirty }: SyncMark): void {
    browserStorage.setItem(storageName, JSON.stringify({ userId, revision, dirty }));
  }

  return {
    write,
    /** A browser that never synced counts as changed; one synced by another account knows no revision. */
    read(userId: string): SyncMark {
      const stored = readStored();
      if (!stored) return { revision: null, dirty: true };
      return { revision: stored.userId === userId ? stored.revision : null, dirty: stored.dirty };
    },
    markLocalChange(): void {
      const stored = readStored();
      if (stored && !stored.dirty) write(stored.userId, { ...stored, dirty: true });
    },
    /** The account the local game was last synced with. */
    owner: (): string | null => readStored()?.userId ?? null,
    forget: (): void => browserStorage.removeItem(storageName),
  };
}
