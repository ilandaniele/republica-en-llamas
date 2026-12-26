import type { GameState } from './types.js';
import { PRESIDENTIAL_ELECTION_TURN, SCORE_CONFIG } from './constants.js';

/** Turns that count: the ones after losing the election are survival, not government. */
const scoredTurns = ({ turn, lameDuckMode }: GameState): number =>
  lameDuckMode ? Math.min(turn, PRESIDENTIAL_ELECTION_TURN) : turn;

export function calculateScore(state: GameState): number {
  if (state.career && state.career.office !== 'president') {
    const career = state.career;
    return Math.round(
      state.turn * 100 +
        career.management * 2 +
        career.alliances +
        career.integrity +
        career.budget +
        state.political.popularity * 2,
    );
  }
  return Math.round(
    scoredTurns(state) * SCORE_CONFIG.TURN_MULTIPLIER +
      state.political.popularity * SCORE_CONFIG.POPULARITY_MULTIPLIER +
      state.political.socialStability * SCORE_CONFIG.STABILITY_MULTIPLIER +
      state.economic.marketConfidence * SCORE_CONFIG.MARKET_CONFIDENCE_MULTIPLIER +
      state.congress.lawsPassedThisRun * SCORE_CONFIG.LAW_PASSED_BONUS -
      state.political.emergencyDecreesUsed * SCORE_CONFIG.EMERGENCY_DECREE_PENALTY -
      Math.max(0, state.economic.inflation) * SCORE_CONFIG.INFLATION_PENALTY -
      state.economic.publicDeficit * SCORE_CONFIG.DEFICIT_PENALTY +
      (state.debate?.scoreBonus ?? 0) +
      (state.career?.completedTurns ?? 0) * 100 +
      (state.career?.promotions.length ?? 0) * 100,
  );
}
