import { describe, expect, it } from 'vitest';
import { SCENARIO_IDS, civilianReachRate, keepOfficeRate } from '../conquest/simulation.js';

const RUNS = 60;

describe('conquest scenario balance', () => {
  it.each(SCENARIO_IDS)('%s: a sitting president faces a contested re-election', (scenarioId) => {
    const passive = keepOfficeRate(scenarioId, 'passive', RUNS);
    const sensible = keepOfficeRate(scenarioId, 'sensible', RUNS);
    expect(passive).toBeGreaterThan(0.05);
    expect(passive).toBeLessThan(0.8);
    expect(sensible).toBeGreaterThan(0.25);
    expect(sensible).toBeLessThan(0.98);
    expect(sensible).toBeGreaterThanOrEqual(passive);
  });

  it.each(['hiperinflacion_1989', 'corralito_2001'] as const)(
    '%s: governing well earns a second term about half the time or more',
    (scenarioId) => {
      const kept = keepOfficeRate(scenarioId, 'sensible', 200);
      expect(kept).toBeGreaterThan(0.43);
      expect(kept).toBeLessThan(0.72);
    },
  );

  it.each(SCENARIO_IDS)('%s: a sensible civilian climbs to a local office', (scenarioId) => {
    expect(civilianReachRate(scenarioId, 'intendente', 8)).toBeGreaterThanOrEqual(0.5);
  });
});
