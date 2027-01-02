import { create } from 'zustand';
import { ApiError } from '../api.js';
import { decideSync } from './decideSync.js';
import type { SaveComparison } from './decideSync.js';
import type { CloudSave, SaveApi } from './saveApi.js';
import type { SyncMark, SyncMarkStorage } from './syncMark.js';

export interface SaveConflict<T> {
  local: T;
  cloud: CloudSave<T>;
}

export interface CloudSyncState<T> {
  /** `off` covers guests and games the account does not hold yet. */
  status: 'off' | 'syncing' | 'synced' | 'failed' | 'full';
  conflict: SaveConflict<T> | null;
}

export interface LocalGame<T> {
  /** The game in progress in this browser. */
  read: () => T | null;
  /** Tells one game from another, where the account keeps several. */
  idOf?: (save: T) => number;
  load: (save: T) => void;
  /** Takes what travels with a save without being part of the game, when both sides hold the same one. */
  adopt?: (save: T) => void;
  /** Reports every change, and whether it is one worth saving right away. */
  subscribe: (onChange: (isCheckpoint: boolean) => void) => void;
  /** False while the player still needs what a download would replace. */
  canLoad?: () => boolean;
  /** Drops a game of another account, or one that was ended on another device. */
  discard?: () => void;
}

interface CloudSyncOptions<T> {
  api: SaveApi<T>;
  mark: SyncMarkStorage;
  local: LocalGame<T>;
  comparison: SaveComparison<T>;
}

/** Kept in memory so that another tab of the same browser counts as another device. */
interface Session {
  userId: string;
  mark: SyncMark;
  changes: number;
  hasMetCloud: boolean;
  gameId: number | null;
}

/** How long the game waits for the server before going on without it. */
const PATIENCE_MS = 5000;

const hasStatus = (error: unknown, status: number) => error instanceof ApiError && error.status === status;
const isConflictError = (error: unknown) => hasStatus(error, 409);
const isFullError = (error: unknown) => hasStatus(error, 422);

/** Keeps one game of this browser and its copy in the account up to date with each other. */
export function createCloudSync<T>({ api, mark, local, comparison }: CloudSyncOptions<T>) {
  const useStore = create<CloudSyncState<T>>(() => ({ status: 'off', conflict: null }));
  let session: Session | null = null;
  let queue: Promise<void> = Promise.resolve();
  let isReplacing = false;

  function currentId(): number | null {
    const save = local.read();
    return save && local.idOf ? local.idOf(save) : null;
  }

  function remember(current: Session, next: SyncMark): void {
    current.mark = next;
    mark.write(current.userId, next);
  }

  function replaceLocal(replace: () => void): void {
    isReplacing = true;
    try {
      replace();
      if (session) session.gameId = currentId();
    } finally {
      isReplacing = false;
    }
  }

  function download(current: Session, { save, revision }: CloudSave<T>): void {
    replaceLocal(() => local.load(save));
    remember(current, { revision, dirty: false });
  }

  function settle(current: Session, { save, revision }: CloudSave<T>): void {
    if (!current.mark.dirty && local.adopt) replaceLocal(() => local.adopt!(save));
    remember(current, { revision, dirty: false });
  }

  /** Makes the cloud match this browser, provided it still is at the given revision. */
  async function upload(current: Session, baseRevision: string | null): Promise<void> {
    const save = local.read();
    const id = currentId();
    const { changes } = current;
    let revision: string | null = null;
    if (save) ({ revision } = await api.put(save, baseRevision));
    else if (baseRevision) await api.remove(baseRevision);
    if (current !== session) return;
    const wasAbandoned = id !== null && local.read() === null;
    if (currentId() === id || wasAbandoned)
      remember(current, { revision, dirty: wasAbandoned || current.changes !== changes });
  }

  function dropIfEndedElsewhere({ revision, dirty }: SyncMark): void {
    if (revision && !dirty && local.discard) replaceLocal(local.discard);
  }

  /** Answers whether both sides are settled; a download can be left for later. */
  async function reconcile(current: Session): Promise<boolean> {
    const id = currentId();
    const cloud = await api.fetch(local.read(), current.mark);
    if (current !== session || (id !== null && currentId() !== id)) return false;
    if (!cloud) dropIfEndedElsewhere(current.mark);
    const save = local.read();
    switch (decideSync(save, cloud, current.mark, comparison)) {
      case 'none':
        remember(current, { revision: null, dirty: false });
        break;
      case 'in_sync':
        settle(current, cloud!);
        break;
      case 'push':
      case 'delete':
        await upload(current, cloud?.revision ?? null);
        break;
      case 'pull':
        if (local.canLoad && !local.canLoad()) return false;
        download(current, cloud!);
        break;
      case 'ask':
        useStore.setState({ conflict: { local: save!, cloud: cloud! } });
    }
    return true;
  }

  async function sync(current: Session): Promise<void> {
    if (current.hasMetCloud) {
      try {
        return await upload(current, current.mark.revision);
      } catch (error) {
        if (!isConflictError(error)) throw error;
        current.hasMetCloud = false;
      }
    }
    current.hasMetCloud = await reconcile(current);
  }

  /** Runs one sync at a time. While the player has two games to choose from, nothing is written. */
  function requestSync(): void {
    const current = session;
    if (!current) return;
    queue = queue.then(async () => {
      if (current !== session || useStore.getState().conflict) return;
      if (current.hasMetCloud && !current.mark.dirty) return;
      useStore.setState({ status: 'syncing' });
      const status = await sync(current).then(
        () => (current.mark.revision ? ('synced' as const) : ('off' as const)),
        (error: unknown) => (isFullError(error) ? ('full' as const) : ('failed' as const)),
      );
      if (current === session) useStore.setState({ status });
    });
  }

  /** Resolves once the syncs asked for so far are over, or take too long. */
  async function settled(): Promise<void> {
    await Promise.race([queue, new Promise((resolve) => setTimeout(resolve, PATIENCE_MS))]);
  }

  function disconnect(): void {
    session = null;
    useStore.setState({ status: 'off', conflict: null });
  }

  /** Starts syncing with an account; the returned function stops it and leaves both copies as they are. */
  function connect(userId: string): () => void {
    if (session?.userId !== userId) {
      disconnect();
      const owner = mark.owner();
      if (local.discard && owner && owner !== userId) {
        replaceLocal(local.discard);
        mark.forget();
      }
      session = {
        userId,
        mark: mark.read(userId),
        changes: 0,
        hasMetCloud: false,
        gameId: currentId(),
      };
      requestSync();
    }
    const opened = session;
    return () => {
      if (session === opened) disconnect();
    };
  }

  function resolveConflict(keep: 'local' | 'cloud'): void {
    const { conflict } = useStore.getState();
    if (!conflict || !session) return;
    useStore.setState({ conflict: null });
    if (keep === 'cloud') {
      download(session, conflict.cloud);
      useStore.setState({ status: 'synced' });
      return;
    }
    remember(session, { revision: conflict.cloud.revision, dirty: true });
    requestSync();
  }

  /** Another game is not the next version of the last one: it has its own copy in the account. */
  function followGame(current: Session): void {
    const id = currentId();
    if (id === null || id === current.gameId) return;
    if (current.gameId !== null) {
      current.mark = { revision: null, dirty: true };
      current.hasMetCloud = false;
    }
    current.gameId = id;
  }

  /** Saves what is left. Answers whether the account holds it all, so that this browser can let it go. */
  async function keep(): Promise<boolean> {
    requestSync();
    await settled();
    if (local.read() === null) return true;
    return session !== null && !session.mark.dirty && !useStore.getState().conflict;
  }

  /** Another tab of this browser went on with the game: this one takes what it left, mark included. */
  function followTab(replace: () => void): void {
    replaceLocal(replace);
    if (!session) return;
    if (mark.owner() === session.userId) session.mark = mark.read(session.userId);
    else disconnect();
  }

  /** Goes on with another game of the account. */
  function switchTo(save: CloudSave<T>): void {
    if (!session) return;
    download(session, save);
    session.hasMetCloud = true;
    useStore.setState({ status: 'synced' });
  }

  local.subscribe((isCheckpoint) => {
    if (isReplacing || !session) return;
    session.changes += 1;
    followGame(session);
    remember(session, { ...session.mark, dirty: true });
    if (isCheckpoint) requestSync();
  });
  window.addEventListener('online', requestSync);

  return {
    useStore,
    connect,
    resolveConflict,
    isConnected: () => session !== null,
    settled,
    keep,
    switchTo,
    followTab,
    /** Saves what is left, whether or not it works. */
    flush: () => {
      requestSync();
      return settled();
    },
    disconnect,
  };
}
