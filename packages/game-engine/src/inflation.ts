import type { GameState, InflationBreakdown } from './types.js';
import { DIFFICULTY_MODIFIERS } from './constants.js';
import { clamp } from './utils.js';

// Inflation drifts toward a target set by the economy's fundamentals instead of piling up forever.
const MAX_TARGET_INFLATION = 160;
const ADJUSTMENT_RATE = 0.2;
const EXPECTATIONS_RATE = 0.1;
// A credible disinflation choice anchors expectations: fundamentals pull prices up at half strength.
export const DISINFLATION_ANCHOR_TURNS = 3;
const ANCHORED_PRESSURE = 0.5;

function getActiveShockInflation(state: GameState): number {
  return state.activeShocks.reduce((sum, shock) => sum + shock.inflationMod, 0);
}

export function isExpectationsAnchored(state: GameState): boolean {
  return (state.disinflationAnchorTurns ?? 0) > 0;
}

export function calculateInflationBreakdown(state: GameState): InflationBreakdown {
  const { inflation: previousInflation, publicDeficit, marketConfidence, currencyStrength } = state.economic;
  const stresses = [publicDeficit, 100 - marketConfidence, 100 - currencyStrength].map(
    (value) => clamp(value, 0, 100) / 100,
  );
  const totalStress = stresses.reduce((sum, stress) => sum + stress, 0);
  const anchored = isExpectationsAnchored(state);
  const pressureWeight = anchored ? ANCHORED_PRESSURE : 1;
  const fundamentalsTarget = MAX_TARGET_INFLATION * (totalStress / stresses.length) ** 3 * pressureWeight;
  const [deficitPressure, marketDistrust, currencyWeakness] = stresses.map((stress) =>
    totalStress === 0 ? 0 : fundamentalsTarget * (stress / totalStress) * ADJUSTMENT_RATE,
  ) as [number, number, number];
  const shockEffect = getActiveShockInflation(state) * ADJUSTMENT_RATE;
  const naturalDecay = -previousInflation * ADJUSTMENT_RATE;

  const gap = deficitPressure + marketDistrust + currencyWeakness + shockEffect + naturalDecay;
  const mod = DIFFICULTY_MODIFIERS[state.difficulty] ?? DIFFICULTY_MODIFIERS['normal']!;
  const expectationsActive = state.turn >= mod.inflationAccelerationTurn && !(anchored && gap > 0);
  const accelerationEffect = expectationsActive ? (gap / ADJUSTMENT_RATE) * EXPECTATIONS_RATE : 0;

  const rawInflation = previousInflation + gap + accelerationEffect;
  const newInflation = clamp(rawInflation, -20, 200);
  return {
    directEffect: 0,
    scenarioEffect: 0,
    limitEffect: newInflation - rawInflation,
    deficitPressure,
    marketDistrust,
    currencyWeakness,
    shockEffect,
    naturalDecay,
    accelerationEffect,
    previousInflation,
    newInflation,
    delta: newInflation - previousInflation,
  };
}

export function calculateInflation(state: GameState): number {
  return calculateInflationBreakdown(state).newInflation;
}
