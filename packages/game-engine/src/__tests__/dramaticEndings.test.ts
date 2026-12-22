import { describe, expect, it } from 'vitest';
import { drawCard, getCard } from '../events/index.js';
import { applyChoice, drawNextCard, getSafestChoiceIndex, initGame } from '../gameLoop.js';
import { endTurn, replayRun, resolveTurn, type RunConfig, type TurnDecision } from '../run.js';
import type { GameOverReason, GameState } from '../types.js';
import { applyWorldEffect } from '../world/index.js';
import { createRng } from '../utils.js';

type Overrides = Record<string, number>;

const NUCLEAR_PATH: Overrides = { guerra_001: 0, guerra_002: 1 };
const MALVINAS_PATH: Overrides = { malvinas_001: 0, malvinas_002: 0, malvinas_003: 0 };

function playRun(config: RunConfig, overrides: Overrides): { state: GameState; decisions: TurnDecision[] } {
  let state = initGame(config.difficulty, config.seed);
  const decisions: TurnDecision[] = [];
  while (!state.isGameOver) {
    const card = drawNextCard(state);
    const decision: TurnDecision = card.isLaw
      ? { kind: 'congress', cardId: card.id, decisions: { actions: [], swingChoices: [] } }
      : { kind: 'choice', cardId: card.id, choiceIndex: overrides[card.id] ?? getSafestChoiceIndex(card) };
    decisions.push(decision);
    state = endTurn(resolveTurn(state, card, decision).state);
  }
  return { state, decisions };
}

function findRunEndingIn(reason: GameOverReason, overrides: Overrides) {
  for (let seed = 0; seed < 200; seed++) {
    const config: RunConfig = { difficulty: 'normal', seed };
    const run = playRun(config, overrides);
    if (run.state.gameOverReason === reason) return { config, ...run };
  }
  throw new Error(`No run ended in ${reason}`);
}

function stateAfter(cardId: string, choiceIndex: number, atWar = false): GameState {
  const base = { ...initGame('normal', 7), turn: 13 };
  const state = atWar ? applyWorldEffect(base, { warAction: 'start_foreign' }) : base;
  return { ...state, history: [{ turn: 12, cardId, choiceIndex, effectsApplied: {} }] };
}

function canDraw(state: GameState, cardId: string): boolean {
  const rng = createRng(99);
  return Array.from({ length: 400 }, () => drawCard(state, rng).id).includes(cardId);
}

describe('dramatic endings', () => {
  it.each([
    ['nuclear_annihilation', NUCLEAR_PATH, ['guerra_001', 'guerra_002', 'guerra_003']],
    ['military_defeat', MALVINAS_PATH, ['malvinas_001', 'malvinas_002', 'malvinas_003', 'malvinas_004']],
  ] as const)('reaches %s through the real deck and replays it', (reason, overrides, arc) => {
    const { config, state, decisions } = findRunEndingIn(reason, overrides);
    const played = state.history.map((event) => event.cardId);
    expect(played.filter((id) => (arc as readonly string[]).includes(id))).toEqual(arc);
    expect(played.at(-1)).toBe(arc.at(-1));
    expect(replayRun(config, decisions)).toEqual(state);
  });

  it.each([
    ['guerra_001', 'guerra_002', [0]],
    ['guerra_002', 'guerra_003', [1, 3]],
    ['malvinas_001', 'malvinas_002', [0]],
    ['malvinas_002', 'malvinas_003', [0]],
    ['malvinas_003', 'malvinas_004', [0]],
  ])('after %s only the hawkish choices unlock %s', (cardId, nextId, hawkish) => {
    const unlocking = getCard(cardId)
      .choices.map((_, index) => index)
      .filter((index) => canDraw(stateAfter(cardId, index, true), nextId));
    expect(unlocking).toEqual(hawkish);
  });

  it('drops the nuclear threat once the war is over', () => {
    expect(canDraw(stateAfter('guerra_001', 0), 'guerra_002')).toBe(false);
    expect(canDraw(stateAfter('guerra_002', 1), 'guerra_003')).toBe(false);
  });

  it('ends the war when the president withdraws after the ultimatum', () => {
    const atWar = stateAfter('guerra_001', 0, true);
    expect(applyChoice(atWar, 'guerra_002', 0).world).toMatchObject({ war: null, warOutcome: 'withdrawal' });
    expect(applyChoice(atWar, 'guerra_002', 1).world?.war).not.toBeNull();
  });

  it('never surprises a cautious president', () => {
    for (let seed = 0; seed < 40; seed++) {
      const { state } = playRun({ difficulty: 'normal', seed }, {});
      expect(['nuclear_annihilation', 'military_defeat']).not.toContain(state.gameOverReason);
    }
  });
});
