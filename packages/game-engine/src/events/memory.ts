import type { ChoiceEffect, EventCard, GameState, NumericEffectKey } from '../types.js';
import { CARD_REGISTRY, previousCardId } from './index.js';

export type Mood = 'warm' | 'cold';

export interface Recollection {
  /** Text of the answer given to the earlier card. */
  choiceKey: string;
  /** How the character who asked back then feels about it. */
  mood: Mood | null;
  /** The earlier answer raised the stakes of this card. */
  isHeavier: boolean;
}

/** How every answer leaves the character who asked. */
const RAPPORT: Record<string, readonly number[]> = {
  char_min_001: [1, -1, 0, 1],
  char_min_002: [1, -1, 1, 0],
  char_sind_001: [1, -1, 1, 1],
  char_sind_002: [1, -1, 1, 0],
  char_per_001: [1, -1, -1, 0],
  char_per_002: [0, -1, -1, 1],
  char_emb_001: [1, -1, 0, 1],
  char_emb_002: [1, -1, 0, 1],
  char_gob_001: [1, -1, 1, 1],
  char_gob_002: [1, -1, 1, 0],
};
const RAPPORT_STEP = 10;
const MOOD_EFFECT = { popularityDelta: 3, stabilityDelta: 2 } as const;
const HEAVIER = 1.25;

export const rapportOf = (cardId: string, choiceIndex: number) =>
  (RAPPORT[cardId]?.[choiceIndex] ?? 0) * RAPPORT_STEP;

function moodOf(state: GameState, characterId: string | undefined): Mood | null {
  const relationship = state.characters.find(({ id }) => id === characterId)?.relationship ?? 0;
  if (!relationship) return null;
  return relationship > 0 ? 'warm' : 'cold';
}

/** What the player answered to the card that leads to this one, and what it changes now. */
export function recollect(state: GameState, card: EventCard): Recollection | null {
  const previous = CARD_REGISTRY.get(previousCardId(card) ?? '');
  const decision = previous && state.history.filter(({ cardId }) => cardId === previous.id).at(-1);
  const choice = decision && previous.choices[decision.choiceIndex];
  if (!choice) return null;
  return {
    choiceKey: choice.textKey,
    mood: moodOf(state, previous.characterId),
    isHeavier: card.requiredChoice?.heavierAfter === decision.choiceIndex,
  };
}

const scale = ({ world, ...effects }: ChoiceEffect): ChoiceEffect => ({
  ...(Object.fromEntries(
    Object.entries(effects).map(([key, value]) => [key, Math.round(value * HEAVIER * 10) / 10]),
  ) as Partial<Record<NumericEffectKey, number>>),
  ...(world && { world }),
});

/** An answer's effects once the earlier one is taken into account. */
export function rememberedEffects(state: GameState, card: EventCard, effects: ChoiceEffect): ChoiceEffect {
  const memory = recollect(state, card);
  if (!memory) return effects;
  const weighed = memory.isHeavier ? scale(effects) : effects;
  if (!memory.mood) return weighed;
  const sign = memory.mood === 'warm' ? 1 : -1;
  return {
    ...weighed,
    popularityDelta: (weighed.popularityDelta ?? 0) + sign * MOOD_EFFECT.popularityDelta,
    stabilityDelta: (weighed.stabilityDelta ?? 0) + sign * MOOD_EFFECT.stabilityDelta,
  };
}
