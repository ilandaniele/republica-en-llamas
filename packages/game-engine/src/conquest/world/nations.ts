import { byText, clamp } from '../../utils.js';
import type { ConquestState } from '../types.js';
import { existsBy } from '../scenarios.js';
import { FOUNDED_ROWS, NATION_ROWS } from './nationsData.js';
import { updateWorld } from './state.js';
import type { Faith, NationTies } from './types.js';

export type Lean = 'west' | 'east' | 'south';

export interface Nation {
  /** ISO 3166 code in lower case: the web names it in the player's language. */
  id: string;
  lon: number;
  lat: number;
  power: number;
  faith: Faith;
  lean: Lean;
}

const FAITH_MARKS: Record<string, Faith> = {
  c: 'catholic',
  e: 'evangelical',
  m: 'muslim',
  j: 'jewish',
  o: 'other',
  n: 'none',
};
const LEAN_MARKS: Record<string, Lean> = { w: 'west', e: 'east', s: 'south' };

export const NATIONS: readonly Nation[] = NATION_ROWS.trim()
  .split(/[|\n]/)
  .map((row) => {
    const [id, lon, lat, power, faith, lean] = row.split(' ');
    return {
      id: id!,
      lon: Number(lon),
      lat: Number(lat),
      power: Number(power),
      faith: FAITH_MARKS[faith!]!,
      lean: LEAN_MARKS[lean!]!,
    };
  });

const BY_ID = new Map(NATIONS.map((nation) => [nation.id, nation]));
export const isNation = (value: unknown): value is string => typeof value === 'string' && BY_ID.has(value);
export const nationOf = (id: string): Nation => BY_ID.get(id)!;

const FOUNDED: ReadonlyMap<string, number> = new Map(
  FOUNDED_ROWS.trim()
    .split(/[|\n]/)
    .flatMap((row) => {
      const [year, ...ids] = row.split(' ');
      return ids.map((id): [string, number] => [id, Number(year)]);
    }),
);

/** The countries there are when the game takes place. */
export const nationsNow = (state: Pick<ConquestState, 'turn' | 'scenarioId'>): readonly Nation[] =>
  state.scenarioId ? NATIONS.filter(({ id }) => existsBy(state, FOUNDED.get(id) ?? 0)) : NATIONS;

export const WAR_RUNG = 7;
/** The rungs a conflict climbs one at a time. */
export const RUNGS = [
  'calm',
  'complaint',
  'protest',
  'sanctions',
  'expulsion',
  'ultimatum',
  'clashes',
  'war',
] as const;
export type Rung = (typeof RUNGS)[number];

/** The region Argentina trades and argues with the most. */
const CLOSE_NATIONS: Record<string, number> = {
  br: 25,
  cl: 20,
  uy: 30,
  py: 22,
  bo: 15,
  us: 8,
  cn: 8,
  es: 18,
  it: 18,
};

const startingTies = (id: string): NationTies => ({
  relation: CLOSE_NATIONS[id] ?? 0,
  tension: 0,
  treaties: [],
});

/** Where a country stands with Argentina; the ones without a history start neutral. */
export const tiesWith = (state: ConquestState, id: string): NationTies =>
  state.world!.nations[id] ?? startingTies(id);

export function changeTies(
  state: ConquestState,
  id: string,
  change: (ties: NationTies) => Partial<NationTies>,
): ConquestState {
  const ties = tiesWith(state, id);
  const next = { ...ties, ...change(ties) };
  const bounded = {
    ...next,
    relation: clamp(Math.round(next.relation), -100, 100),
    tension: clamp(next.tension, 0, WAR_RUNG),
  };
  return updateWorld(state, { nations: { ...state.world!.nations, [id]: bounded } });
}

export const warmTo = (state: ConquestState, id: string, delta: number): ConquestState =>
  changeTies(state, id, ({ relation }) => ({ relation: relation + delta }));

export const withTreaty = (state: ConquestState, treaty: NationTies['treaties'][number]): string[] =>
  Object.keys(state.world!.nations).filter((id) => state.world!.nations[id]!.treaties.includes(treaty));

/** Every country at a rung or above, the hottest first. */
export const tenseNations = (state: ConquestState, rung: number): string[] =>
  Object.entries(state.world!.nations)
    .filter(([, { tension }]) => tension >= rung)
    .sort((a, b) => b[1].tension - a[1].tension || byText(a[0], b[0]))
    .map(([id]) => id);
