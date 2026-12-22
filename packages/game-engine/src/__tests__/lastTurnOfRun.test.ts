import { describe, expect, it } from 'vitest';
import { PRESIDENTIAL_ELECTION_TURN } from '../constants.js';
import { drawNextCard, initGame } from '../gameLoop.js';
import { CRISIS_EXPRESS_TURNS, endTurn, lastTurnOfRun, resolveTurn } from '../run.js';
import type { GameState } from '../types.js';

function electionNight(popularity: number): GameState {
  const base = initGame('easy', 3);
  return {
    ...base,
    turn: PRESIDENTIAL_ELECTION_TURN,
    political: { ...base.political, popularity },
  };
}

function finish(state: GameState): GameState {
  if (state.isGameOver) return state;
  const steady = { ...state, political: { ...state.political, popularity: 40, socialStability: 60 } };
  const card = drawNextCard(steady);
  const decision = card.isLaw
    ? { kind: 'congress' as const, cardId: card.id, decisions: { actions: [], swingChoices: [] } }
    : { kind: 'choice' as const, cardId: card.id, choiceIndex: 0 };
  return finish(endTurn(resolveTurn(steady, card, decision).state));
}

describe('lastTurnOfRun', () => {
  it('is the election turn for a president who wins', () => {
    const start = electionNight(80);
    const card = drawNextCard(start);
    const won = endTurn(resolveTurn(start, card, { kind: 'choice', cardId: card.id, choiceIndex: 0 }).state);
    expect(won.gameOverReason).toBe('term_complete');
    expect(won.turn).toBe(lastTurnOfRun(start));
  });

  it('is the end of the lame-duck period for a president who loses', () => {
    const over = finish(electionNight(10));
    expect(over.gameOverReason).toBe('election_loss');
    expect(over.turn).toBe(lastTurnOfRun(over));
  });

  it('is the last crisis express turn in that mode', () => {
    const last = { ...initGame('easy', 3), turn: CRISIS_EXPRESS_TURNS - 1 };
    expect(lastTurnOfRun(last, true)).toBe(CRISIS_EXPRESS_TURNS);
    const playing = endTurn(last, true);
    expect(playing.isGameOver).toBe(false);
    expect(endTurn(playing, true).isGameOver).toBe(true);
  });
});
