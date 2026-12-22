import { describe, expect, it } from 'vitest';
import { advanceTurn, applyChoice, initGame } from '../gameLoop.js';
import { drawCard } from '../events/index.js';
import {
  attackWeightMultiplier,
  presidentialSecurityOf,
  resolveAttack,
  SECURITY_FATAL_THRESHOLD,
  STARTING_SECURITY,
  THREAT_WARNING_CARD_ID,
  tickSecurity,
} from '../security.js';
import { createRng } from '../utils.js';
import { CARD_COOLDOWN_TURNS } from '../constants.js';
import type { GameState } from '../types.js';

function withState(
  state: GameState,
  { security, popularity, stability, crime, turn }: Partial<Record<string, number>>,
): GameState {
  return {
    ...state,
    turn: turn ?? state.turn,
    political: {
      ...state.political,
      presidentialSecurity: security ?? presidentialSecurityOf(state),
      popularity: popularity ?? state.political.popularity,
      socialStability: stability ?? state.political.socialStability,
    },
    world: { ...state.world!, crime: crime ?? state.world!.crime },
  };
}

function warned(state: GameState): GameState {
  return { ...state, cardCooldowns: { ...state.cardCooldowns, [THREAT_WARNING_CARD_ID]: 1 } };
}

function countDraws(state: GameState, cardId: string, draws = 1500): number {
  let count = 0;
  for (let i = 0; i < draws; i++) if (drawCard(state, createRng(i + 1)).id === cardId) count++;
  return count;
}

const base = initGame('normal', 42);

describe('presidential security', () => {
  it('starts higher on easier difficulties', () => {
    expect(initGame('easy', 1).political.presidentialSecurity).toBe(STARTING_SECURITY.easy);
    expect(STARTING_SECURITY.easy).toBeGreaterThan(STARTING_SECURITY.normal);
    expect(STARTING_SECURITY.hard).toBeGreaterThan(STARTING_SECURITY.crisis);
  });

  it('falls back to the difficulty default on old saves', () => {
    const { presidentialSecurity: _omit, ...political } = base.political;
    expect(presidentialSecurityOf({ ...base, political })).toBe(STARTING_SECURITY.normal);
  });

  it('decays slowly with low popularity, high crime and low stability', () => {
    const calm = withState(base, { security: 60, popularity: 60, stability: 60, crime: 30 });
    const chaos = withState(base, { security: 60, popularity: 10, stability: 20, crime: 80 });
    expect(presidentialSecurityOf(tickSecurity(calm))).toBe(60);
    const decayed = presidentialSecurityOf(tickSecurity(chaos));
    expect(decayed).toBeLessThan(60);
    expect(decayed).toBeGreaterThan(55);
  });

  it('ticks every turn through advanceTurn', () => {
    const chaos = withState(base, { security: 60, popularity: 10, stability: 20, crime: 90 });
    expect(presidentialSecurityOf(advanceTurn(chaos))).toBeLessThan(60);
  });

  it('hiring custody raises security at a budget and popularity cost', () => {
    const before = withState(base, { security: 40 });
    const after = applyChoice(before, 'sec_custodia', 0);
    expect(presidentialSecurityOf(after)).toBe(60);
    expect(after.economic.publicDeficit).toBeGreaterThan(before.economic.publicDeficit);
    expect(after.political.popularity).toBeLessThan(before.political.popularity);
  });

  it('custody card is recurring but respects its cooldown', () => {
    const exposed = withState(base, { security: 40, turn: 10 });
    const played = applyChoice(exposed, 'sec_custodia', 2);
    expect(countDraws({ ...played, turn: 11 }, 'sec_custodia')).toBe(0);
    expect(countDraws({ ...played, turn: 10 + CARD_COOLDOWN_TURNS }, 'sec_custodia')).toBeGreaterThan(0);
  });
});

describe('attacks on the president', () => {
  it('weight rises when security is low and crime is high', () => {
    const safe = withState(base, { security: 85, crime: 20 });
    const exposed = withState(base, { security: 20, crime: 80 });
    expect(attackWeightMultiplier(exposed)).toBeGreaterThan(attackWeightMultiplier(safe) * 10);
    const drawsSafe = countDraws({ ...safe, turn: 12 }, 'sec_atentado_plaza');
    const drawsExposed = countDraws({ ...exposed, turn: 12 }, 'sec_atentado_plaza');
    expect(drawsExposed).toBeGreaterThan(drawsSafe);
  });

  it('never appears before its minimum turn', () => {
    expect(countDraws(withState(base, { security: 5, crime: 90, turn: 3 }), 'sec_atentado_plaza')).toBe(0);
  });

  it('resolves deterministically from the state', () => {
    const state = withState(base, { security: 35, turn: 15 });
    expect(resolveAttack(state)).toEqual(resolveAttack(state));
    expect(applyChoice(state, 'sec_atentado_cumbre', 0)).toEqual(
      applyChoice(state, 'sec_atentado_cumbre', 0),
    );
  });

  it('is foiled with strong security and boosts popularity', () => {
    const state = withState(base, { security: 80, turn: 15 });
    const after = applyChoice(state, 'sec_atentado_plaza', 0);
    expect(after.lastAttack?.outcome).toBe('foiled');
    expect(after.isGameOver).toBe(false);
    expect(after.political.popularity).toBeGreaterThan(state.political.popularity);
  });

  it('wounds the president with medium security', () => {
    const state = warned(withState(base, { security: 30, turn: 15 }));
    const after = applyChoice(state, 'sec_atentado_caravana', 0);
    expect(after.lastAttack?.outcome).toBe('wounded');
    expect(after.isGameOver).toBe(false);
    expect(after.political.socialStability).toBeLessThan(state.political.socialStability);
  });

  it('kills the president only when security is very low and the threat was announced', () => {
    const state = warned(withState(base, { security: 3, turn: 15 }));
    const after = applyChoice(state, 'sec_atentado_planta', 0);
    expect(after.isGameOver).toBe(true);
    expect(after.gameOverReason).toBe('assassinated');
    expect(after.score).toBeGreaterThan(0);

    const unwarned = applyChoice(withState(base, { security: 3, turn: 15 }), 'sec_atentado_planta', 0);
    expect(unwarned.isGameOver).toBe(false);
    expect(unwarned.lastAttack?.outcome).toBe('wounded');
  });

  it('is never fatal once security clears the fatal threshold plus jitter', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const state = warned(withState(initGame('normal', seed), { security: SECURITY_FATAL_THRESHOLD + 5 }));
      expect(applyChoice(state, 'sec_atentado_plaza', 0).isGameOver).toBe(false);
    }
  });

  it('evacuating protects even a poorly guarded president', () => {
    const state = warned(withState(base, { security: 5, turn: 15 }));
    expect(applyChoice(state, 'sec_atentado_plaza', 2).isGameOver).toBe(false);
  });
});
