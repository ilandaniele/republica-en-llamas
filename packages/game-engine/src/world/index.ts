import type { GameState, ScenarioId } from '../types.js';
import { clamp, createRng } from '../utils.js';
import {
  ALLY_RELATION,
  HIGH_CRIME,
  HOSTILE_RELATION,
  INITIAL_RELATIONS,
  POPULATION,
  PROVINCE_IDS,
  PROVINCE_UNREST_CARDS,
  PROVINCES,
} from './constants.js';
import { tickCrime } from './crime.js';
import { adjustRelations, signTradeDeal, tickDiplomacy } from './diplomacy.js';
import { createPandemic, tickPandemic } from './pandemic.js';
import { adjustProvinces, tickProvinces } from './provinces.js';
import type { CountryId, ProvinceId, WorldCondition, WorldEffect, WorldState } from './types.js';
import { applyWarAction, createWar, shiftWarProgress, tickWar } from './war.js';

export * from './types.js';
export { COUNTRIES, COUNTRY_BLOC, PROVINCE_IDS, POPULATION } from './constants.js';
export { dominantBloc } from './diplomacy.js';
export { provinceCases } from './provinces.js';

const SCENARIO_RELATIONS: Partial<Record<ScenarioId, Partial<Record<CountryId, number>>>> = {
  kirchnerismo_boom: { venezuela: 40, china: 15, cuba: 25, usa: -15 },
  libertad_avanza_2023: { usa: 35, uk: 10, china: -15, venezuela: -40, cuba: -30 },
  malvinas_1982: { uk: -80, usa: -25, eu: -20, russia: 10 },
  conflicto_iran_2024: { iran: -30, usa: 10 },
  cepo_2011: { venezuela: 35, china: 20, usa: -20 },
  yrigoyen_1930: { uk: 30, usa: -10 },
  peron_1946: { usa: -35, uk: 5 },
  frondizi_1958: { usa: 20 },
  peron_1973: { cuba: 25, usa: -10 },
  duhalde_2002: { usa: -10, eu: -15 },
  cambiemos_2015: { usa: 20, eu: 15, uk: 10, venezuela: -30 },
};

export function createWorld(scenarioId?: ScenarioId): WorldState {
  const provinces = {} as Record<ProvinceId, number>;
  for (const id of PROVINCE_IDS) provinces[id] = PROVINCES[id].baseUnrest;
  const base: WorldState = {
    crime: 35,
    casualties: { pandemicDead: 0, crimeDead: 0, warDead: 0, injured: 0 },
    pandemic: scenarioId === 'pandemia_2020' ? createPandemic('lockdown') : null,
    pandemicEnded: false,
    war: scenarioId === 'malvinas_1982' ? createWar('malvinas') : null,
    warOutcome: null,
    relations: { ...INITIAL_RELATIONS },
    tradeDeals: [],
    provinces,
  };
  const overrides = scenarioId ? SCENARIO_RELATIONS[scenarioId] : undefined;
  return overrides ? adjustRelations(base, overrides) : base;
}

function worldOf(state: GameState): WorldState {
  return state.world ?? createWorld(state.activeScenario);
}

function applyPandemicEffect(world: WorldState, effect: WorldEffect): WorldState {
  let next = world;
  if (effect.startPandemic && !next.pandemic && !next.pandemicEnded) {
    next = { ...next, pandemic: createPandemic(effect.pandemicPolicy ?? 'targeted') };
  }
  if (effect.pandemicPolicy && next.pandemic) {
    next = { ...next, pandemic: { ...next.pandemic, policy: effect.pandemicPolicy } };
  }
  if (effect.vaccineDeal && next.pandemic && !next.pandemic.vaccineSource) {
    next = { ...next, pandemic: { ...next.pandemic, vaccineSource: effect.vaccineDeal } };
  }
  return next;
}

export function applyWorldEffect(state: GameState, effect: WorldEffect | undefined): GameState {
  if (!effect) return state;
  let world = applyPandemicEffect(worldOf(state), effect);
  world = shiftWarProgress(
    applyWarAction(world, effect.warAction, effect.troopsDelta),
    effect.warProgressDelta,
  );
  if (effect.crimeDelta) world = { ...world, crime: clamp(world.crime + effect.crimeDelta, 0, 100) };
  if (effect.injuredDelta) {
    world = {
      ...world,
      casualties: { ...world.casualties, injured: world.casualties.injured + effect.injuredDelta },
    };
  }
  if (effect.relationDeltas) world = adjustRelations(world, effect.relationDeltas);
  if (effect.tradeDeal) world = signTradeDeal(world, effect.tradeDeal);
  if (effect.provinceUnrestDelta) world = adjustProvinces(world, effect.provinceUnrestDelta);
  return { ...state, world };
}

export function tickWorld(state: GameState): GameState {
  const rng = createRng(state.seed + state.turn * 31);
  let s: GameState = { ...state, world: worldOf(state) };
  s = tickDiplomacy(s);
  s = tickPandemic(s, rng);
  s = tickWar(s, rng);
  s = tickCrime(s);
  return tickProvinces(s);
}

const FLAG_CONDITIONS: Record<string, (w: WorldState) => boolean> = {
  pandemic: (w) => w.pandemic !== null,
  noPandemic: (w) => w.pandemic === null && !w.pandemicEnded,
  war: (w) => w.war !== null,
  noWar: (w) => w.war === null,
  highCrime: (w) => w.crime > HIGH_CRIME,
};

const KEYED_CONDITIONS: Record<string, (w: WorldState, id: string) => boolean> = {
  unrest: (w, id) => w.provinces[id as ProvinceId] > PROVINCE_UNREST_CARDS,
  deal: (w, id) => w.tradeDeals.includes(id as CountryId),
  noDeal: (w, id) => !w.tradeDeals.includes(id as CountryId),
  ally: (w, id) => w.relations[id as CountryId] >= ALLY_RELATION,
  hostile: (w, id) => w.relations[id as CountryId] <= HOSTILE_RELATION,
};

export function meetsWorldCondition(world: WorldState | undefined, condition: WorldCondition): boolean {
  const w = world ?? createWorld();
  const flag = FLAG_CONDITIONS[condition];
  if (flag) return flag(w);
  const [kind, id] = condition.split(':') as [string, string];
  return KEYED_CONDITIONS[kind]?.(w, id) ?? false;
}

export interface PopulationSummary {
  healthy: number;
  infected: number;
  dead: number;
  injured: number;
}

export function populationSummary(world: WorldState): PopulationSummary {
  const { pandemicDead, crimeDead, warDead, injured } = world.casualties;
  const dead = pandemicDead + crimeDead + warDead;
  const infected = world.pandemic?.infected ?? 0;
  return { healthy: Math.max(0, POPULATION - dead - infected - injured), infected, dead, injured };
}
