import { applyEffect } from '../effects.js';
import type { ConquestState } from '../types.js';
import { isAbroadCard } from './abroad/state.js';
import { WORLD_CARDS, answerCost, currentWorldCard } from './cards/index.js';
import type { WorldOption } from './cards/types.js';
import type { WorldError } from './errors.js';
import { nearestProvince } from './grid.js';
import { updateWorld } from './state.js';

interface Bound {
  min: number;
  max: number;
  /** What a point is worth to the player; negative when less of it is better. */
  worth: number;
}

/** What an answer in the player's own words can change, no better than a good answer of a card. */
export const OWN_EFFECT_BOUNDS = {
  funds: { min: -20, max: 9, worth: 1 },
  renown: { min: -8, max: 7, worth: 1 },
  security: { min: -10, max: 6, worth: 1 },
  support: { min: -5, max: 4, worth: 1.5 },
  unrest: { min: -6, max: 8, worth: -1 },
  heat: { min: -12, max: 12, worth: -1 },
} as const satisfies Record<string, Bound>;

export type OwnEffectKey = keyof typeof OWN_EFFECT_BOUNDS;
export type OwnEffect = Partial<Record<OwnEffectKey, number>>;
export const OWN_EFFECT_KEYS = Object.keys(OWN_EFFECT_BOUNDS) as OwnEffectKey[];

const MAX_GAIN = 12;
const GAIN_PER_COST = 1.5;

type Entry = readonly [OwnEffectKey, number];

const valueOf = ([key, amount]: Entry): number => amount * OWN_EFFECT_BOUNDS[key].worth;

/** Keeps an untrusted amount in range; nobody pays with what they do not have. */
function boundAmount(key: OwnEffectKey, raw: unknown, held = Infinity): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  const { min, max } = OWN_EFFECT_BOUNDS[key];
  return Math.trunc(Math.min(max, Math.max(min, -held, raw)));
}

/** Rebuilds an untrusted effect from known keys and small numbers, with every gain paid by a cost. */
export function boundOwnEffect(raw: Readonly<Record<string, unknown>>, held: OwnEffect = {}): OwnEffect {
  const entries = OWN_EFFECT_KEYS.map((key): Entry => [key, boundAmount(key, raw[key], held[key])]);
  const gain = entries.reduce((sum, entry) => sum + Math.max(0, valueOf(entry)), 0);
  const cost = entries.reduce((sum, entry) => sum + Math.max(0, -valueOf(entry)), 0);
  const share = gain ? Math.min(1, Math.min(MAX_GAIN, cost * GAIN_PER_COST) / gain) : 1;
  const paid = entries.map((entry): Entry => {
    const [key, amount] = entry;
    return [key, valueOf(entry) > 0 ? Math.trunc(amount * share) : amount];
  });
  return Object.fromEntries(paid.filter(([, amount]) => amount));
}

/** The harm of an untrusted effect, bounded and without any of its gains. */
export function harmOfOwnEffect(raw: Readonly<Record<string, unknown>>): OwnEffect {
  const harm = OWN_EFFECT_KEYS.filter((key) => valueOf([key, boundAmount(key, raw[key])]) < 0);
  return boundOwnEffect(Object.fromEntries(harm.map((key) => [key, raw[key]])));
}

/** The bounded effect as this player would feel it: without a party there are no votes to win or lose. */
export function ownEffectFor({ player }: ConquestState, raw: Readonly<Record<string, unknown>>): OwnEffect {
  const { funds, renown, security, party } = player;
  const felt = party ? raw : { ...raw, support: 0 };
  return boundOwnEffect(felt, { funds, renown, security });
}

const isPlain = ({ apply, sends, tension, atom, jail, abroad }: WorldOption): boolean =>
  !apply && !sends && !tension && !atom && !jail && !abroad;

const OPEN_CARDS: ReadonlySet<string> = new Set(
  WORLD_CARDS.filter(({ id, options }) => !isAbroadCard(id) && options.some(isPlain)).map(({ id }) => id),
);

/** Whether a card can be answered in other words; bombs, robberies, wars and votes only end in their own ways. */
export const takesOwnAnswer = (cardId: string): boolean => OPEN_CARDS.has(cardId);

export function ownAnswerError(state: ConquestState): WorldError | null {
  const card = currentWorldCard(state);
  if (!card) return 'no_card';
  if (!takesOwnAnswer(card.id)) return 'bad_choice';
  return state.actionPoints < answerCost(card.id) ? 'no_action_points' : null;
}

/** Answers the card on the table with what the player thought of. */
export function answerInOwnWords(state: ConquestState, effect: OwnEffect): ConquestState {
  const { cell } = currentWorldCard(state)!;
  const cleared = updateWorld(state, { cards: state.world!.cards.slice(1) });
  return applyEffect(cleared, nearestProvince(cell), ownEffectFor(state, effect));
}
