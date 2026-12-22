import { WAR_COUNTDOWN } from '../index.js';
import { describe, expect, it } from 'vitest';
import {
  WRECKED_ECONOMY,
  grindIncome,
  lifeBalance,
  runPathSimulation,
  warOutbreaks,
  warRate,
} from '../conquest/pathSimulation.js';

const RUNS = 24;
/** Trades sit close together: telling them apart takes more games. */
const TRADE_RUNS = 60;
/** Wars of a shaky era are rarer, so their rate needs a bigger sample. */
const SHAKY_ERA_RUNS = 80;

describe('conquest path balance', () => {
  const rows = runPathSimulation(TRADE_RUNS);
  const scores = rows.map((row) => row.score);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;

  it('has no dominant path', () => {
    for (const { path, score } of rows) expect(score, path).toBeLessThan(mean * 1.3);
  });

  it.each(['military', 'police'])('gives a %s career useful work at peace', (path) => {
    expect(rows.find((row) => row.path === path)!.score).toBeGreaterThan(mean * 0.88);
  });

  it('has no hopeless path', () => {
    for (const { path, score, reachesPower } of rows) {
      expect(score, path).toBeGreaterThan(mean * 0.7);
      expect(reachesPower, path).toBeGreaterThan(0.6);
    }
  });

  it('rewards an athlete who changes trade no more than the best single trade', () => {
    const { score } = lifeBalance(['athlete', 'influencer'], TRADE_RUNS);
    expect(score).toBeGreaterThan(mean * 0.85);
    expect(score).toBeLessThan(mean * 1.3);
  });

  it('does not let crime out-earn fundraising when it is all a player does', () => {
    expect(grindIncome('criminal', RUNS)).toBeLessThan(grindIncome('none', RUNS));
  });
});

describe('conquest war balance', () => {
  it.each(['corralito_2001', 'rodrigazo_1975', 'libertad_avanza_2023'] as const)(
    '%s: the player sees the collapse before the war',
    (scenarioId) => {
      const { rate, first } = warOutbreaks(SHAKY_ERA_RUNS, { scenarioId });
      expect(rate).toBeGreaterThan(0.1);
      expect(first).toBeGreaterThan(WAR_COUNTDOWN);
    },
  );

  it('keeps a calm country at peace and lets a broken one fall into war', () => {
    expect(warRate(RUNS)).toBeLessThan(0.15);
    expect(warRate(RUNS, { scenarioId: 'convertibilidad' })).toBeLessThan(0.15);
    expect(warRate(RUNS, { scenarioId: 'malvinas_1982' })).toBeLessThan(0.15);
    expect(warRate(RUNS, { scenarioId: 'corralito_2001' })).toBeGreaterThan(0.6);
    expect(warRate(RUNS, { economy: WRECKED_ECONOMY })).toBeGreaterThan(0.4);
  });
});
