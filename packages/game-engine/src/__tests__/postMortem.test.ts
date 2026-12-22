import { describe, expect, it } from 'vitest';
import { getCard } from '../events/index.js';
import { initGame } from '../gameLoop.js';
import { getCounterfactual } from '../postMortem.js';

describe('counterfactuals', () => {
  it.each(['char_min_001', 'char_sind_001'])('names the character behind %s', (cardId) => {
    const { characterId } = getCard(cardId);
    const character = initGame('normal', 1).characters.find(({ id }) => id === characterId)!;
    const surname = character.name.split(' ').at(-1)!;
    expect(getCounterfactual({ turn: 1, cardId, choiceIndex: 0, impact: 10 })).toContain(surname);
  });
});
