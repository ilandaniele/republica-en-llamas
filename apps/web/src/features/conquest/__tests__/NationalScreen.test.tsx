import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame, syncPresidency, triggerConquestEvent } from '@republica/game-engine';
import type { ConquestPlayer, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { CONQUEST_SAVE_KEY, loadConquestSave, useConquestStore } from '../conquestStore.js';

vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));

const HOME = '50';

function game(player: Partial<ConquestPlayer> = {}, homeUnrest = 50): ConquestState {
  const base = createConquestGame(3, { playerName: 'Ana', home: HOME });
  return {
    ...base,
    player: { ...base.player, ...player },
    provinces: { ...base.provinces, [HOME]: { ...base.provinces[HOME]!, unrest: homeUnrest } },
  };
}

const president = () => syncPresidency(game({ party: 'pj', office: 'presidente', funds: 100 }));

function mount(state: ConquestState, selected: string | null = null) {
  act(() => useConquestStore.setState({ game: state, selected }));
  return render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
}

const current = () => useConquestStore.getState().game!;

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
});

afterEach(cleanup);

describe('Conquest national economy', () => {
  it('shows the economy to a civilian and hides what only a president can do', () => {
    mount(game());
    const economy = screen.getByRole('region', { name: 'Economía del país' });
    expect(within(economy).getByText('12%')).toBeInTheDocument();
    expect(within(economy).getByText('Tranquilo')).toBeInTheDocument();
    expect(screen.queryByText('Medidas de gobierno')).not.toBeInTheDocument();
    expect(screen.queryByText('Tu fortuna mueve el país')).not.toBeInTheDocument();
  });

  it('lets a president print money and warns about the bill', () => {
    mount(president());
    expect(screen.getAllByText('Inflación')).toHaveLength(1);
    fireEvent.click(screen.getByText('Medidas de gobierno'));
    fireEvent.click(screen.getByRole('button', { name: /Emitir pesos/ }));
    expect(current().economy!.bills).toHaveLength(1);
    expect(screen.getByText('Se viene la cuenta: Emitir pesos (turno 4).')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Emitir pesos/ })).toBeDisabled();
    expect(screen.getByText('Disponible en el turno 5')).toBeInTheDocument();
    expect(screen.getByText('Turno 1: el gobierno tomó una medida: Emitir pesos.')).toBeInTheDocument();
  });

  it('declares and lifts the state of siege', () => {
    mount(president());
    fireEvent.click(screen.getByRole('button', { name: /Declarar estado de sitio/ }));
    expect(current().siege).toBe(true);
    expect(screen.getByText('Estado de sitio')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Levantar el estado de sitio/ }));
    expect(current().siege).toBeUndefined();
  });

  it('lets a top business owner move capital', () => {
    mount(game({ path: 'business', rank: 3, funds: 90 }));
    fireEvent.click(screen.getByRole('button', { name: /Inyectar capital/ }));
    expect(current().player.funds).toBe(50);
    fireEvent.click(screen.getByRole('button', { name: /Fugar capitales/ }));
    expect(current().player.rank).toBe(2);
    expect(screen.queryByRole('button', { name: /Fugar capitales/ })).not.toBeInTheDocument();
  });
});

describe('Conquest protests', () => {
  it('names the unrest step and lets a police chief negotiate', () => {
    mount(game({ path: 'police', rank: 2, funds: 40 }), HOME);
    expect(screen.getByRole('meter', { name: 'Malestar' })).toBeInTheDocument();
    expect(screen.getByText(/^Piquetes y disturbios, \d+ de 100$/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Reprimir la protesta: Policía.*% de que empeore/ }),
    ).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: /Negociar con los manifestantes/ }));
    expect(current().provinces[HOME]!.unrest).toBe(40);
    expect(screen.getByText('Turno 1: negociaste con los manifestantes en Mendoza.')).toBeInTheDocument();
  });

  it('offers nothing without command or without a protest', () => {
    mount(game(), HOME);
    expect(screen.queryByRole('button', { name: /Reprimir/ })).not.toBeInTheDocument();
    cleanup();
    mount(game({ path: 'police', rank: 2 }, 20), HOME);
    expect(screen.queryByRole('button', { name: /Reprimir/ })).not.toBeInTheDocument();
  });
});

describe('Conquest neighbours and saves', () => {
  it('names the neighbouring country on its card', () => {
    mount(triggerConquestEvent(game(), 'foreign_aid', '54'));
    expect(screen.getByRole('dialog', { name: 'Ayuda desde Brasil' })).toBeInTheDocument();
  });

  it('gives a save from before the economy one to live in', () => {
    const { economy: _economy, ...saved } = game();
    localStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(saved));
    expect(loadConquestSave()?.game.economy).toMatchObject({ inflation: 12, controls: false, bills: [] });
  });
});
