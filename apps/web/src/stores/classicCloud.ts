import { useMemo } from 'react';
import { parseClassicSave, RUN_MODES, runModeOf } from '@republica/game-engine';
import type { ClassicSave, RunMode } from '@republica/game-engine';
import { createCloudSync } from '../lib/cloudSave/createCloudSync.js';
import type { SaveConflict } from '../lib/cloudSave/createCloudSync.js';
import { sameJson, startsWith } from '../lib/cloudSave/decideSync.js';
import { createSaveApi } from '../lib/cloudSave/saveApi.js';
import { createSyncMark } from '../lib/cloudSave/syncMark.js';
import { useGameStore } from './gameStore.js';
import { restoreGameStore } from './restoreGameStore.js';
import { migrateSharedMark, RUN_MARK_NAMES } from './runMarks.js';
import { runInSlot, toStoreFields } from './runSlots.js';
import type { StoredRun } from './runSlots.js';

const isOnScreen = (mode: RunMode) => {
  const { runConfig } = useGameStore.getState();
  return runConfig !== null && runModeOf(runConfig) === mode;
};

/** Whether the mode holds a finished run, which only waits to be sent to the ranking. */
const isOver = (mode: RunMode) => isOnScreen(mode) && Boolean(useGameStore.getState().gameState?.isGameOver);

const readRun = (mode: RunMode): ClassicSave | null =>
  isOver(mode) ? null : parseClassicSave(runInSlot(useGameStore.getState(), mode));

/** Takes the screen if it is free or shows a run of the same mode; otherwise it waits parked. */
function loadRun(mode: RunMode, save: ClassicSave): void {
  const store = useGameStore.getState();
  const takesScreen = !store.runConfig || isOnScreen(mode);
  const restored = restoreGameStore(toStoreFields(save), store);
  if (restored.saveRecoveryKey && (readRun(mode) || !takesScreen)) throw new Error('Unplayable cloud save');
  if (!takesScreen) {
    useGameStore.setState({ parkedRun: { ...save, ticketError: null } });
    return;
  }
  const { parkedRun } = store;
  store.resetGame();
  useGameStore.setState({
    ...restored,
    parkedRun: parkedRun && runModeOf(parkedRun.config) !== mode ? parkedRun : null,
  });
}

function discardRun(mode: RunMode): void {
  if (isOnScreen(mode)) useGameStore.getState().resetGame();
  else if (runInSlot(useGameStore.getState(), mode)) useGameStore.setState({ parkedRun: null });
}

function continuesRun(later: ClassicSave, earlier: ClassicSave): boolean {
  return (
    later.ticketId === earlier.ticketId &&
    later.isCounterfactual === earlier.isCounterfactual &&
    sameJson(later.config, earlier.config) &&
    startsWith(later.decisions, earlier.decisions)
  );
}

/** Moving a run between the screen and its parking is not a change: it stays the same run. */
function isSameRun(run: StoredRun | null, previous: StoredRun | null): boolean {
  return (
    run?.config === previous?.config &&
    run?.decisions === previous?.decisions &&
    run?.ticketId === previous?.ticketId &&
    run?.isCounterfactual === previous?.isCounterfactual
  );
}

function subscribeToRun(
  mode: RunMode,
  onChange: (run: StoredRun | null, previous: StoredRun | null) => void,
): void {
  useGameStore.subscribe((state, previousState) => {
    const run = runInSlot(state, mode);
    const previous = runInSlot(previousState, mode);
    if (!isSameRun(run, previous)) onChange(run, previous);
  });
}

function createRunSync(mode: RunMode) {
  const mark = createSyncMark(RUN_MARK_NAMES[mode]);
  const parseRun = (value: unknown) => {
    const run = parseClassicSave(value);
    return run && runModeOf(run.config) === mode ? run : null;
  };
  const sync = createCloudSync<ClassicSave>({
    api: createSaveApi('classic/save', parseRun, () => ({ mode })),
    mark,
    comparison: { isSame: sameJson, continues: continuesRun },
    local: {
      read: () => readRun(mode),
      load: (save) => loadRun(mode, save),
      discard: () => discardRun(mode),
      canLoad: () => !isOver(mode),
      subscribe: (onChange) =>
        subscribeToRun(mode, (run, previous) =>
          onChange(!run || run.decisions.length !== (previous?.decisions.length ?? 0)),
        ),
    },
  });

  // A run started while signed out belongs to nobody, whoever used the browser before.
  subscribeToRun(mode, (run, previous) => {
    if (sync.isConnected()) return;
    if (run && run.config !== previous?.config && !run.decisions.length) mark.forget();
    else mark.markLocalChange();
  });

  /** Whether this browser holds decisions that the account does not. */
  const isOnlyHere = () => {
    const owner = mark.owner();
    return owner !== null && mark.read(owner).dirty && Boolean(readRun(mode)?.decisions.length);
  };

  return { ...sync, forget: mark.forget, isOnlyHere };
}

migrateSharedMark(useGameStore.getState().runConfig);

const syncs: Record<RunMode, ReturnType<typeof createRunSync>> = {
  classic: createRunSync('classic'),
  career: createRunSync('career'),
};
const allSyncs = RUN_MODES.map((mode) => syncs[mode]);

export function connectClassicCloud(userId: string): () => void {
  const disconnects = allSyncs.map((sync) => sync.connect(userId));
  return () => disconnects.forEach((disconnect) => disconnect());
}

/** Resolves once the syncs asked for so far are over, or take too long. */
export async function classicCloudSettled(): Promise<void> {
  await Promise.all(allSyncs.map((sync) => sync.settled()));
}

export async function flushClassicCloud(): Promise<void> {
  await Promise.all(allSyncs.map((sync) => sync.flush()));
}

export function resolveClassicConflict(mode: RunMode, keep: 'local' | 'cloud'): void {
  syncs[mode].resolveConflict(keep);
}

export const readRunCloud = (mode: RunMode) => syncs[mode].useStore.getState();

export const hasRunConflict = () => RUN_MODES.some((mode) => readRunCloud(mode).conflict !== null);

export function useRunSaveStatus(mode: RunMode) {
  const classic = syncs.classic.useStore((s) => s.status);
  const career = syncs.career.useStore((s) => s.status);
  return mode === 'career' ? career : classic;
}

export interface RunConflict {
  mode: RunMode;
  conflict: SaveConflict<ClassicSave>;
}

/** The conflict the player has to settle, one at a time. */
export function useRunConflict(): RunConflict | null {
  const classic = syncs.classic.useStore((s) => s.conflict);
  const career = syncs.career.useStore((s) => s.conflict);
  return useMemo(() => {
    if (classic) return { mode: 'classic', conflict: classic };
    return career && { mode: 'career', conflict: career };
  }, [classic, career]);
}

/** Clears the account's runs from this browser, unless the cloud does not have their last moves. */
export function leaveClassicCloud(): void {
  for (const sync of allSyncs) sync.disconnect();
  const safe = RUN_MODES.filter((mode) => !syncs[mode].isOnlyHere());
  safe.forEach(discardRun);
  const { runConfig, resetGame, setUserId } = useGameStore.getState();
  if (!runConfig) resetGame();
  setUserId(null);
  // Last, because it tells the other tabs that the stored runs changed owner.
  for (const mode of safe) syncs[mode].forget();
}

// Other tabs still hold the old runs in memory: they take whatever is stored now.
window.addEventListener('storage', ({ key, newValue }) => {
  if (newValue !== null || !Object.values(RUN_MARK_NAMES).some((name) => name === key)) return;
  for (const sync of allSyncs) sync.disconnect();
  void useGameStore.persist.rehydrate();
});
