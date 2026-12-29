import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_UNPAID_TURNS, createConquestGame, endConquestTurn } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { useConquestStore } from '../conquestStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../ai/GuideBox.js', () => ({ GuideBox: () => null }));
vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../cloud/useTodaysNews.js', () => ({ useTodaysNews: () => null }));
vi.mock('../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const HOME = '14';
const newVoter = () => createConquestGame(3, { playerName: 'Ana', home: HOME, startAs: 'voter' });
const current = () => useConquestStore.getState().game!;
const button = (name: RegExp | string) => screen.getByRole('button', { name });

function open(game: ConquestState | null, selected: string | null = null) {
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
  act(() => useConquestStore.setState({ game, selected }));
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, selected: null, record: null });
});

afterEach(cleanup);

describe('ordinary citizen mode', () => {
  it('is one of the civilians to play as, with the month at home on screen', () => {
    open(null);
    fireEvent.click(button('Un civil'));
    fireEvent.click(screen.getByRole('radio', { name: /^Familia que vota/ }));
    fireEvent.click(button('Empezar'));
    expect(current().household).toEqual({ unpaidTurns: 0, voted: null });
    expect(screen.getByRole('region', { name: 'Tu casa', hidden: true })).toBeInTheDocument();
  });

  it('shows the month at home and hides the political career', () => {
    open(newVoter(), HOME);
    const home = screen.getByRole('region', { name: 'Tu casa' });
    expect(within(home).getAllByRole('listitem')).toHaveLength(6);
    expect(within(home).getByText(/^Este mes: \d+ de plata$/)).toBeInTheDocument();
    for (const name of [/partido propio/i, /Contratar custodia/, /^Militar/])
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
  });

  it('marches and helps at the soup kitchen', () => {
    open(newVoter());
    const { unrest } = current().provinces[HOME]!;
    fireEvent.click(button(/^Ir a la marcha/));
    expect(current().provinces[HOME]!.unrest).toBeGreaterThan(unrest);
    fireEvent.click(button(/^Ayudar en el comedor/));
    expect(current().player.funds).toBeLessThan(newVoter().player.funds);
  });

  it('warns about unpaid months and ends when the player leaves the country', () => {
    const game = newVoter();
    const broke: ConquestState = {
      ...game,
      player: { ...game.player, funds: 0 },
      household: { unpaidTurns: MAX_UNPAID_TURNS - 1, voted: null },
    };
    open(broke);
    expect(screen.getByText(/^No cubriste los gastos 3 de 4 turnos/)).toBeInTheDocument();
    act(() => useConquestStore.setState({ game: endConquestTurn(broke) }));
    expect(screen.getByRole('heading', { name: 'Te fuiste del país' })).toBeInTheDocument();
    expect(screen.getByText(/pasaje en Ezeiza/)).toBeInTheDocument();
  });
});
