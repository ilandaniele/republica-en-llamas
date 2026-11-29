import type { GameState } from '../types.js';
import { clamp } from '../utils.js';
import { HIGH_CRIME, PROVINCE_IDS, PROVINCE_UNREST_ALERT, PROVINCES } from './constants.js';
import { nudge, withWorld } from './nudge.js';
import type { ProvinceId, WorldState } from './types.js';

export function adjustProvinces(world: WorldState, deltas: Partial<Record<ProvinceId, number>>): WorldState {
  const provinces = { ...world.provinces };
  for (const [id, delta] of Object.entries(deltas) as [ProvinceId, number][]) {
    provinces[id] = clamp(provinces[id] + delta, 0, 100);
  }
  return { ...world, provinces };
}

function localPressure(id: ProvinceId, state: GameState): number {
  const world = state.world!;
  if (id === 'santa_fe') return world.crime > HIGH_CRIME ? 10 : 0;
  if (id === 'neuquen') return state.economic.gdpGrowth < 0 ? 8 : -5;
  if (id === 'buenos_aires') return world.pandemic?.policy === 'lockdown' ? world.pandemic.fatigue / 10 : 0;
  if (id === 'tucuman') return world.pandemic?.hospitalsOverloaded ? 15 : 0;
  return 0;
}

export function provinceCases(world: WorldState): Record<ProvinceId, number> {
  const infected = world.pandemic?.infected ?? 0;
  const cases = {} as Record<ProvinceId, number>;
  for (const id of PROVINCE_IDS) {
    cases[id] = Math.round(infected * PROVINCES[id].populationShare * PROVINCES[id].spread);
  }
  return cases;
}

export function tickProvinces(state: GameState): GameState {
  const world = state.world!;
  const nationalUnrest = 100 - state.political.socialStability;
  const provinces = { ...world.provinces };
  for (const id of PROVINCE_IDS) {
    const target = (nationalUnrest + PROVINCES[id].baseUnrest) / 2 + localPressure(id, state);
    provinces[id] = clamp(provinces[id] + (target - provinces[id]) * 0.1, 0, 100);
  }
  const hot = PROVINCE_IDS.filter((id) => provinces[id] > PROVINCE_UNREST_ALERT).length;
  return nudge(withWorld(state, { provinces }), { stability: -0.7 * hot });
}
