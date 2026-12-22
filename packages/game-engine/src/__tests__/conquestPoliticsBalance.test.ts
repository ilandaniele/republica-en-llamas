import { describe, expect, it } from 'vitest';
import { founderBalance, presidenciesByParty } from '../conquest/politicsSimulation.js';

const RUNS = 60;

describe('conquest politics balance', () => {
  it('lets several parties govern a free career', () => {
    const shares = Object.values(presidenciesByParty(RUNS));
    expect(Math.max(...shares)).toBeLessThan(0.6);
    expect(shares.filter((won) => won > 0.03).length).toBeGreaterThanOrEqual(4);
  });

  it('makes the presidency hard but realistic for a founder', () => {
    const { bidsWon } = founderBalance(RUNS);
    expect(bidsWon).toBeGreaterThan(0.08);
    expect(bidsWon).toBeLessThan(0.32);
  });

  it('gives no shortcut to a founder who allies the biggest parties', () => {
    expect(founderBalance(RUNS, ['pj', 'libertarios']).bidsWon).toBeLessThan(0.35);
  });
});
