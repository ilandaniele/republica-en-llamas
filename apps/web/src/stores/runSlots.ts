import { parseClassicSave, RUN_MODES, runModeOf } from '@republica/game-engine';
import type { ClassicSave, RunMode } from '@republica/game-engine';
import { parseRunTicketError } from '../lib/runTicket.js';
import type { RunTicketError } from '../lib/runTicket.js';
import type { GameStore } from './gameStore.js';

export interface StoredRun extends ClassicSave {
  ticketError: RunTicketError | null;
}

type RunState = Pick<
  GameStore,
  'runConfig' | 'runTicketId' | 'runTicketError' | 'isCounterfactual' | 'decisions' | 'parkedRun'
>;

/** The run on screen, finished or not. */
export function activeRun(state: RunState): StoredRun | null {
  const { runConfig, runTicketId, runTicketError, isCounterfactual, decisions } = state;
  if (!runConfig) return null;
  return {
    version: 1,
    config: runConfig,
    ticketId: runTicketId,
    ticketError: runTicketError,
    isCounterfactual,
    decisions,
  };
}

/** The run a mode holds: on screen, or parked while the other mode is. */
export function runInSlot(state: RunState, mode: RunMode): StoredRun | null {
  return (
    [activeRun(state), state.parkedRun].find((run) => run !== null && runModeOf(run.config) === mode) ?? null
  );
}

/** The fields of the store that a run fills when it takes the screen. */
export function toStoreFields(run: ClassicSave & Partial<StoredRun>) {
  return {
    runConfig: run.config,
    runTicketId: run.ticketId,
    runTicketError: run.ticketError ?? null,
    isCounterfactual: run.isCounterfactual,
    decisions: run.decisions,
  };
}

/** What stays parked when a run of this mode takes the screen: the other mode's run, if it is not over. */
export function parkedBeside(mode: RunMode, state: GameStore): StoredRun | null {
  const other = RUN_MODES.find((candidate) => candidate !== mode)!;
  const run = runInSlot(state, other);
  return run && run !== state.parkedRun && state.gameState?.isGameOver ? null : run;
}

/** Reads the parked run of an untrusted store. It never shares its mode with the run on screen. */
export function restoreParkedRun(value: unknown, activeMode: RunMode | null): StoredRun | null {
  const run = parseClassicSave(value);
  if (!run || runModeOf(run.config) === activeMode) return null;
  return { ...run, ticketError: parseRunTicketError((value as Partial<StoredRun>).ticketError) };
}
