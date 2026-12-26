import { describe, expect, it } from 'vitest';
import { ALL_CARDS, applyChoice, createRng, getCard, initGame, recollect } from '../index.js';
import { drawCard, eligibleCards } from '../events/index.js';
import type { Choice, ChoiceEffect, EventCard, GameState, NumericEffectKey } from '../types.js';

const LOWER_IS_BETTER: readonly string[] = ['inflationDelta', 'deficitDelta', 'emergencyDecreeDelta'];
const gain = (effects: ChoiceEffect, key: string) =>
  (effects[key as NumericEffectKey] ?? 0) * (LOWER_IS_BETTER.includes(key) ? -1 : 1);

function beats(better: Choice, worse: Choice): boolean {
  const keys = [...new Set([...Object.keys(better.effects), ...Object.keys(worse.effects)])];
  const differences = keys.map((key) => gain(better.effects, key) - gain(worse.effects, key));
  return differences.every((d) => d >= 0) && differences.some((d) => d > 0);
}

const isComparable = ({ effects, instantGameOver }: Choice) => !effects.world && !instantGameOver;
const pointlessChoices = ({ id, choices }: EventCard) =>
  choices
    .filter(isComparable)
    .filter((choice) => choices.some((other) => isComparable(other) && beats(other, choice)))
    .map((choice) => `${id}: ${choice.id}`);

const at = (state: GameState, turn: number): GameState => ({ ...state, turn });
const start = () => initGame('normal', 7, 'es', undefined, 'milei');
const answer = (cardId: string, choice: number, turn = 5) =>
  at(applyChoice(at(start(), turn), cardId, choice), turn + 4);
const canDraw = (state: GameState, id: string) => eligibleCards(state).some((card) => card.id === id);

describe('every answer is worth something', () => {
  it('has no answer that another one beats in everything', () => {
    const cards = ALL_CARDS.filter((card) => !card.isLaw && !card.careerOffice);
    expect(cards.flatMap(pointlessChoices)).toEqual([]);
  });
});

describe('continuations remember the earlier answer', () => {
  it('tells what was answered and how it was taken', () => {
    const received = recollect(answer('char_sind_001', 0), getCard('char_sind_002'));
    const dismissed = recollect(answer('char_sind_001', 1), getCard('char_sind_002'));
    expect(received).toMatchObject({ choiceKey: 'event.char_sind_001.choice_a', mood: 'warm' });
    expect(dismissed).toMatchObject({ choiceKey: 'event.char_sind_001.choice_b', mood: 'cold' });
  });

  it('says nothing on a card that continues nothing', () => {
    expect(recollect(start(), getCard('char_sind_001'))).toBeNull();
  });

  it('makes the same answer land better with someone pleased', () => {
    const outcome = (first: number) =>
      applyChoice(answer('char_sind_001', first), 'char_sind_002', 2).history.at(-1)!.effectsApplied;
    expect(outcome(0).popularityDelta! - outcome(1).popularityDelta!).toBe(6);
    expect(outcome(0).stabilityDelta! - outcome(1).stabilityDelta!).toBe(4);
  });

  it('only continues the story the player chose', () => {
    expect(canDraw(answer('char_gob_002', 1), 'eco_chain_002')).toBe(true);
    expect(canDraw(answer('char_gob_002', 0), 'eco_chain_002')).toBe(false);
  });

  it('brings back the people the player already met', () => {
    const met = answer('char_sind_001', 0, 8);
    const rng = createRng(3);
    const draws = Array.from({ length: 600 }, () => drawCard(met, rng).id);
    expect(draws.filter((id) => id === 'char_sind_002').length / draws.length).toBeGreaterThan(0.05);
  });

  it('raises the stakes after going all in', () => {
    const sequel = ALL_CARDS.find(
      (card) => card.requiredPresident === 'milei' && card.requiredChoice?.heavierAfter === 0,
    )!;
    const { cardId } = sequel.requiredChoice!;
    const outcome = (first: number) =>
      applyChoice(answer(cardId, first), sequel.id, 0).history.at(-1)!.effectsApplied;
    const [key, base] = Object.entries(sequel.choices[0]!.effects)[0] as [NumericEffectKey, number];
    expect(outcome(1)[key]).toBe(base);
    expect(outcome(0)[key]).toBeCloseTo(base * 1.25, 1);
  });
});
