import { clamp } from '../utils.js';
import { countryStress, nationalEconomy } from './economy.js';
import type { ConquestOffice, ConquestProvince, ConquestState } from './types.js';
import { isHeroAbroad } from './world/abroad/state.js';
import { inForce } from './world/decrees.js';
import { nearestProvince } from './world/grid.js';
import { gripIn } from './world/grip.js';
import { zonesOf } from './world/group.js';
import { unitsOf } from './world/state.js';
import { hasTech } from './world/tech.js';

export type CrimeLevel = 'low' | 'medium' | 'high' | 'extreme';

/** From how much crime each level starts, the worst first. */
const CRIME_LADDER: readonly (readonly [CrimeLevel, number])[] = [
  ['extreme', 70],
  ['high', 52],
  ['medium', 35],
  ['low', 0],
];

const BASE_CRIME = 22;
const CALM_JOBLESS = 7;
const LAWLESS = 18;
const WARTIME = 6;
const GANGLAND = 9;
const CRIME_PER_GRIP = 3;
const PATROL_RELIEF = 7;
const MAX_PATROL_RELIEF = 21;
const MAX_STATION_RELIEF = 8;
const CURFEW_RELIEF = 14;
const COMMUNITY_RELIEF = 7;

/** Whether an armed organisation lives off some place of the province. */
const isGangland = (state: ConquestState, id: string): boolean =>
  !!state.world &&
  [...zonesOf(state, 'resistance'), ...zonesOf(state, 'rebels')].some((cell) => nearestProvince(cell) === id);

/** What the gangs add: the most where one rules, some where they only sell on the corners. */
const gangCrime = (state: ConquestState, id: string): number =>
  isGangland(state, id)
    ? GANGLAND
    : Math.max(gripIn(state.world?.group, id), gripIn(state.world?.rival, id)) * CRIME_PER_GRIP;

/** Hungry, angry and jobless places are the dangerous ones; a big city a bit more. */
function crimePressure(state: ConquestState, { id, unrest, weight, force }: ConquestProvince): number {
  const jobless = nationalEconomy(state)?.unemployment ?? CALM_JOBLESS;
  return (
    BASE_CRIME +
    unrest * 0.6 +
    countryStress(state) * 0.35 +
    Math.max(0, jobless - CALM_JOBLESS) * 1.6 +
    Math.min(8, weight / 12) +
    (force === 'state' ? 0 : LAWLESS) +
    gangCrime(state, id) +
    (state.warMode ? WARTIME : 0)
  );
}

/** What the police stations, the patrols on the map and the government's orders take away. */
function policing(state: ConquestState, { id, units }: ConquestProvince): number {
  const stations = Math.min(MAX_STATION_RELIEF, (units?.police ?? 0) * 2);
  if (!state.world) return stations;
  const patrols = unitsOf(state, 'state').filter(
    ({ type, cell }) => (type === 'police' || type === 'gendarmerie') && nearestProvince(cell) === id,
  ).length;
  return (
    stations +
    Math.min(MAX_PATROL_RELIEF, patrols * PATROL_RELIEF) +
    (inForce(state, 'curfew') ? CURFEW_RELIEF : 0) +
    (hasTech(state, 'community_police') ? COMMUNITY_RELIEF : 0)
  );
}

/** How dangerous a province is to walk in, 0 to 100. */
export function provinceCrime(state: ConquestState, id: string): number {
  const province = state.provinces[id]!;
  return Math.round(clamp(crimePressure(state, province) - policing(state, province), 0, 100));
}

/** What the country averages, each province by its people. */
function nationalAverage(state: ConquestState, reading: (province: ConquestProvince) => number): number {
  const provinces = Object.values(state.provinces);
  const people = provinces.reduce((sum, { weight }) => sum + weight, 0);
  return Math.round(
    provinces.reduce((sum, province) => sum + reading(province) * province.weight, 0) / people,
  );
}

/** How dangerous the country is. */
export const nationalCrime = (state: ConquestState): number =>
  nationalAverage(state, ({ id }) => provinceCrime(state, id));

/** How angry the country is. */
export const nationalUnrest = (state: ConquestState): number =>
  nationalAverage(state, ({ unrest }) => unrest);

export const crimeLevel = (crime: number): CrimeLevel => CRIME_LADDER.find(([, from]) => crime >= from)![0];

/** Bodyguards and official cars keep thieves away from whoever is high up. */
const REACH: Record<ConquestOffice, number> = {
  civilian: 1,
  concejal: 1,
  intendente: 0.6,
  diputado: 0.5,
  senador: 0.5,
  gobernador: 0.25,
  presidente: 0,
};
const SAFE_CRIME = 22;
const MAX_ROBBERY_CHANCE = 0.5;

/** Crime where the player is standing. */
export const crimeAround = (state: ConquestState): number =>
  provinceCrime(state, state.world ? nearestProvince(state.world.hero.cell) : state.player.home);

/** Chance that somebody robs the player this turn. */
export function robberyChance(state: ConquestState): number {
  const { player, world } = state;
  if (!world || world.outlaw || world.jail || player.status !== 'active') return 0;
  if (isHeroAbroad(state)) return 0;
  const danger = clamp((crimeAround(state) - SAFE_CRIME) / (100 - SAFE_CRIME), 0, 1);
  return MAX_ROBBERY_CHANCE * danger ** 1.2 * (1 - player.security / 160) * REACH[player.office];
}
