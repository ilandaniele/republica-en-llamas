import { describe, expect, it } from 'vitest';
import { getAnibalLineKey } from '../anibal.js';
import { initGame } from '../gameLoop.js';

describe('radio comments', () => {
  const calm = initGame('normal', 1);

  it('picks the most urgent topic first', () => {
    const state = {
      ...calm,
      economic: { ...calm.economic, inflation: 90 },
      political: { ...calm.political, popularity: 10 },
    };
    expect(getAnibalLineKey({ ...state, turn: 1, score: 0 })).toBe('radio.hyperinflation.1');
  });

  it('says goodbye in the last stretch of the term', () => {
    expect(getAnibalLineKey({ ...calm, turn: 40 })).toMatch(/^radio\.lateTerm/);
    expect(getAnibalLineKey({ ...calm, turn: 45 })).toMatch(/^radio\.finalStretch/);
  });

  it('rotates with the turn and the score', () => {
    const state = { ...calm, economic: { ...calm.economic, inflation: 90 } };
    expect(getAnibalLineKey({ ...state, turn: 2, score: 5 })).toBe('radio.hyperinflation.3');
    expect(getAnibalLineKey({ ...state, turn: 1, score: -20 })).toBe('radio.hyperinflation.0');
    expect(getAnibalLineKey({ ...state, turn: 1, score: 0.5 })).toBe('radio.hyperinflation.0');
  });
});
