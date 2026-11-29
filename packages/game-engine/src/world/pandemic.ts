import type { GameState } from '../types.js';
import { clamp } from '../utils.js';
import {
  BASE_FATALITY,
  HOSPITAL_CAPACITY,
  MAX_VACCINATED,
  OVERLOADED_FATALITY,
  PANDEMIC_END_INFECTED,
  PANDEMIC_RATES,
  PANDEMIC_SEED_INFECTED,
  POPULATION,
  VACCINATION_PER_TURN,
} from './constants.js';
import { nudge, withWorld, type NationalDeltas } from './nudge.js';
import type { PandemicPolicy, PandemicState } from './types.js';

export function createPandemic(policy: PandemicPolicy): PandemicState {
  return {
    policy,
    infected: PANDEMIC_SEED_INFECTED,
    recovered: 0,
    fatigue: 0,
    vaccinated: 0,
    vaccineSource: null,
    turnsActive: 0,
    hospitalsOverloaded: false,
  };
}

function reproduction(p: PandemicState): number {
  const base = PANDEMIC_RATES[p.policy].r;
  return p.policy === 'lockdown' ? base + p.fatigue / 250 : base;
}

function policyDeltas(p: PandemicState): NationalDeltas {
  switch (p.policy) {
    case 'lockdown':
      return { gdp: -0.25, deficit: 0.5, stability: -p.fatigue / 60, popularity: p.fatigue > 60 ? -1 : 0 };
    case 'targeted':
      return { gdp: -0.1, deficit: 0.3 };
    case 'open':
      return { gdp: 0.1 };
    case 'chaos':
      return { gdp: -0.2, deficit: 0.4, stability: -1.5, media: -1.5 };
  }
}

export function pandemicCrimePressure(p: PandemicState | null): number {
  if (!p) return 0;
  if (p.policy === 'chaos') return 1.5;
  if (p.policy === 'lockdown') return p.fatigue > 60 ? 1 : -1;
  return 0;
}

export function tickPandemic(state: GameState, rng: () => number): GameState {
  const world = state.world!;
  const p = world.pandemic;
  if (!p) return state;

  const fatality = p.infected > HOSPITAL_CAPACITY ? OVERLOADED_FATALITY : BASE_FATALITY;
  const deaths = Math.round(p.infected * fatality);
  const immune = (p.recovered + world.casualties.pandemicDead + deaths) / POPULATION;
  const susceptible = Math.max(0, 1 - immune - p.vaccinated);
  const jitter = 0.85 + rng() * 0.3;
  const infected = Math.round(p.infected * reproduction(p) * susceptible * jitter);
  const vaccinated = p.vaccineSource ? Math.min(MAX_VACCINATED, p.vaccinated + VACCINATION_PER_TURN) : 0;
  const overloaded = infected > HOSPITAL_CAPACITY;

  const next: PandemicState = {
    ...p,
    infected,
    recovered: p.recovered + p.infected - deaths,
    fatigue: clamp(p.fatigue + PANDEMIC_RATES[p.policy].fatigue, 0, 100),
    vaccinated,
    turnsActive: p.turnsActive + 1,
    hospitalsOverloaded: overloaded,
  };
  const ended = infected < PANDEMIC_END_INFECTED && next.turnsActive > 3;
  const casualties = { ...world.casualties, pandemicDead: world.casualties.pandemicDead + deaths };
  const s = withWorld(state, { pandemic: ended ? null : next, pandemicEnded: ended, casualties });

  const deathToll = Math.min(4, deaths / 2500);
  const base = policyDeltas(p);
  return nudge(s, {
    ...base,
    popularity: (base.popularity ?? 0) - deathToll,
    stability: (base.stability ?? 0) - (overloaded ? 2 : 0),
  });
}
