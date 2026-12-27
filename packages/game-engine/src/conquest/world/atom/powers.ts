import type { ConquestState } from '../../types.js';
import { existsBy } from '../../scenarios.js';
import { stepRng } from '../../support.js';
import { nationOf, nationsNow } from '../nations.js';
import { logWorld } from '../state.js';
import { atomOf, shiftAtom, updateAtom } from './state.js';

/** The countries known to have nuclear weapons, and since when. */
const FIRST_BOMB: Record<string, number> = {
  us: 1945,
  ru: 1949,
  cn: 1964,
  fr: 1960,
  gb: 1952,
  in: 1974,
  pk: 1998,
  il: 1967,
  kp: 2006,
};
export const NUCLEAR_POWERS: readonly string[] = Object.keys(FIRST_BOMB);
/** Before this one there is nothing to copy. */
const FIRST_COPY = 1949;

const MAX_NEWCOMERS = 5;
const ABLE_POWER = 5;
const BASE_CHANCE = 0.004;

/** Every country that has the bomb today. */
export const armedNations = (state: ConquestState): string[] => [
  ...new Set([
    ...NUCLEAR_POWERS.filter((id) => existsBy(state, FIRST_BOMB[id]!)),
    ...atomOf(state).newcomers,
  ]),
];

export const isArmed = (state: ConquestState, nation: string): boolean =>
  armedNations(state).includes(nation);

/** The armed ones that still have someone to give the order. */
export const ableNations = (state: ConquestState): string[] =>
  armedNations(state).filter((id) => !atomOf(state).lost.includes(id));

/** Frightened countries build their own: any with the industry for it may be the next one. */
export function spreadBomb(state: ConquestState): ConquestState {
  const { newcomers, alarm, lost } = atomOf(state);
  const [rng, rolled] = stepRng(state);
  if (!existsBy(state, FIRST_COPY) || newcomers.length >= MAX_NEWCOMERS || rng() > BASE_CHANCE + alarm / 4000)
    return rolled;
  const able = nationsNow(state).filter(
    ({ id, power }) => power >= ABLE_POWER && !isArmed(state, id) && !lost.includes(id),
  );
  const { id } = able[Math.floor(rng() * able.length)]!;
  const armed = updateAtom(rolled, { newcomers: [...newcomers, id] });
  return logWorld(shiftAtom(armed, { alarm: 8 }), 'nation_armed', { nation: id });
}

export const areRivals = (a: string, b: string): boolean => a !== b && nationOf(a).lean !== nationOf(b).lean;
