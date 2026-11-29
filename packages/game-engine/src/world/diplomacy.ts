import type { GameState } from '../types.js';
import { clamp } from '../utils.js';
import {
  COUNTRIES,
  COUNTRY_BLOC,
  DEAL_RELATION_BONUS,
  RIVAL_BLOC_PENALTY,
  TRADE_GAINS,
} from './constants.js';
import { nudge } from './nudge.js';
import type { Bloc, CountryId, WorldState } from './types.js';

export function adjustRelations(world: WorldState, deltas: Partial<Record<CountryId, number>>): WorldState {
  const relations = { ...world.relations };
  for (const [country, delta] of Object.entries(deltas) as [CountryId, number][]) {
    relations[country] = clamp(relations[country] + delta, -100, 100);
  }
  return { ...world, relations };
}

function rivalDeltas(partner: CountryId): Partial<Record<CountryId, number>> {
  const penalties = RIVAL_BLOC_PENALTY[COUNTRY_BLOC[partner]];
  const deltas: Partial<Record<CountryId, number>> = { [partner]: DEAL_RELATION_BONUS };
  for (const country of COUNTRIES) {
    const penalty = penalties[COUNTRY_BLOC[country]];
    if (penalty) deltas[country] = penalty;
  }
  return deltas;
}

export function signTradeDeal(world: WorldState, partner: CountryId): WorldState {
  if (world.tradeDeals.includes(partner)) return world;
  return { ...adjustRelations(world, rivalDeltas(partner)), tradeDeals: [...world.tradeDeals, partner] };
}

/** The bloc holding most trade deals, or null when there are none or a tie. */
export function dominantBloc(world: WorldState): Bloc | null {
  const counts = new Map<Bloc, number>();
  for (const country of world.tradeDeals) {
    const bloc = COUNTRY_BLOC[country];
    counts.set(bloc, (counts.get(bloc) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const [first, second] = sorted;
  return first && (!second || first[1] > second[1]) ? first[0] : null;
}

export function tickDiplomacy(state: GameState): GameState {
  const { tradeDeals, relations } = state.world!;
  let reserves = 0;
  let gdp = 0;
  let confidence = 0;
  for (const country of tradeDeals) {
    reserves += TRADE_GAINS[country].reserves;
    gdp += TRADE_GAINS[country].gdp;
    confidence += TRADE_GAINS[country].confidence;
  }
  if (relations.usa < -40) {
    confidence -= 0.5;
    reserves -= 0.3;
  }
  if (relations.brazil < -40) gdp -= 0.1;
  return nudge(state, { reserves, gdp, confidence });
}
