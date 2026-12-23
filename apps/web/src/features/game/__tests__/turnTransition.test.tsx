import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { drawNextCard, initGame } from '@republica/game-engine';
import { useGameStore } from '../../../stores/gameStore.js';
import { renderScreen } from '../../../app/__tests__/support/classicRun.js';
import GameScreen from '../GameScreen.js';
import { TurnTransitionScreen } from '../TurnTransitionScreen.js';

vi.mock('@gsap/react', () => ({ useGSAP: Object.assign(vi.fn(), { headless: true }) }));
vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: () => ({ user: null }) }));

const initialStore = useGameStore.getState();
afterEach(() => useGameStore.setState(initialStore, true));

function openTransition(toTurn: number) {
  useGameStore.setState({
    showTransition: true,
    transitionData: {
      fromTurn: toTurn - 1,
      toTurn,
      statDeltas: [],
      headlineKey: 'transition.headline.quiet',
      hookKey: 'transition.hook.default',
    },
  });
}

it('continues from a turn that opens while the previous one is still closing', () => {
  const gameState = initGame('normal', 1);
  useGameStore.setState({ gameState, currentCard: drawNextCard(gameState), tutorialComplete: true });
  openTransition(2);
  renderScreen(<GameScreen />);
  fireEvent.click(screen.getByRole('button', { name: /^Continuar/ }));
  expect(useGameStore.getState().showTransition).toBe(false);

  act(() => openTransition(3));
  fireEvent.click(screen.getAllByRole('button', { name: /^Continuar/ }).at(-1)!);
  expect(useGameStore.getState().showTransition).toBe(false);
});

it('shows rising inflation as a rise, painted as bad news', () => {
  renderScreen(
    <TurnTransitionScreen
      data={{
        fromTurn: 1,
        toTurn: 2,
        statDeltas: [{ labelKey: 'stat.inflation', delta: 2, icon: 'banknote', inverse: true }],
        headlineKey: 'transition.headline.quiet',
        hookKey: 'transition.hook.default',
      }}
      onDismiss={vi.fn()}
    />,
  );
  expect(screen.getByText('+2')).toHaveClass('text-crimson-400');
});
