import type { ConquestState } from '../../types.js';
import { stepRng } from '../../support.js';
import { NATIONS, nationOf } from '../nations.js';
import { logWorld } from '../state.js';
import { atomOf, shiftAtom, updateAtom } from './state.js';

/** The countries known to have nuclear weapons. */
export const NUCLEAR_POWERS: readonly string[] = ['us', 'ru', 'cn', 'fr', 'gb', 'in', 'pk', 'il', 'kp'];

const MAX_NEWCOMERS = 5;
const ABLE_POWER = 5;
const BASE_CHANCE = 0.004;

/** Every country that has the bomb today. */
export const armedNations = (state: ConquestState): string[] => [
  ...NUCLEAR_POWERS,
  ...atomOf(state).newcomers,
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
  if (newcomers.length >= MAX_NEWCOMERS || rng() > BASE_CHANCE + alarm / 4000) return rolled;
  const able = NATIONS.filter(
    ({ id, power }) => power >= ABLE_POWER && !isArmed(state, id) && !lost.includes(id),
  );
  const { id } = able[Math.floor(rng() * able.length)]!;
  const armed = updateAtom(rolled, { newcomers: [...newcomers, id] });
  return logWorld(shiftAtom(armed, { alarm: 8 }), 'nation_armed', { nation: id });
}

export const areRivals = (a: string, b: string): boolean => a !== b && nationOf(a).lean !== nationOf(b).lean;
