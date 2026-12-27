import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CELLS_TO_RISE, createConquestGame } from '@republica/game-engine';
import type { ConquestPlayer, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { useConquestStore } from '../conquestStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const HOME = '50';

function game(player: Partial<ConquestPlayer>, cells?: number): ConquestState {
  const base = createConquestGame(5, { playerName: 'Ana', home: HOME });
  return {
    ...base,
    player: { ...base.player, funds: 100, party: 'izquierda', ...player },
    ...(cells && { cells }),
  };
}

const current = () => useConquestStore.getState().game!;

function mount(state: ConquestState, selected: string | null = null) {
  act(() => useConquestStore.setState({ game: state, selected, order: null }));
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
}

const cellButton = () => screen.getByRole<HTMLButtonElement>('button', { name: /Armar una célula/ });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
});

afterEach(cleanup);

describe('Conquest uprising', () => {
  it('plants a cell and shows the risk of being found', () => {
    mount(game({ renown: 45 }));
    expect(screen.queryByText(/Riesgo de que te descubran/)).toBeNull();
    fireEvent.click(cellButton());
    expect(current().cells).toBe(1);
    expect(screen.getByText('Células listas: 1 de 4')).toBeTruthy();
    expect(screen.getByText(/Riesgo de que te descubran al terminar el turno: \d+%/)).toBeTruthy();
  });

  it('says why a little-known civilian cannot plant cells', () => {
    mount(game({ renown: 10 }));
    expect(cellButton().disabled).toBe(true);
    expect(screen.getByText(/siguen a un civil con partido y 40 de renombre/)).toBeTruthy();
  });

  it('offers the civil war at peace only with the cells ready, with its odds', () => {
    mount(game({ renown: 45 }, CELLS_TO_RISE - 1));
    expect(screen.queryByRole('button', { name: /guerra civil/ })).toBeNull();
    cleanup();
    mount(game({ renown: 45 }, CELLS_TO_RISE));
    const rise = screen.getByRole('button', { name: /Levantar Mendoza y empezar la guerra civil/ });
    fireEvent.click(rise);
    expect(current().player.status).toBe('active');
    const step = screen.getByRole('group', { name: '¿Empezar la guerra civil?' });
    expect(step.textContent).toMatch(
      /\d+% de ganar la primera batalla\. Salen 12 rebeldes contra \d+ tropas/,
    );
    expect(step.textContent).toMatch(/Si perdés, se termina la partida con \d+ puntos/);
    fireEvent.click(screen.getByRole('button', { name: /Sí, empezar la guerra civil/ }));
    expect(current().log.some(({ kind }) => kind === 'rising')).toBe(true);
    expect(screen.getByText(/Mendoza se levantó|aplastaron el levantamiento en Mendoza/)).toBeTruthy();
  });

  it('backs out of the civil war from the keyboard, with the focus where it was', () => {
    mount(game({ renown: 45 }, CELLS_TO_RISE));
    const rise = screen.getByRole('button', { name: /Levantar Mendoza/ });
    const question = () => screen.queryByRole('group', { name: '¿Empezar la guerra civil?' });
    for (const leave of [
      (cancel: HTMLElement) => fireEvent.click(cancel),
      (cancel: HTMLElement) => fireEvent.keyDown(cancel, { key: 'Escape' }),
    ]) {
      fireEvent.click(rise);
      const cancel = screen.getByRole('button', { name: 'Todavía no' });
      expect(document.activeElement).toBe(cancel);
      leave(cancel);
      expect(question()).toBeNull();
      expect(document.activeElement).toBe(rise);
    }
    expect(current().cells).toBe(CELLS_TO_RISE);
  });

  it('lets an official with old cells disband them', () => {
    mount(game({ office: 'concejal', renown: 45 }, 2));
    fireEvent.click(screen.getByRole('button', { name: /Disolver las células/ }));
    expect(current().cells).toBeUndefined();
    expect(current().player.funds).toBe(100);
    expect(screen.queryByText('Preparar un levantamiento')).toBeNull();
  });

  it('hides the plot from officials without cells', () => {
    mount(game({ office: 'concejal', renown: 45 }));
    expect(screen.queryByText('Preparar un levantamiento')).toBeNull();
  });
});

describe('Conquest training at peace', () => {
  it('lets a commander train, at the peacetime price and with its consequences', () => {
    mount(game({ party: 'pj', office: 'gobernador' }), HOME);
    const train = screen.getByRole('button', { name: /Entrenar: Ejército/ });
    expect(train.textContent).toMatch(/-3 apoyo · \+4 malestar.*25 de plata/);
    expect(screen.getByText(/cuesta 25 de plata en lugar de 10/)).toBeTruthy();
    fireEvent.click(train);
    expect(current().player.funds).toBe(75);
  });
});
