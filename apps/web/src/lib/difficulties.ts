import type { Difficulty } from '@republica/game-engine';

export const DIFFICULTIES: { id: Difficulty; color: string }[] = [
  { id: 'easy', color: 'border-emerald-500 hover:bg-emerald-900/30' },
  { id: 'normal', color: 'border-blue-500 hover:bg-blue-900/30' },
  { id: 'hard', color: 'border-orange-500 hover:bg-orange-900/30' },
  { id: 'crisis', color: 'border-crimson-500 hover:bg-crimson-900/30' },
];
