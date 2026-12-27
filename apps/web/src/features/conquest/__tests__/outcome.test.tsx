import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import { useConquestStore } from '../conquestStore.js';
import { OutcomeNotice, SpentActions } from '../OutcomeNotice.js';
import { readSave } from '../readSave.js';

vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));

const newGame = () => createConquestGame(3, { playerName: 'Ana', home: '14' });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
});

describe('what an order did', () => {
  it('says the change and the actions left, and forgets it with the turn', () => {
    const game = newGame();
    act(() => useConquestStore.setState({ game: { ...game, player: { ...game.player, path: 'worker' } } }));
    render(<OutcomeNotice />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    act(() => useConquestStore.getState().act({ type: 'work' }));
    expect(screen.getByRole('status')).toHaveTextContent('+8 fondos');
    expect(screen.getByRole('status')).toHaveTextContent(/Te quedan? .* acci/);
    act(() => useConquestStore.getState().endTurn());
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('explains why the buttons are off once the actions are spent', () => {
    const { rerender } = render(<SpentActions actionPoints={1} />);
    expect(screen.queryByText(/Ya usaste todas/)).not.toBeInTheDocument();
    rerender(<SpentActions actionPoints={0} />);
    expect(screen.getByText(/Ya usaste todas/)).toBeInTheDocument();
  });
});

describe('a save from the board of 40 turns', () => {
  it('opens in the living world, outside the ranking', () => {
    const save = readSave(JSON.parse(JSON.stringify({ game: newGame(), record: null })))!;
    expect(save.game.world).toBeDefined();
    expect(save.record).toBeNull();
  });
});
