import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LazyMotion, domAnimation } from 'framer-motion';
import {
  getCard,
  initGame,
  resolveCongressSession,
  replayRun,
  drawNextCard,
  resolveTurn,
  endTurn,
  getSafestChoiceIndex,
  type CongressDecisions,
  type GameState,
  type TurnDecision,
} from '@republica/game-engine';
import { CongressSession } from '../../CongressSession.js';
import { CardArea } from '../../screen/CardArea.js';
import { useGameStore } from '../../../../stores/gameStore.js';
import { initI18n } from '../../../../lib/i18n.js';

vi.mock('framer-motion', async (original) => ({
  ...(await original<typeof import('framer-motion')>()),
  useReducedMotion: () => false,
}));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../../lib/analytics.js', async (original) => ({
  ...(await original<typeof import('../../../../lib/analytics.js')>()),
  trackCongressSession: vi.fn(),
}));

const NONE: CongressDecisions = { actions: [], swingChoices: [] };

function stateWith(governmentSeats: number, popularity = 50): GameState {
  const state = initGame('normal', 42, 'es', undefined, 'populista');
  return {
    ...state,
    political: { ...state.political, popularity },
    congress: {
      ...state.congress,
      governmentSeats,
      oppositionSeats: 450 - governmentSeats,
      independentSeats: 88,
      independentSupportBonus: 0,
    },
  };
}

function renderSession(state: GameState, cardId = 'law_003') {
  const done = vi.fn();
  render(
    <LazyMotion features={domAnimation}>
      <CongressSession card={getCard(cardId)} gameState={state} presidentId="populista" onComplete={done} />
    </LazyMotion>,
  );
  return done;
}

function callVote() {
  fireEvent.click(screen.getByRole('button', { name: /llamar a votar|Ver la votación/ }));
  act(() => vi.advanceTimersByTime(3000));
}

function continueGoverning() {
  const next = screen.getByRole('button', { name: /Continuar con el gobierno/ });
  act(() => {
    fireEvent.click(next);
    fireEvent.click(next);
  });
}

beforeEach(async () => {
  await initI18n();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Congress session briefing', () => {
  it('explains the law and previews passing and failing effects with translated labels', () => {
    renderSession(stateWith(240));
    expect(screen.getByText('Qué cambia')).toBeTruthy();
    expect(screen.getByText(/Sube el presupuesto de las universidades/)).toBeTruthy();
    expect(screen.getByText('Si se aprueba')).toBeTruthy();
    expect(screen.getByText('Si se rechaza')).toBeTruthy();
    expect(screen.getAllByText(/Popularidad/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Mayoría simple de presentes/)).toBeTruthy();
  });

  it('blocks the DNU for criminal-law bills', () => {
    renderSession(stateWith(240), 'law_008');
    expect(screen.getByRole('button', { name: /Amenazar con decreto/ })).toBeDisabled();
    expect(screen.getByText(/prohíbe los DNU/)).toBeTruthy();
  });
});

describe('Congress session flow', () => {
  it('votes, shows per-chamber results and commits only once on continue', () => {
    const state = stateWith(330, 70);
    const expected = resolveCongressSession(state, getCard('law_003'), NONE);
    expect(expected.status).toBe('passed');
    const done = renderSession(state);
    fireEvent.click(screen.getByRole('button', { name: /llamar a votar/ }));
    expect(screen.getByText(/Hemiciclo en vivo/)).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText('Ley aprobada')).toBeTruthy();
    for (const tally of expected.chambers) {
      const row = within(screen.getByTestId(`chamber-${tally.chamber}`));
      expect(row.getByText(String(tally.present))).toBeTruthy();
      expect(row.getByText(String(tally.required))).toBeTruthy();
    }
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith(NONE);
  });

  it('offers a consulta popular after a defeat and records the choice', () => {
    const state = stateWith(120);
    const done = renderSession(state);
    callVote();
    expect(screen.getByText('Ley rechazada')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Continuar con el gobierno/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Convocar a consulta popular/ }));
    const expected = resolveCongressSession(state, getCard('law_003'), { ...NONE, response: 'consulta' });
    expect(
      screen.getByText(expected.consulta!.won ? /La consulta respaldó/ : /le dio la espalda/),
    ).toBeTruthy();
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith({ ...NONE, response: 'consulta' });
  });

  it('accepts a defeat without a consulta', () => {
    const done = renderSession(stateWith(120));
    callVote();
    fireEvent.click(screen.getByRole('button', { name: /Aceptar el resultado/ }));
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith(NONE);
  });

  it('withdraws the bill without a vote', () => {
    const done = renderSession(stateWith(240));
    fireEvent.click(screen.getByRole('button', { name: /Retirar el proyecto/ }));
    expect(screen.getByText('Proyecto retirado')).toBeTruthy();
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith({ ...NONE, withdraw: true });
  });

  it('completes a decree immediately and disables it when negotiation points are exhausted', () => {
    const done = renderSession(stateWith(210));
    fireEvent.click(screen.getByRole('button', { name: /Amenazar con decreto/ }));
    expect(screen.getByText('Decreto de necesidad y urgencia')).toBeTruthy();
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith({ actions: ['decreto'], swingChoices: [] });
    cleanup();
    renderSession(stateWith(210));
    for (const name of [/Llamar al bloque radical/, /Ofrecer partida presupuestaria/, /Cadena nacional/]) {
      fireEvent.click(screen.getByRole('button', { name }));
    }
    expect(screen.getByRole('button', { name: /Amenazar con decreto/ })).toBeDisabled();
  });

  it('negotiates the three swing votes of a close session', () => {
    const state = [180, 190, 200, 210, 220, 230, 240, 250, 260]
      .map((government) => stateWith(government))
      .find((candidate) => resolveCongressSession(candidate, getCard('law_003'), NONE).swingChamber)!;
    const done = renderSession(state);
    fireEvent.click(screen.getByRole('button', { name: /llamar a votar/ }));
    fireEvent.click(screen.getByRole('button', { name: /Completar recuento/ }));
    fireEvent.click(screen.getByRole('button', { name: /Acepto la demanda/ }));
    fireEvent.click(screen.getByRole('button', { name: /Me niego/ }));
    fireEvent.click(screen.getByRole('button', { name: /Dejarlo decidir solo/ }));
    const decisions: CongressDecisions = { actions: [], swingChoices: ['accept', 'refuse', 'decide'] };
    const expected = resolveCongressSession(state, getCard('law_003'), decisions);
    if (expected.responses.length > 0)
      fireEvent.click(screen.getByRole('button', { name: /Aceptar el resultado/ }));
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith(decisions);
  });

  it('lets the president veto an opposition law', () => {
    const state = stateWith(240, 20);
    const done = renderSession(state, 'opp_law_001');
    expect(screen.getByText('Proyecto impulsado por la oposición')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Retirar el proyecto/ })).toBeNull();
    callVote();
    expect(screen.getByText('El Congreso sancionó la ley')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Vetar/ }));
    expect(screen.getByText('Veto total: la ley no rige')).toBeTruthy();
    expect(screen.getByText(/Insistencia del Congreso/)).toBeTruthy();
    continueGoverning();
    expect(done).toHaveBeenCalledExactlyOnceWith({ ...NONE, response: 'veto' });
  });

  it('saves one congressional decision, advances one turn and resumes from replay', () => {
    const config = {
      seed: 42,
      difficulty: 'normal' as const,
      language: 'es' as const,
      presidentId: 'populista',
    };
    let state = initGame(config.difficulty, config.seed, config.language, undefined, config.presidentId);
    const decisions: TurnDecision[] = [];
    let law = drawNextCard(state);
    while (
      !state.isGameOver &&
      (!law.isLaw || law.law?.initiative === 'opposition') &&
      decisions.length < 50
    ) {
      const decision: TurnDecision = law.isLaw
        ? { kind: 'congress', cardId: law.id, decisions: NONE }
        : { kind: 'choice', cardId: law.id, choiceIndex: getSafestChoiceIndex(law) };
      decisions.push(decision);
      state = endTurn(resolveTurn(state, law, decision).state);
      law = drawNextCard(state);
    }
    expect(law.isLaw).toBe(true);
    useGameStore.getState().resetGame();
    useGameStore.setState({
      gameState: state,
      currentCard: law,
      runConfig: config,
      decisions,
      isAnimating: false,
      showTransition: false,
      isCrisisExpress: false,
    });
    render(
      <LazyMotion features={domAnimation}>
        <CardArea gameState={state} />
      </LazyMotion>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Retirar el proyecto/ }));
    continueGoverning();
    const committed = useGameStore.getState();
    expect(committed.decisions).toHaveLength(decisions.length + 1);
    expect(committed.decisions.at(-1)).toEqual({
      kind: 'congress',
      cardId: law.id,
      decisions: { ...NONE, withdraw: true },
    });
    expect(committed.gameState?.turn).toBe(state.turn + 1);
    expect(committed.showTransition).toBe(true);
    expect(committed.gameState).toEqual(replayRun(config, committed.decisions));
    act(() => committed.dismissTransition());
    expect(useGameStore.getState().showTransition).toBe(false);
    expect(useGameStore.getState().currentCard).toBeTruthy();
  });
});
