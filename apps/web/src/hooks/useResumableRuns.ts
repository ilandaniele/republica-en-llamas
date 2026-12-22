import { useMemo } from 'react';
import { isLowerOffice, replayRun, RUN_MODES, runModeOf } from '@republica/game-engine';
import type {
  CareerOffice,
  Difficulty,
  GameState,
  RunConfig,
  RunMode,
  ScenarioId,
} from '@republica/game-engine';
import { useGameStore } from '../stores/gameStore.js';
import type { StoredRun } from '../stores/runSlots.js';

export interface ResumableRun {
  mode: RunMode;
  turn: number;
  presidentId: string | undefined;
  office: CareerOffice;
  difficulty: Difficulty;
  scenarioId: ScenarioId | null;
  /** Whether it is the run `/game` shows right now. */
  isActive: boolean;
}

function describeRun(config: RunConfig, state: GameState, isActive: boolean): ResumableRun {
  return {
    mode: runModeOf(config),
    turn: state.turn,
    presidentId: state.presidentId,
    office: isLowerOffice(state) ? state.career!.office : 'president',
    difficulty: config.difficulty,
    scenarioId: config.scenarioId ?? null,
    isActive,
  };
}

function describeParkedRun({ config, decisions }: StoredRun): ResumableRun | null {
  try {
    return describeRun(config, replayRun(config, decisions), false);
  } catch {
    return null;
  }
}

/** The runs in progress, at most one per mode. `resumeRun(mode)` of the game store continues any of them. */
export function useResumableRuns(): ResumableRun[] {
  const runConfig = useGameStore((s) => s.runConfig);
  const gameState = useGameStore((s) => s.gameState);
  const parkedRun = useGameStore((s) => s.parkedRun);
  const parked = useMemo(() => parkedRun && describeParkedRun(parkedRun), [parkedRun]);

  return useMemo(() => {
    const isPlaying = runConfig && gameState && !gameState.isGameOver;
    const active = isPlaying ? describeRun(runConfig, gameState, true) : null;
    const runs = [active, parked].filter((run) => run !== null);
    return runs.sort((a, b) => RUN_MODES.indexOf(a.mode) - RUN_MODES.indexOf(b.mode));
  }, [runConfig, gameState, parked]);
}
