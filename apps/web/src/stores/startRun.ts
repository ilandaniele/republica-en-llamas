import type { Difficulty } from '@republica/game-engine';
import { classicCloudSettled, connectClassicCloud, useClassicCloudStore } from './classicCloud.js';
import { useGameStore } from './gameStore.js';

const hasConflict = () => useClassicCloudStore.getState().conflict !== null;

function hasPlayedRun(): boolean {
  const { gameState, decisions } = useGameStore.getState();
  return Boolean(gameState && !gameState.isGameOver && decisions.length > 0);
}

/** Starts a run, unless the account brings a game the player had not seen when asking for a new one. */
export async function startRun(difficulty: Difficulty, options?: { daily?: boolean }): Promise<boolean> {
  const { runConfig, startNewGame } = useGameStore.getState();
  await classicCloudSettled();
  if (hasConflict() || useGameStore.getState().runConfig !== runConfig) return false;
  await startNewGame(difficulty, options);
  return !hasPlayedRun();
}

/** Where to go after signing in: a new run, or home when there is a game to continue. */
export async function routeAfterSignIn(userId: string, difficulty: Difficulty): Promise<'/' | '/president'> {
  connectClassicCloud(userId);
  await classicCloudSettled();
  if (hasConflict() || hasPlayedRun()) return '/';
  return (await startRun(difficulty)) ? '/president' : '/';
}
