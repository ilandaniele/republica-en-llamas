import type { GameState } from './types.js';
import { clamp } from './utils.js';

/** Determines presidential election outcome based on current game state. */
export function calculateElectionResult(state: GameState): { won: boolean; marginPercent: number } {
  const { political, economic } = state;
  const won = political.popularity > 45 && economic.marketConfidence > 35;
  const popularityMargin = (political.popularity - 45) / 55;
  const economyBonus = ((economic.marketConfidence - 35) / 65) * 0.3;
  const marginPercent = Math.round(clamp((popularityMargin + economyBonus) * 100, -50, 50));
  return { won, marginPercent };
}
