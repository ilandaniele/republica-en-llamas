import { nationalEconomy, shiftNation } from '../economy.js';
import { existsBy } from '../scenarios.js';
import type { ConquestState, NationalEffect } from '../types.js';
import { logWorld, updateWorld } from './state.js';
import { withTreaty } from './nations.js';
import type { FieldUnitType, TechBranch } from './types.js';

export interface Technology {
  id: string;
  branch: TechBranch;
  /** Column of the tree, from 0. */
  tier: number;
  cost: number;
  needs: readonly string[];
  /** Units it lets the state raise. */
  unlocks?: readonly FieldUnitType[];
  /** What it does to the country every turn from then on. */
  perTurn?: NationalEffect;
  /** What it does to the country the day it is finished. */
  once?: NationalEffect;
}

const tech = (
  id: string,
  branch: TechBranch,
  tier: number,
  needs: readonly string[] = [],
  extra: Partial<Technology> = {},
): Technology => ({ id, branch, tier, cost: 14 + tier * 8, needs, ...extra });

/** Five branches; a few inventions need work done in another one. */
export const TECHNOLOGIES: readonly Technology[] = [
  tech('logistics', 'defense', 0),
  tech('professional_army', 'defense', 1, ['logistics']),
  tech('naval_yards', 'defense', 1, ['logistics'], { unlocks: ['submarine'] }),
  tech('smart_artillery', 'defense', 2, ['professional_army']),
  tech('drones', 'defense', 2, ['professional_army', 'electronics'], { unlocks: ['drone'] }),
  tech('swarms', 'defense', 3, ['drones', 'artificial_intelligence'], { unlocks: ['swarm'] }),

  tech('railways', 'economy', 0, [], { once: { unemployment: -1 } }),
  tech('agro_biotech', 'economy', 1, ['railways'], { perTurn: { dollar: -0.5 } }),
  tech('gas_pipeline', 'economy', 1, ['railways'], { perTurn: { inflation: -0.4 } }),
  tech('lithium_batteries', 'economy', 2, ['agro_biotech'], { perTurn: { dollar: -0.7 } }),
  tech('nuclear_power', 'economy', 2, ['gas_pipeline', 'electronics'], { perTurn: { inflation: -0.6 } }),
  tech('high_tech_exports', 'economy', 3, ['lithium_batteries', 'artificial_intelligence'], {
    perTurn: { dollar: -0.8, unemployment: -0.2 },
  }),

  tech('digital_state', 'state', 0, [], { once: { deficit: -1 } }),
  tech('community_police', 'state', 1, ['digital_state'], { perTurn: { unrest: -0.3 } }),
  tech('open_records', 'state', 1, ['digital_state'], { once: { approval: 4 } }),
  tech('diplomatic_corps', 'state', 2, ['open_records']),
  tech('universal_health', 'state', 2, ['community_police'], {
    perTurn: { unrest: -0.4 },
    once: { deficit: 1 },
  }),
  tech('federal_pact', 'state', 3, ['diplomatic_corps', 'universal_health'], { perTurn: { unrest: -0.5 } }),

  tech('public_universities', 'science', 0),
  tech('electronics', 'science', 1, ['public_universities']),
  tech('vaccines', 'science', 1, ['public_universities'], { once: { approval: 5 } }),
  tech('satellites', 'science', 2, ['electronics']),
  tech('artificial_intelligence', 'science', 2, ['electronics']),
  tech('space_program', 'science', 3, ['satellites'], { once: { approval: 8, markets: 5 } }),
  tech('uranium_mining', 'atomic', 0, [], { cost: 26, once: { approval: -1, markets: 2 } }),
  tech('civil_defense', 'atomic', 0, ['digital_state'], { cost: 24 }),
  tech('enrichment', 'atomic', 1, ['uranium_mining'], { cost: 48 }),
  tech('radiation_medicine', 'atomic', 1, ['civil_defense', 'vaccines'], { cost: 34 }),
  tech('warhead_design', 'atomic', 2, ['enrichment', 'electronics'], { cost: 66 }),
  tech('missile_shield', 'atomic', 2, ['civil_defense', 'satellites'], { cost: 60 }),
  tech('ballistic_missiles', 'atomic', 3, ['enrichment', 'missile_shield'], { cost: 74 }),
  tech('winter_crops', 'atomic', 3, ['radiation_medicine', 'agro_biotech'], { cost: 52 }),
];

/** The year each invention first existed somewhere; the rest were already there in the oldest era. */
export const INVENTED: Readonly<Record<string, number>> = {
  smart_artillery: 1975,
  drones: 1995,
  swarms: 2015,
  agro_biotech: 1996,
  lithium_batteries: 1991,
  nuclear_power: 1951,
  high_tech_exports: 1985,
  digital_state: 1995,
  electronics: 1947,
  satellites: 1957,
  artificial_intelligence: 2012,
  space_program: 1961,
  uranium_mining: 1945,
  civil_defense: 1936,
  enrichment: 1945,
  radiation_medicine: 1950,
  warhead_design: 1945,
  missile_shield: 1962,
  ballistic_missiles: 1957,
  winter_crops: 1983,
};

const BY_ID = new Map(TECHNOLOGIES.map((technology) => [technology.id, technology]));
export const isTechnology = (value: unknown): value is string =>
  typeof value === 'string' && BY_ID.has(value);
export const technologyOf = (id: string): Technology => BY_ID.get(id)!;

export const hasTech = (state: ConquestState, id: string): boolean => state.world!.research.done.includes(id);

export const isInvented = (state: ConquestState, id: string): boolean => existsBy(state, INVENTED[id] ?? 0);

/** Whether a need is met: nobody waits for something the world has not invented. */
const isMet = (state: ConquestState, need: string): boolean =>
  hasTech(state, need) || !isInvented(state, need);

/** What can be researched next: not done yet and with everything it needs. */
export const openTechnologies = (state: ConquestState): Technology[] =>
  TECHNOLOGIES.filter(
    ({ id, needs }) =>
      !hasTech(state, id) && isInvented(state, id) && needs.every((need) => isMet(state, need)),
  );

const BASE_SCIENCE = 5;
const SCIENCE_PER_TRADE_PARTNER = 0.5;
const MAX_PARTNER_SCIENCE = 3;

/** Science the country makes in a turn. */
export function scienceIncome(state: ConquestState): number {
  const schools = (hasTech(state, 'public_universities') ? 2 : 0) + (hasTech(state, 'electronics') ? 1 : 0);
  const labs = hasTech(state, 'artificial_intelligence') ? 2 : 0;
  const partners = Math.min(
    MAX_PARTNER_SCIENCE,
    withTreaty(state, 'trade').length * SCIENCE_PER_TRADE_PARTNER,
  );
  return BASE_SCIENCE + schools + labs + partners;
}

export function addScience(state: ConquestState, amount: number): ConquestState {
  const { research } = state.world!;
  return updateWorld(state, { research: { ...research, progress: research.progress + amount } });
}

/** Turns left for the current project at today's pace, or null with none. */
export function turnsToFinish(state: ConquestState): number | null {
  const { current, progress } = state.world!.research;
  if (!current) return null;
  return Math.max(1, Math.ceil((technologyOf(current).cost - progress) / scienceIncome(state)));
}

export const chooseTechnology = (state: ConquestState, id: string): ConquestState =>
  updateWorld(state, { research: { ...state.world!.research, current: id } });

function complete(state: ConquestState, id: string): ConquestState {
  const { research } = state.world!;
  const { cost, once } = technologyOf(id);
  const finished = updateWorld(state, {
    research: { done: [...research.done, id], current: null, progress: research.progress - cost },
  });
  return logWorld(once ? shiftNation(finished, once) : finished, 'tech_done', { tech: id });
}

/** A turn in the laboratories, and what past inventions keep giving. */
/** How good progress alone can make things: past that, laboratories have nothing left to fix. */
const COMFORT = { inflation: 8, dollar: 42, unemployment: 5, unrest: 18 } as const;

const averageUnrest = ({ provinces }: ConquestState): number => {
  const all = Object.values(provinces);
  return all.reduce((sum, { unrest }) => sum + unrest, 0) / all.length;
};

/** What a finished technology still improves in a country that is already doing well. */
function benefitNow(state: ConquestState, perTurn: NationalEffect): NationalEffect {
  const now = { ...nationalEconomy(state), unrest: averageUnrest(state) };
  const isDone = (key: string) =>
    (now[key as keyof typeof COMFORT] ?? 0) <= COMFORT[key as keyof typeof COMFORT];
  return Object.fromEntries(Object.entries(perTurn).filter(([key]) => !isDone(key)));
}

export function runResearch(state: ConquestState): ConquestState {
  const studied = addScience(state, state.world!.research.current ? scienceIncome(state) : 0);
  const { current, progress, done } = studied.world!.research;
  const enjoyed = done.reduce((next, id) => {
    const { perTurn } = technologyOf(id);
    return perTurn ? shiftNation(next, benefitNow(next, perTurn)) : next;
  }, studied);
  return current && progress >= technologyOf(current).cost ? complete(enjoyed, current) : enjoyed;
}
