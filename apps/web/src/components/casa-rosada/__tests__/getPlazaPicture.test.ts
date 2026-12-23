import { describe, expect, it } from 'vitest';
import type { GameOverReason } from '@republica/game-engine';
import { getOutcomeMood } from '../getOutcomeMood.js';
import { getPlazaPicture } from '../getPlazaPicture.js';

const OUTCOME_PICTURES: [GameOverReason, string][] = [
  ['term_complete', 'fiesta'],
  ['election_loss', 'cacerolazo'],
  ['deflation_spiral', 'cacerolazo'],
  ['bankrupt', 'cacerolazo'],
  ['impeachment', 'fuego'],
  ['socialCollapse', 'fuego'],
  ['nuclear_annihilation', 'fuego'],
  ['assassinated', 'cacerolazo'],
];

describe('getPlazaPicture', () => {
  it.each(OUTCOME_PICTURES)('shows the end by %s as %s', (reason, picture) => {
    expect(getPlazaPicture(getOutcomeMood(reason))).toBe(picture);
  });

  it('tells a quiet day from a march', () => {
    const quiet = { ...getOutcomeMood('deflation_spiral'), sky: 'day' as const };
    expect(getPlazaPicture(quiet)).toBe('calma');
    expect(getPlazaPicture({ ...quiet, crowd: 1 })).toBe('marcha');
  });
});
