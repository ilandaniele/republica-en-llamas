import { describe, expect, it } from 'vitest';
import { CRISIS_THRESHOLDS } from '../constants.js';
import { isCrisisResolved } from '../crises.js';
import { getCard, drawCard, eligibleCards } from '../events/index.js';
import { drawNextCard, initGame } from '../gameLoop.js';
import { findWorstChoiceIndex } from '../run.js';
import { calculateScore } from '../scoring.js';
import type { Crisis, GameState } from '../types.js';
import { createRng } from '../utils.js';

const game = (part: Partial<GameState> = {}): GameState => ({ ...initGame('normal', 42), ...part });
const crisis = (type: Crisis['type']): Crisis => ({
  type,
  startTurn: 10,
  turnsActive: 0,
  turnsToResolve: 4,
  resolved: false,
});

describe('classic game', () => {
  it('does not pay for the turns after losing the election', () => {
    const lost = game({ turn: 47, lameDuckMode: true });
    expect(calculateScore(lost)).toBe(calculateScore(game({ turn: 40 })));
  });

  it('gives no points for falling prices', () => {
    const { economic } = game();
    const falling = game({ economic: { ...economic, inflation: -10 } });
    expect(calculateScore(falling)).toBe(calculateScore(game({ economic: { ...economic, inflation: 0 } })));
  });

  it('forgives a president who recovers either the people or the press', () => {
    const { political } = game();
    const { popularity } = CRISIS_THRESHOLDS.impeachmentAttempt;
    const loved = game({ political: { ...political, popularity: popularity! + 16, mediaCredibility: 5 } });
    expect(isCrisisResolved(crisis('impeachmentAttempt'), loved)).toBe(true);
  });

  it('talks about the crisis while there is one', () => {
    const inCrisis = game({ turn: 15, activeCrises: [crisis('debtCrisis')] });
    expect(eligibleCards(inCrisis).some((card) => card.requiredCrisis)).toBe(true);
    const drawn = Array.from({ length: 200 }, (_, seed) => drawCard(inCrisis, createRng(seed)));
    const share = drawn.filter((card) => card.requiredCrisis).length / drawn.length;
    expect(share).toBeGreaterThan(0.35);
    expect(share).toBeLessThan(0.7);
  });

  it('loses a law nobody attended instead of signing it by decree', () => {
    const law = getCard('session_law_001');
    expect(law.choices[findWorstChoiceIndex(law)]!.id).toBe('session_law_001_fail');
  });

  it('opens Congress with a different law in different runs', () => {
    const first = [1, 2, 3, 4, 5].map((seed) => {
      const start = initGame('normal', seed);
      const turn = [2, 3, 4, 5, 6, 7, 8].find((at) => drawNextCard({ ...start, turn: at }).isLaw)!;
      return drawNextCard({ ...start, turn }).id;
    });
    expect(new Set(first).size).toBeGreaterThan(2);
  });
});
