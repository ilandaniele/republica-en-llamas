import * as cloudSave from '../../../lib/cloudSave/createCloudSync.js';
import { useConquestStore } from '../conquestStore.js';
import { cloudEmblem, useEmblemStore } from '../politics/emblem/emblemStore.js';
import { conquestSaveApi, fetchSavedGame } from './cloudApi.js';
import type { SyncedSave } from './cloudApi.js';
import { conquestComparison } from './conflict.js';
import { offerGames } from './offeredGames.js';
import { conquestMark } from './syncMark.js';

export type SaveConflict = cloudSave.SaveConflict<SyncedSave>;

function adoptEmblem({ emblem }: SyncedSave): void {
  if (emblem !== undefined) useEmblemStore.getState().setEmblem(emblem);
}

/** Keeps the account's save up to date: on connecting, at the end of each turn and on abandoning. */
const sync = cloudSave.createCloudSync<SyncedSave>({
  api: conquestSaveApi,
  mark: conquestMark,
  comparison: conquestComparison,
  local: {
    read: () => {
      const { game, record } = useConquestStore.getState();
      return game && { game, record, emblem: cloudEmblem() };
    },
    idOf: ({ game }) => game.seed,
    load: (save) => {
      const { game, record } = save;
      useConquestStore.getState().load({ game, record });
      adoptEmblem(save);
    },
    adopt: adoptEmblem,
    discard: () => useConquestStore.getState().clear(),
    subscribe: (onChange) => {
      useConquestStore.subscribe(({ game }, { game: previous }) => {
        if (game === previous) return;
        const isOther = game?.seed !== previous?.seed;
        const endedTurn = game?.turn !== previous?.turn || game?.isOver !== previous?.isOver;
        onChange(previous !== null && (isOther || endedTurn));
      });
      useEmblemStore.subscribe(({ emblem }, { emblem: previous }) => {
        if (emblem !== previous) onChange(false);
      });
    },
  },
});

export const { useStore: useCloudSyncStore, resolveConflict: resolveSaveConflict, keep: keepOpenGame } = sync;

/** Syncs the open game with the account, and offers the others to a browser that had none of them. */
export function connectCloudSave(userId: string): () => void {
  if (!sync.isConnected()) offerGames(conquestMark.read(userId).revision === null);
  return sync.connect(userId);
}

/** Goes on with another game of the account, once it holds the one being left. */
export async function openSavedGame(id: number): Promise<void> {
  if (!(await sync.keep())) throw new Error('The open game is not saved yet');
  const cloud = await fetchSavedGame(id);
  if (!cloud) throw new Error('The game is gone');
  sync.switchTo(cloud);
}

export async function deleteOpenGame(): Promise<void> {
  useConquestStore.getState().abandon();
  await sync.settled();
}

// A game started while signed out belongs to nobody, whoever used the browser before.
useConquestStore.subscribe(({ game }, { game: previous }) => {
  const isNewGame = game !== null && game.seed !== previous?.seed;
  if (isNewGame) offerGames(false);
  if (isNewGame && !sync.isConnected()) conquestMark.forget();
});

/** Sends the last moves of the account's game, wherever in the app the player is. */
export async function flushConquestCloud(): Promise<void> {
  const owner = conquestMark.owner();
  if (!owner) return;
  sync.connect(owner);
  await sync.flush();
}

/** Clears the account's game from this browser, unless the cloud does not have its last moves. */
export function leaveConquestCloud(): void {
  const owner = conquestMark.owner();
  sync.disconnect();
  if (!owner || conquestMark.read(owner).dirty) return;
  useConquestStore.getState().clear();
  conquestMark.forget();
}
