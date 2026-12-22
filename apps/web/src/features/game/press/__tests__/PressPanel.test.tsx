import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { drawNextCard, initGame } from '@republica/game-engine';
import type { CareerStartOffice, GameState } from '@republica/game-engine';
import { useGameStore } from '../../../../stores/gameStore.js';
import { PressPanel } from '../PressPanel.js';

function Harness({ paused }: { paused: boolean }) {
  const state = useGameStore((s) => s.gameState)!;
  const card = useGameStore((s) => s.currentCard)!;
  return <PressPanel state={state} card={card} paused={paused} />;
}

function play({ career, change }: { career?: CareerStartOffice; change?: (s: GameState) => GameState } = {}) {
  const initial = initGame('normal', 42, 'es', undefined, 'massa', career);
  const gameState = change ? change(initial) : initial;
  useGameStore.setState({ gameState, currentCard: drawNextCard(gameState), decisions: [] });
}

const toggle = () => screen.getByRole('button', { name: /^Prensa/ });
const option = (name: RegExp) => screen.getByRole('button', { name });

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  cleanup();
  useGameStore.getState().resetGame();
});

describe('PressPanel', () => {
  it('stays compact until it is opened', () => {
    play();
    render(<Harness paused={false} />);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle()).toHaveTextContent('Disponible');
    expect(screen.queryByRole('button', { name: /Conferencia/ })).toBeNull();
    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(toggle().getAttribute('aria-controls')!)).toBeVisible();
    expect(option(/Conferencia/)).toBeInTheDocument();
  });

  it('shows cost and effect, asks to confirm, then tells what happened', () => {
    play();
    render(<Harness paused={false} />);
    fireEvent.click(toggle());
    const conference = option(/Conferencia/);
    expect(conference).toHaveTextContent('Aprobación popular +5');
    expect(conference).toHaveTextContent(/Credibilidad.* -6/);
    expect(conference).toHaveTextContent('Aprobación popular -1 por turno, 2 turnos');
    expect(screen.queryByRole('button', { name: /Confirmar/ })).toBeNull();

    fireEvent.click(conference);
    expect(conference).toHaveAttribute('aria-pressed', 'true');
    expect(useGameStore.getState().decisions).toEqual([]);
    fireEvent.click(option(/Confirmar: Conferencia de prensa/));

    expect(useGameStore.getState().decisions).toMatchObject([{ kind: 'press', action: 'conference' }]);
    const result = screen.getByRole('status');
    expect(result).toHaveFocus();
    expect(within(result).getByText(/Última acción, turno 1/)).toBeInTheDocument();
    expect(result).toHaveTextContent('Aprobación popular +5');
    expect(toggle()).toHaveTextContent('En 4 turnos');
    expect(screen.queryByRole('button', { name: /Confirmar/ })).toBeNull();
  });

  it('uses the indicators of the office in a career', () => {
    play({ career: 'mayor' });
    render(<Harness paused={false} />);
    fireEvent.click(toggle());
    expect(option(/Silencio oficial/)).toHaveTextContent(/Alianzas.* \+3/);
    expect(option(/Silencio oficial/)).not.toHaveTextContent('Credibilidad');
  });

  it('names the indicator that cannot pay for an action', () => {
    play({ change: (s) => ({ ...s, political: { ...s.political, mediaCredibility: 5 } }) });
    render(<Harness paused={false} />);
    fireEvent.click(toggle());
    expect(option(/Campaña oficial/)).toBeDisabled();
    expect(option(/Campaña oficial/)).toHaveTextContent(/No alcanza: .*[Cc]redibilidad/);
    expect(option(/Abrir los números/)).toBeEnabled();
  });

  it('says why it is closed during the election', () => {
    play({ change: (s) => ({ ...s, turn: 38 }) });
    render(<Harness paused={false} />);
    fireEvent.click(toggle());
    expect(toggle()).toHaveTextContent('Veda electoral');
    expect(screen.getByText(/Rige la veda electoral/)).toBeInTheDocument();
  });

  it('cannot be used while the game is paused', () => {
    play();
    render(<Harness paused />);
    fireEvent.click(toggle());
    expect(option(/Conferencia/)).toBeDisabled();
  });
});
