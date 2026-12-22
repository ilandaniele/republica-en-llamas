import { SCENARIO_IDS } from '../conquest/simulation.js';
import { describe, expect, it } from 'vitest';
import { founderBalance, presidenciesByParty } from '../conquest/politicsSimulation.js';

const RUNS = 60;
/** The target is about 0.45; the rest is room for the noise of a small sample. */
const MAX_SHARE = 0.5;

describe('conquest politics balance', () => {
  it('lets several parties govern a free career', () => {
    const shares = Object.values(presidenciesByParty(RUNS));
    expect(Math.max(...shares)).toBeLessThan(MAX_SHARE);
    expect(shares.filter((won) => won > 0.03).length).toBeGreaterThanOrEqual(4);
  });

  it.each(SCENARIO_IDS)('%s: gives the historical party an edge, not a lock', (scenarioId) => {
    const shares = Object.values(presidenciesByParty(RUNS, 1, scenarioId));
    expect(Math.max(...shares)).toBeLessThan(MAX_SHARE);
    expect(shares.filter((won) => won > 0.03).length).toBeGreaterThanOrEqual(3);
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
