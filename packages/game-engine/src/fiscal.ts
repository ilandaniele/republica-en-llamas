import type { GameState } from './types.js';

// Revenue catches up with spending over time: a deficit above the structural level slowly shrinks.
const STRUCTURAL_DEFICIT = 30;
const DEFICIT_REVERSION_RATE = 0.05;

export function applyDeficitDrift(state: GameState): GameState {
  const { publicDeficit } = state.economic;
  if (publicDeficit <= STRUCTURAL_DEFICIT) return state;
  const drift = (publicDeficit - STRUCTURAL_DEFICIT) * DEFICIT_REVERSION_RATE;
  return { ...state, economic: { ...state.economic, publicDeficit: publicDeficit - drift } };
}
