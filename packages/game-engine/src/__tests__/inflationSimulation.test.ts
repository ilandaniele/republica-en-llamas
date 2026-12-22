import { describe, expect, it } from 'vitest';
import { advanceTurn, applyChoiceEffects, drawNextCard, initGame } from '../gameLoop.js';
import { calculateInflationBreakdown, DISINFLATION_ANCHOR_TURNS } from '../inflation.js';
import { applyDeficitDrift } from '../fiscal.js';
import { rollInternationalShock } from '../shocks.js';
import { endTurn, resolveTurn, type TurnDecision } from '../run.js';
import type { ChoiceEffect, Difficulty, EventCard, GameState, ScenarioId } from '../types.js';

type Policy = 'orthodox' | 'populist';

const SEEDS = [42, 117, 2024, 777, 9001];
const TURNS = 20;

function inflationaryWeight(effects: ChoiceEffect): number {
  return (effects.inflationDelta ?? 0) + (effects.deficitDelta ?? 0);
}

function pickChoice(card: EventCard, policy: Policy): number {
  const sign = policy === 'orthodox' ? 1 : -1;
  return card.choices.reduce(
    (best, choice, index) =>
      sign * inflationaryWeight(choice.effects) < sign * inflationaryWeight(card.choices[best]!.effects)
        ? index
        : best,
    0,
  );
}

function decide(card: EventCard, policy: Policy): TurnDecision {
  return card.isLaw
    ? { kind: 'congress', cardId: card.id, decisions: { actions: [], swingChoices: [] } }
    : { kind: 'choice', cardId: card.id, choiceIndex: pickChoice(card, policy) };
}

function simulate(policy: Policy, seed: number, difficulty: Difficulty, scenarioId?: ScenarioId): number[] {
  let state: GameState = initGame(difficulty, seed, 'es', scenarioId);
  const path = [state.economic.inflation];
  while (!state.isGameOver && state.turn <= TURNS) {
    const card = drawNextCard(state);
    state = endTurn(resolveTurn(state, card, decide(card, policy)).state);
    path.push(state.economic.inflation);
  }
  return path;
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function averageFinalInflation(policy: Policy, difficulty: Difficulty, scenarioId?: ScenarioId) {
  const paths = SEEDS.map((seed) => simulate(policy, seed, difficulty, scenarioId));
  return { start: average(paths.map((p) => p[0]!)), end: average(paths.map((p) => p.at(-1)!)) };
}

describe('inflation simulation over 20 turns', () => {
  it('orthodox choices bring inflation down on normal', () => {
    const { start, end } = averageFinalInflation('orthodox', 'normal');
    expect(end).toBeLessThan(start * 0.75);
  });

  it('populist choices push inflation up on normal', () => {
    const { start, end } = averageFinalInflation('populist', 'normal');
    expect(end).toBeGreaterThan(start * 1.5);
  });

  it('orthodox choices still beat populist ones on hard', () => {
    const orthodox = averageFinalInflation('orthodox', 'hard');
    const populist = averageFinalInflation('populist', 'hard');
    expect(orthodox.end).toBeLessThan(orthodox.start);
    expect(populist.end).toBeGreaterThan(orthodox.end * 2);
  });

  it('the 1989 hyperinflation scenario opens with very high inflation', () => {
    const paths = SEEDS.map((seed) => simulate('orthodox', seed, 'normal', 'hiperinflacion_1989'));
    for (const path of paths) {
      expect(path[0]).toBeGreaterThanOrEqual(100);
      expect(Math.min(...path.slice(0, 4))).toBeGreaterThanOrEqual(80);
    }
  });
});

describe('symmetric inflation mechanics', () => {
  const healthy = (state: GameState): GameState => ({
    ...state,
    turn: 10,
    economic: {
      ...state.economic,
      inflation: 40,
      publicDeficit: 10,
      marketConfidence: 85,
      currencyStrength: 85,
    },
  });

  it('expectations also speed up disinflation once fundamentals are below inflation', () => {
    const b = calculateInflationBreakdown(healthy(initGame('normal', 42)));
    expect(b.accelerationEffect).toBeLessThan(0);
  });

  it('a credible disinflation choice anchors expectations for a few turns', () => {
    const state = { ...initGame('normal', 42), turn: 10 };
    const anchored = applyChoiceEffects(state, { deficitDelta: -5 });
    expect(anchored.disinflationAnchorTurns).toBe(DISINFLATION_ANCHOR_TURNS);
    const pressure = (s: GameState) => calculateInflationBreakdown(s).deficitPressure;
    expect(pressure(anchored)).toBeLessThan(pressure({ ...anchored, disinflationAnchorTurns: 0 }));
    expect(advanceTurn(anchored).disinflationAnchorTurns).toBe(DISINFLATION_ANCHOR_TURNS - 1);
  });

  it('populist choices do not anchor expectations', () => {
    const state = initGame('normal', 42);
    expect(applyChoiceEffects(state, { deficitDelta: 5 }).disinflationAnchorTurns).toBeUndefined();
  });

  it('a deficit above the structural level slowly shrinks', () => {
    const state = initGame('normal', 42);
    expect(applyDeficitDrift(state).economic.publicDeficit).toBeLessThan(state.economic.publicDeficit);
    const low = { ...state, economic: { ...state.economic, publicDeficit: 20 } };
    expect(applyDeficitDrift(low)).toBe(low);
  });

  it('hard mode scales cuts as well as rises; easy keeps cuts whole', () => {
    const cut = { inflationDelta: -10, deficitDelta: -10 };
    const hard = { ...initGame('hard', 42), economic: { ...initGame('hard', 42).economic, inflation: 50 } };
    expect(applyChoiceEffects(hard, cut).economic.inflation).toBeCloseTo(37);
    expect(applyChoiceEffects(hard, { inflationDelta: 10 }).economic.inflation).toBeCloseTo(63);
    const easy = initGame('easy', 42);
    expect(applyChoiceEffects(easy, { inflationDelta: -2 }).economic.inflation).toBe(
      easy.economic.inflation - 2,
    );
  });

  it('disinflationary international shocks exist', () => {
    const shocks = new Set<string>();
    for (let roll = 0; roll < 1; roll += 0.001) {
      const values = [0, roll];
      const shock = rollInternationalShock(30, () => values.shift() ?? 0);
      if (shock && shock.inflationMod < 0) shocks.add(shock.name);
    }
    expect(shocks).toEqual(
      new Set([
        'shock.techBoom',
        'shock.foreignInvestment',
        'shock.recordHarvest',
        'shock.oilPriceDrop',
        'shock.dollarInflows',
      ]),
    );
  });
});
