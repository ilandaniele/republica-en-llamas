import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../../../lib/i18n.js';
import { useConquestStore } from '../../../conquestStore.js';
import { useWorldStore } from '../../worldStore.js';
import ForcesPanel from '../ForcesPanel.js';

vi.mock('../../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));

function president(): ConquestState {
  const game = createConquestGame(1, {
    playerName: 'Vera',
    home: '02',
    scenarioId: 'libertad_avanza_2023',
    startAs: 'president',
    world: true,
  });
  return {
    ...game,
    pendingEvent: null,
    player: { ...game.player, funds: 500 },
    ...(game.presidency && { presidency: { ...game.presidency, cardId: null } }),
    world: { ...game.world!, cards: [] },
  };
}

const units = () => useConquestStore.getState().game!.world!.units;
const tiles = () => [...document.querySelectorAll<HTMLButtonElement>('.forces-tile')];
const recruits = () => within(screen.getByRole('region', { name: /^Reclutar en/ }));

function Host() {
  const game = useConquestStore((s) => s.game);
  return game && <ForcesPanel game={game} />;
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
  useWorldStore.getState().reset();
  useConquestStore.setState({ game: president() });
  render(<Host />);
});

afterEach(cleanup);

describe('the units panel', () => {
  it('shows a tile for each unit and the orders of the chosen one only', () => {
    expect(tiles()).toHaveLength(units().length);
    expect(screen.getAllByRole('button', { name: 'Disolver' })).toHaveLength(1);
    fireEvent.click(tiles()[1]!);
    expect(tiles().filter((tile) => tile.getAttribute('aria-pressed') === 'true')).toEqual([tiles()[1]]);
  });

  it('recruits the chosen type and adds its tile', () => {
    const before = units().length;
    fireEvent.click(recruits().getByRole('button', { name: /^Policía/ }));
    fireEvent.click(recruits().getByRole('button', { name: /^Reclutar/ }));
    expect(units()).toHaveLength(before + 1);
    expect(units().at(-1)!.type).toBe('police');
    expect(tiles()).toHaveLength(before + 1);
  });

  it('says what a locked type is waiting for', () => {
    fireEvent.click(recruits().getByRole('button', { name: /^Dron/ }));
    expect(recruits().getByText(/^Falta investigar/)).toBeInTheDocument();
    expect(recruits().queryByRole('button', { name: /^Reclutar/ })).not.toBeInTheDocument();
  });
});
