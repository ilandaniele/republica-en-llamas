import type { GameState, NegotiationType } from './types.js';
import { NEGOTIATION_CONFIG } from './constants.js';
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

function addIndependentSupport(congress: GameState['congress'], bonus: number): GameState['congress'] {
  return { ...congress, independentSupportBonus: Math.min(100, congress.independentSupportBonus + bonus) };
}

function politicalDeal(s: GameState): GameState {
  const cfg = NEGOTIATION_CONFIG.POLITICAL_DEAL;
  return {
    ...s,
    political: { ...s.political, popularity: clamp(s.political.popularity + cfg.popularityDelta, 0, 100) },
    congress: addIndependentSupport(s.congress, cfg.independentSupportBonus),
  };
}

function budgetConcession(s: GameState): GameState {
  const cfg = NEGOTIATION_CONFIG.BUDGET_CONCESSION;
  return {
    ...s,
    economic: { ...s.economic, publicDeficit: clamp(s.economic.publicDeficit + cfg.deficitDelta, 0, 100) },
    congress: addIndependentSupport(s.congress, cfg.independentSupportBonus),
  };
}

function emergencyDecree(s: GameState): GameState {
  const cfg = NEGOTIATION_CONFIG.EMERGENCY_DECREE;
  const newDecrees = s.political.emergencyDecreesUsed + cfg.emergencyDecreeDelta;
  const overThreshold = newDecrees > cfg.instabilityPenaltyThreshold;
  return {
    ...s,
    political: {
      ...s.political,
      emergencyDecreesUsed: newDecrees,
      socialStability: overThreshold
        ? clamp(s.political.socialStability - cfg.instabilityPenalty, 0, 100)
        : s.political.socialStability,
      mediaCredibility: overThreshold
        ? clamp(s.political.mediaCredibility - cfg.credibilityPenalty, 0, 100)
        : s.political.mediaCredibility,
    },
    congress: { ...s.congress, lawsPassedThisRun: s.congress.lawsPassedThisRun + 1 },
  };
}

function coalitionBuilding(s: GameState): GameState {
  const cfg = NEGOTIATION_CONFIG.COALITION_BUILDING;
  return {
    ...s,
    political: {
      ...s.political,
      popularity: clamp(s.political.popularity + cfg.popularityDelta, 0, 100),
      socialStability: clamp(s.political.socialStability + cfg.stabilityDelta, 0, 100),
    },
    congress: { ...s.congress, coalitionTurnsRemaining: cfg.durationTurns * 3 },
  };
}

// Partial: replayed runs may carry an unknown type from the client, which is a no-op.
const NEGOTIATIONS: Partial<Record<NegotiationType, (s: GameState) => GameState>> = {
  POLITICAL_DEAL: politicalDeal,
  BUDGET_CONCESSION: budgetConcession,
  EMERGENCY_DECREE: emergencyDecree,
  COALITION_BUILDING: coalitionBuilding,
};

export function applyNegotiation(state: GameState, type: NegotiationType): GameState {
  const negotiate = NEGOTIATIONS[type];
  return negotiate ? negotiate({ ...state }) : { ...state };
}
