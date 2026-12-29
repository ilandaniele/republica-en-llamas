import { browserStorage } from '../../../lib/browserStorage.js';

const KEY = 'conquest-goal';

/** The goal written for this game; the one of another game is no use here. */
export function loadGoal(seed: number): string {
  const [savedSeed, ...goal] = (browserStorage.getItem(KEY) ?? '').split(':');
  return savedSeed === String(seed) ? goal.join(':') : '';
}

export const saveGoal = (seed: number, goal: string) => browserStorage.setItem(KEY, `${seed}:${goal}`);
