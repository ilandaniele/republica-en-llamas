import type { GameState } from './types.js';

const CRISIS_EXPRESS_DAMAGE_MULTIPLIER = 1.5;

function amplifyDrop(before: number, after: number): number {
  const delta = after - before;
  return delta < 0 ? Math.max(0, before + delta * CRISIS_EXPRESS_DAMAGE_MULTIPLIER) : after;
}

function amplifyRise(before: number, after: number): number {
  const delta = after - before;
  return delta > 0 ? before + delta * CRISIS_EXPRESS_DAMAGE_MULTIPLIER : after;
}

export function applyCrisisExpressMultiplier(before: GameState, after: GameState): GameState {
  return {
    ...after,
    political: {
      ...after.political,
      popularity: amplifyDrop(before.political.popularity, after.political.popularity),
      socialStability: amplifyDrop(before.political.socialStability, after.political.socialStability),
    },
    economic: {
      ...after.economic,
      marketConfidence: amplifyDrop(before.economic.marketConfidence, after.economic.marketConfidence),
      currencyStrength: amplifyDrop(before.economic.currencyStrength, after.economic.currencyStrength),
      foreignReserves: amplifyDrop(before.economic.foreignReserves, after.economic.foreignReserves),
      inflation: amplifyRise(before.economic.inflation, after.economic.inflation),
    },
  };
}
