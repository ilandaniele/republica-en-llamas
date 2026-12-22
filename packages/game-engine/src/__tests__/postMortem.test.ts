import { describe, expect, it } from 'vitest';
import { getCard } from '../events/index.js';
import { initGame } from '../gameLoop.js';
import { COUNTERFACTUALS_EN, COUNTERFACTUALS_ES } from '../i18n/counterfactuals.js';
import { getCounterfactualKey } from '../postMortem.js';

const fatalDecision = (cardId: string) => ({ turn: 1, cardId, choiceIndex: 0, impact: 10 });

describe('counterfactuals', () => {
  it.each(['char_min_001', 'char_sind_001'])('names the character behind %s', (cardId) => {
    const { characterId } = getCard(cardId);
    const character = initGame('normal', 1).characters.find(({ id }) => id === characterId)!;
    const surname = character.name.split(' ').at(-1)!;
    const key = getCounterfactualKey(fatalDecision(cardId))!;
    expect(COUNTERFACTUALS_ES[key]).toContain(surname);
    expect(COUNTERFACTUALS_EN[key]).toContain(surname);
  });

  it('finds every written lesson and nothing else', () => {
    for (const key of Object.keys(COUNTERFACTUALS_ES))
      expect(getCounterfactualKey(fatalDecision(key.replace('counterfactual.', '')))).toBe(key);
    expect(getCounterfactualKey(fatalDecision('law_003'))).toBeNull();
    expect(getCounterfactualKey(null)).toBeNull();
  });
});
