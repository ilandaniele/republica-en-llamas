import { create } from 'zustand';
import type { ConquestSave } from '@republica/game-engine';
import { ApiError } from '../../../lib/api.js';
import { useConquestStore } from '../conquestStore.js';
import { cloudEmblem, useEmblemStore } from '../politics/emblem/emblemStore.js';
import { deleteCloudSave, fetchCloudSave, putCloudSave } from './cloudApi.js';
import type { CloudSave } from './cloudApi.js';
import { decideSync } from './conflict.js';
import { readSyncMark, writeSyncMark } from './syncMark.js';

export interface SaveConflict {
  local: ConquestSave;
  cloud: CloudSave;
}

interface CloudSyncStore {
  /** `off` covers guests and games the account does not hold yet. */
  status: 'off' | 'syncing' | 'synced' | 'failed';
  conflict: SaveConflict | null;
}

const DISCONNECTED: CloudSyncStore = { status: 'off', conflict: null };

export const useCloudSyncStore = create<CloudSyncStore>(() => DISCONNECTED);

function localSave(): ConquestSave | null {
  const { game, record } = useConquestStore.getState();
  return game && { game, record };
}

/** Makes the cloud match this browser, provided it still is at the given revision. */
async function upload(userId: string, baseRevision: string | null): Promise<void> {
  const save = localSave();
  const emblem = cloudEmblem();
  let revision: string | null = null;
  if (save) ({ revision } = await putCloudSave(save, emblem, baseRevision));
  else if (baseRevision) await deleteCloudSave(baseRevision);
  const changedMeanwhile =
    useConquestStore.getState().game !== (save?.game ?? null) || cloudEmblem() !== emblem;
  writeSyncMark(userId, { revision, dirty: changedMeanwhile });
}

function adoptEmblem({ emblem }: CloudSave): void {
  if (emblem !== undefined) useEmblemStore.getState().setEmblem(emblem);
}

function download(userId: string, cloud: CloudSave): void {
  const { save, revision } = cloud;
  useConquestStore.getState().load(save);
  adoptEmblem(cloud);
  writeSyncMark(userId, { revision, dirty: false });
}

async function reconcile(userId: string): Promise<void> {
  const cloud = await fetchCloudSave();
  const local = localSave();
  const mark = readSyncMark(userId);
  switch (decideSync(local, cloud, mark)) {
    case 'none':
      return writeSyncMark(userId, { revision: null, dirty: false });
    case 'in_sync':
      if (!mark.dirty) adoptEmblem(cloud!);
      return writeSyncMark(userId, { revision: cloud!.revision, dirty: false });
    case 'push':
    case 'delete':
      return upload(userId, cloud?.revision ?? null);
    case 'pull':
      return download(userId, cloud!);
    case 'ask':
      useCloudSyncStore.setState({ conflict: { local: local!, cloud: cloud! } });
  }
}

async function uploadChanges(userId: string): Promise<void> {
  const { revision, dirty } = readSyncMark(userId);
  if (!dirty) return;
  try {
    await upload(userId, revision);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 409) throw error;
    await reconcile(userId);
  }
}

let connectedUser: string | null = null;
let queue: Promise<void> = Promise.resolve();

/** Runs one sync at a time. While the player has two games to choose from, nothing is written. */
function enqueue(userId: string, job: (userId: string) => Promise<void>): Promise<void> {
  queue = queue.then(async () => {
    if (connectedUser !== userId || useCloudSyncStore.getState().conflict) return;
    useCloudSyncStore.setState({ status: 'syncing' });
    const status = await job(userId).then(
      () => (readSyncMark(userId).revision ? ('synced' as const) : ('off' as const)),
      () => 'failed' as const,
    );
    if (connectedUser === userId) useCloudSyncStore.setState({ status });
  });
  return queue;
}

/** Keeps the account's save up to date: on connecting, at the end of each turn and on abandoning. */
export function connectCloudSave(userId: string): () => void {
  connectedUser = userId;
  const syncChanges = () => void enqueue(userId, uploadChanges);
  void enqueue(userId, reconcile);
  const unsubscribe = useConquestStore.subscribe(({ game }, { game: previous }) => {
    if (!previous || game === previous) return;
    if (!game || game.turn !== previous.turn || game.isOver !== previous.isOver) syncChanges();
  });
  window.addEventListener('online', syncChanges);
  return () => {
    connectedUser = null;
    unsubscribe();
    window.removeEventListener('online', syncChanges);
    useCloudSyncStore.setState(DISCONNECTED);
  };
}

export function resolveSaveConflict(keep: 'local' | 'cloud'): void {
  const { conflict } = useCloudSyncStore.getState();
  if (!conflict || !connectedUser) return;
  const userId = connectedUser;
  useCloudSyncStore.setState({ conflict: null });
  if (keep === 'cloud') return download(userId, conflict.cloud);
  writeSyncMark(userId, { revision: conflict.cloud.revision, dirty: true });
  void enqueue(userId, uploadChanges);
}
