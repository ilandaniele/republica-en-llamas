import type { Difficulty } from '@republica/game-engine';
import { classicCloudSettled, connectClassicCloud, hasRunConflict } from './classicCloud.js';
import { useGameStore } from './gameStore.js';

function hasPlayedRun(): boolean {
  const { gameState, decisions } = useGameStore.getState();
  return Boolean(gameState && !gameState.isGameOver && decisions.length > 0);
}

/** Starts a run, unless the account brings a game the player had not seen when asking for a new one. */
export async function startRun(difficulty: Difficulty, options?: { daily?: boolean }): Promise<boolean> {
  const { runConfig, parkedRun, startNewGame } = useGameStore.getState();
  await classicCloudSettled();
  const current = useGameStore.getState();
  if (hasRunConflict() || current.runConfig !== runConfig || current.parkedRun !== parkedRun) return false;
  await startNewGame(difficulty, options);
  return !hasPlayedRun();
}

/** Where to go after signing in: a new run, or home when there is a game to continue. */
export async function routeAfterSignIn(userId: string, difficulty: Difficulty): Promise<'/' | '/president'> {
  connectClassicCloud(userId);
  await classicCloudSettled();
  if (hasRunConflict() || hasPlayedRun() || useGameStore.getState().parkedRun) return '/';
  return (await startRun(difficulty)) ? '/president' : '/';
}
