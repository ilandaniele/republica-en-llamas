import { parseClassicSave } from '@republica/game-engine';
import type { ClassicSave } from '@republica/game-engine';
import { createCloudSync } from '../lib/cloudSave/createCloudSync.js';
import { sameJson, startsWith } from '../lib/cloudSave/decideSync.js';
import { createSaveApi } from '../lib/cloudSave/saveApi.js';
import { createSyncMark } from '../lib/cloudSave/syncMark.js';
import { useGameStore } from './gameStore.js';
import type { GameStore } from './gameStore.js';
import { restoreGameStore } from './restoreGameStore.js';

export const CLASSIC_MARK_NAME = 'classic.cloud.v1';

const mark = createSyncMark(CLASSIC_MARK_NAME);

/** The run in progress; a finished one only waits to be sent to the ranking. */
function readRun(): ClassicSave | null {
  const { runConfig, gameState, runTicketId, isCounterfactual, decisions } = useGameStore.getState();
  if (!gameState || gameState.isGameOver) return null;
  return parseClassicSave({
    version: 1,
    config: runConfig,
    ticketId: runTicketId,
    isCounterfactual,
    decisions,
  });
}

function loadRun({ config, ticketId, isCounterfactual, decisions }: ClassicSave): void {
  const store = useGameStore.getState();
  const restored = restoreGameStore(
    { runConfig: config, runTicketId: ticketId, isCounterfactual, decisions },
    store,
  );
  if (restored.saveRecoveryKey && readRun()) throw new Error('Unplayable cloud save');
  store.resetGame();
  useGameStore.setState(restored);
}

function continuesRun(later: ClassicSave, earlier: ClassicSave): boolean {
  return (
    later.ticketId === earlier.ticketId &&
    later.isCounterfactual === earlier.isCounterfactual &&
    sameJson(later.config, earlier.config) &&
    startsWith(later.decisions, earlier.decisions)
  );
}

function hasRunChanged(state: GameStore, previous: GameStore): boolean {
  return (
    state.runConfig !== previous.runConfig ||
    state.decisions !== previous.decisions ||
    state.runTicketId !== previous.runTicketId ||
    state.isCounterfactual !== previous.isCounterfactual
  );
}

const sync = createCloudSync<ClassicSave>({
  api: createSaveApi('classic/save', parseClassicSave),
  mark,
  comparison: { isSame: sameJson, continues: continuesRun },
  local: {
    read: readRun,
    load: loadRun,
    discard: () => useGameStore.getState().resetGame(),
    canLoad: () => !useGameStore.getState().gameState?.isGameOver,
    subscribe: (onChange) =>
      useGameStore.subscribe((state, previous) => {
        if (hasRunChanged(state, previous))
          onChange(state.decisions.length !== previous.decisions.length || !state.runConfig);
      }),
  },
});

export const {
  useStore: useClassicCloudStore,
  connect: connectClassicCloud,
  resolveConflict: resolveClassicConflict,
  settled: classicCloudSettled,
  flush: flushClassicCloud,
} = sync;

// A run started while signed out belongs to nobody, whoever used the browser before.
useGameStore.subscribe((state, previous) => {
  if (sync.isConnected() || !hasRunChanged(state, previous)) return;
  if (state.runConfig && state.runConfig !== previous.runConfig && !state.decisions.length) mark.forget();
  else mark.markLocalChange();
});

/** Clears the account's game from this browser and leaves the one in the cloud. */
export function leaveClassicCloud(): void {
  sync.disconnect();
  const { resetGame, setUserId } = useGameStore.getState();
  resetGame();
  setUserId(null);
  // Last, because it tells the other tabs that the stored game changed owner.
  mark.forget();
}

// Other tabs still hold the old game in memory: they take whatever is stored now.
window.addEventListener('storage', ({ key, newValue }) => {
  if (key !== CLASSIC_MARK_NAME || newValue !== null) return;
  sync.disconnect();
  void useGameStore.persist.rehydrate();
});
