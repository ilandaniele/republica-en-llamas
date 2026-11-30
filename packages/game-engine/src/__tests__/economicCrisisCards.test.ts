import { describe, expect, it } from 'vitest';
import { ALL_CARDS } from '../events/index.js';
import { ECONOMIC_CRISIS_CARDS } from '../events/crisis/economic.js';
import { en } from '../i18n/en.js';
import { es } from '../i18n/es.js';

const cardsRequiring = (crisis: string) =>
  ECONOMIC_CRISIS_CARDS.filter((card) => card.requiredCrisis === crisis);

describe('economic crisis cards', () => {
  it('has 8 debtCrisis and 8 hyperinflationSpiral cards', () => {
    expect(ECONOMIC_CRISIS_CARDS).toHaveLength(16);
    expect(cardsRequiring('debtCrisis')).toHaveLength(8);
    expect(cardsRequiring('hyperinflationSpiral')).toHaveLength(8);
  });

  it('registers every card in ALL_CARDS', () => {
    const allIds = new Set(ALL_CARDS.map((card) => card.id));
    for (const card of ECONOMIC_CRISIS_CARDS) {
      expect(allIds.has(card.id), card.id).toBe(true);
    }
  });

  it('keeps card ids unique across ALL_CARDS', () => {
    const ids = ALL_CARDS.map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every card 4 choices with sequential ids', () => {
    for (const card of ECONOMIC_CRISIS_CARDS) {
      expect(card.choices.map((choice) => choice.id)).toEqual(
        ['a', 'b', 'c', 'd'].map((letter) => `${card.id}_${letter}`),
      );
    }
  });

  it.each([
    ['es', es],
    ['en', en],
  ])('has every title, body and choice key in the %s dictionary', (_locale, dictionary) => {
    for (const card of ECONOMIC_CRISIS_CARDS) {
      const keys = [card.titleKey, card.bodyKey, ...card.choices.map((choice) => choice.textKey)];
      for (const key of keys) {
        expect(dictionary[key], key).toBeTruthy();
      }
    }
  });
});
