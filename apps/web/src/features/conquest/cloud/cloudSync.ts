import * as cloudSave from '../../../lib/cloudSave/createCloudSync.js';
import { useConquestStore } from '../conquestStore.js';
import { cloudEmblem, useEmblemStore } from '../politics/emblem/emblemStore.js';
import { conquestSaveApi } from './cloudApi.js';
import type { SyncedSave } from './cloudApi.js';
import { conquestComparison } from './conflict.js';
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
        const endedTurn = game?.turn !== previous?.turn || game?.isOver !== previous?.isOver;
        onChange(previous !== null && endedTurn);
      });
      useEmblemStore.subscribe(({ emblem }, { emblem: previous }) => {
        if (emblem !== previous) onChange(false);
      });
    },
  },
});

export const {
  useStore: useCloudSyncStore,
  connect: connectCloudSave,
  resolveConflict: resolveSaveConflict,
} = sync;

// A game started while signed out belongs to nobody, whoever used the browser before.
useConquestStore.subscribe(({ game, record }, { game: previous }) => {
  const isNewGame = game !== null && game.seed !== previous?.seed && record?.moves.length === 0;
  if (isNewGame && !sync.isConnected()) conquestMark.forget();
});
