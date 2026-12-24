import { clamp } from '../../utils.js';
import { CONQUEST_PROVINCE_IDS } from '../constants.js';
import { shiftNation } from '../economy.js';
import { withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { NATIONS, tiesWith, warmTo } from './nations.js';
import { logWorld, updateWorld } from './state.js';
import type { Faith } from './types.js';

export const FAITHS: readonly Faith[] = ['catholic', 'evangelical', 'muslim', 'jewish', 'other', 'none'];
/** The ones a state can make official; having none is the secular state. */
export const CREEDS: readonly Faith[] = FAITHS.filter((faith) => faith !== 'none');

type Shares = Record<Faith, number>;

const NATIONAL: Shares = { catholic: 60, evangelical: 14, muslim: 2, jewish: 1, other: 4, none: 19 };
/** Where the country differs from its average. */
const REGIONAL: Record<string, Partial<Shares>> = {
  '02': { catholic: 48, evangelical: 7, muslim: 3, jewish: 6, other: 6, none: 30 },
  '06': { catholic: 56, evangelical: 17, muslim: 3, jewish: 1, other: 4, none: 19 },
  '10': { catholic: 82, evangelical: 7, muslim: 2, jewish: 0, other: 2, none: 7 },
  '18': { catholic: 72, evangelical: 16, muslim: 1, jewish: 0, other: 3, none: 8 },
  '22': { catholic: 56, evangelical: 28, muslim: 1, jewish: 0, other: 5, none: 10 },
  '34': { catholic: 56, evangelical: 29, muslim: 1, jewish: 0, other: 5, none: 9 },
  '46': { catholic: 80, evangelical: 7, muslim: 3, jewish: 0, other: 2, none: 8 },
  '54': { catholic: 58, evangelical: 26, muslim: 2, jewish: 0, other: 5, none: 9 },
  '58': { catholic: 46, evangelical: 24, muslim: 1, jewish: 1, other: 4, none: 24 },
  '86': { catholic: 82, evangelical: 9, muslim: 2, jewish: 0, other: 1, none: 6 },
  '90': { catholic: 76, evangelical: 10, muslim: 3, jewish: 1, other: 1, none: 9 },
};

export const startingFaiths = (): Record<string, Shares> =>
  Object.fromEntries(CONQUEST_PROVINCE_IDS.map((id) => [id, { ...NATIONAL, ...REGIONAL[id] }]));

const tenths = (value: number) => Math.round(value * 10) / 10;

/** Moves one community in a province; the others give way in proportion and the total stays at 100. */
export function growFaith(
  state: ConquestState,
  province: string,
  faith: Faith,
  points: number,
): ConquestState {
  const shares = state.world!.faiths[province]!;
  const target = clamp(shares[faith] + points, 0, 95);
  const scale = (100 - target) / Math.max(1, 100 - shares[faith]);
  const next = Object.fromEntries(
    FAITHS.map((id) => [id, tenths(id === faith ? target : shares[id] * scale)]),
  ) as Shares;
  const largest = FAITHS.reduce((most, id) => (next[id] > next[most] ? id : most));
  next[largest] = tenths(next[largest] + 100 - FAITHS.reduce((sum, id) => sum + next[id], 0));
  return updateWorld(state, { faiths: { ...state.world!.faiths, [province]: next } });
}

export const growFaithEverywhere = (state: ConquestState, faith: Faith, points: number): ConquestState =>
  CONQUEST_PROVINCE_IDS.reduce((next, id) => growFaith(next, id, faith, points), state);

/** Share of the whole country, by voters. */
export function nationalFaith(state: ConquestState, faith: Faith): number {
  const provinces = Object.values(state.provinces);
  const voters = provinces.reduce((sum, { weight }) => sum + weight, 0);
  return (
    provinces.reduce((sum, { id, weight }) => sum + state.world!.faiths[id]![faith] * weight, 0) / voters
  );
}

/** Unrest a change of official religion brings to a province: those left out protest, those it honours cheer. */
export function faithShock(state: ConquestState, province: string, official: Faith | null): number {
  const shares = state.world!.faiths[province]!;
  if (official === null) return Math.round(shares[state.world!.official ?? 'none'] / 20 - 2);
  return Math.round((100 - shares[official]) / 7 - shares[official] / 12);
}

/** The state adopts a religion, or none. Everyone feels it, at home and abroad. */
export function setOfficialFaith(state: ConquestState, official: Faith | null): ConquestState {
  const shaken = CONQUEST_PROVINCE_IDS.reduce(
    (next, id) =>
      withProvince(next, id, (p) => ({ unrest: clamp(p.unrest + faithShock(state, id, official), 0, 100) })),
    state,
  );
  const abroad = NATIONS.filter(({ id, power }) => power >= 5 || state.world!.nations[id]).reduce(
    (next, { id, faith }) =>
      official ? warmTo(next, id, faith === official ? 10 : -3) : warmTo(next, id, 2),
    shaken,
  );
  const approval = official ? Math.round(nationalFaith(state, official) / 10 - 5) : 1;
  const adopted = updateWorld(shiftNation(abroad, { approval }), { official });
  return logWorld(
    adopted,
    official ? 'faith_official' : 'faith_secular',
    official ? { faith: official } : {},
  );
}

const OFFICIAL_GROWTH = 0.6;
const SECULAR_DRIFT = 0.15;

/** Communities move slowly on their own; an official religion keeps winning people. */
export function runFaiths(state: ConquestState): ConquestState {
  const { official } = state.world!;
  return official
    ? growFaithEverywhere(state, official, OFFICIAL_GROWTH)
    : growFaithEverywhere(state, 'none', SECULAR_DRIFT);
}

/** Countries that share the official religion treat Argentina better. */
export const isKindredNation = (state: ConquestState, nation: string): boolean =>
  tiesWith(state, nation).relation >= 0 &&
  NATIONS.find(({ id }) => id === nation)!.faith === state.world!.official;
