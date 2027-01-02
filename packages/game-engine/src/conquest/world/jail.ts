import { clamp } from '../../utils.js';
import { convict } from '../life.js';
import { holdsPresidency, syncPresidency } from '../presidency.js';
import type { ConquestState } from '../types.js';
import { capitalCell, nearestProvince } from './grid.js';
import { heroMoves, placeHero } from './hero.js';
import { dealWorldCard, logWorld, updateWorld } from './state.js';
import type { Jail, JailShift } from './types.js';

/** What the other inmates have to think of someone before following them. */
export const RESPECT_TO_LEAD = 35;
/** Released, the first card of the street. */
export const GATE_CARD = 'jail_gate';
const NEWCOMER_RESPECT = 5;
const MAX_SENTENCE = 20;
/** Once behind bars, the police stop looking. */
const HEAT_INSIDE = 15;

export const jailOf = ({ world }: ConquestState): Jail | undefined => world?.jail;
export const isInside = (state: ConquestState): boolean => !!jailOf(state);
export const turnsInside = (state: ConquestState): number =>
  Math.max(0, (jailOf(state)?.until ?? 0) - state.turn);

/** A sentence closes one life and opens another: no office, no ballot, no street. */
export function imprison(state: ConquestState, turns: number): ConquestState {
  const { player, turn } = state;
  const province = nearestProvince(state.world!.hero.cell);
  const sentenced = convict(
    syncPresidency({
      ...state,
      pendingEvent: null,
      player: { ...player, office: 'civilian', candidacy: null, heat: Math.min(player.heat, HEAT_INSIDE) },
    }),
  );
  const jailed = updateWorld(placeHero(sentenced, capitalCell(province)), {
    cards: [],
    jail: { until: turn + turns, respect: NEWCOMER_RESPECT },
  });
  return logWorld(jailed, 'jailed', { province });
}

/** Longer or shorter, a sentence always leaves the current turn inside. */
export function shiftJail(state: ConquestState, { turns = 0, respect = 0 }: JailShift): ConquestState {
  const { jail } = state.world!;
  if (!jail) return state;
  return updateWorld(state, {
    jail: {
      until: clamp(jail.until + turns, state.turn + 1, state.turn + MAX_SENTENCE),
      respect: clamp(jail.respect + respect, 0, 100),
    },
  });
}

export function openGate(state: ConquestState): ConquestState {
  const { jail: _jail, ...world } = state.world!;
  return { ...state, world };
}

/** A new day inside; the last one ends at the gate. */
export function runJail(state: ConquestState): ConquestState {
  if (!isInside(state) || (turnsInside(state) && !holdsPresidency(state))) return state;
  const free = openGate(state);
  const { hero } = free.world!;
  const walking = updateWorld(free, { hero: { ...hero, moves: heroMoves(free) } });
  return dealWorldCard(logWorld(walking, 'released', { province: nearestProvince(hero.cell) }), {
    id: GATE_CARD,
    cell: hero.cell,
  });
}
