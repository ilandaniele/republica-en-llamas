import type { GameState } from '../types.js';
import { clamp } from '../utils.js';
import type { WorldState } from './types.js';

export interface NationalDeltas {
  popularity?: number;
  stability?: number;
  media?: number;
  gdp?: number;
  deficit?: number;
  reserves?: number;
  confidence?: number;
}

export function nudge(state: GameState, d: NationalDeltas): GameState {
  const { political: p, economic: e } = state;
  return {
    ...state,
    political: {
      ...p,
      popularity: clamp(p.popularity + (d.popularity ?? 0), 0, 100),
      socialStability: clamp(p.socialStability + (d.stability ?? 0), 0, 100),
      mediaCredibility: clamp(p.mediaCredibility + (d.media ?? 0), 0, 100),
    },
    economic: {
      ...e,
      gdpGrowth: clamp(e.gdpGrowth + (d.gdp ?? 0), -10, 10),
      publicDeficit: clamp(e.publicDeficit + (d.deficit ?? 0), 0, 100),
      foreignReserves: clamp(e.foreignReserves + (d.reserves ?? 0), 0, 100),
      marketConfidence: clamp(e.marketConfidence + (d.confidence ?? 0), 0, 100),
    },
  };
}

export function withWorld(state: GameState, world: Partial<WorldState>): GameState {
  return { ...state, world: { ...state.world!, ...world } };
}
