import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { initGame } from '@republica/game-engine';
import { renderScreen } from '../../../app/__tests__/support/classicRun.js';
import { initI18n } from '../../../lib/i18n.js';
import { useGameStore } from '../../../stores/gameStore.js';
import { ResultPanel } from '../ResultPanel.js';

vi.mock('../GameOverActions.js', () => ({ GameOverActions: () => null }));

const gameState = { ...initGame('normal', 1, 'es'), turn: 40, score: 4343 };

beforeAll(() => initI18n());
beforeEach(() => useGameStore.setState({ gameState, personalBest: null, isCounterfactual: false }));
afterEach(cleanup);

describe('ResultPanel', () => {
  it('celebrates a record and says which one it beat', () => {
    useGameStore.setState({ personalBest: { turns: 30, score: 3200 } });
    renderScreen(<ResultPanel gameState={gameState} />);
    expect(screen.getByText('¡Nuevo récord!')).toBeInTheDocument();
    expect(screen.getByText('Antes: 3.200 puntos en 30 turnos')).toBeInTheDocument();
    expect(useGameStore.getState().personalBest).toEqual({ turns: 40, score: 4343 });
  });

  it('shows the record still to beat', () => {
    useGameStore.setState({ personalBest: { turns: 40, score: 5000 } });
    renderScreen(<ResultPanel gameState={gameState} />);
    expect(screen.queryByText('¡Nuevo récord!')).toBeNull();
    expect(screen.getByText('Tu récord: 5.000 puntos en 40 turnos')).toBeInTheDocument();
  });

  it('keeps an alternative run out of the record', () => {
    useGameStore.setState({ isCounterfactual: true });
    renderScreen(<ResultPanel gameState={gameState} />);
    expect(screen.queryByText(/récord/)).toBeNull();
    expect(useGameStore.getState().personalBest).toBeNull();
  });
});
