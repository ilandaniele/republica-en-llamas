import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderScreen } from '../../../app/__tests__/support/classicRun.js';
import { initI18n } from '../../../lib/i18n.js';
import { useGameStore } from '../../../stores/gameStore.js';
import HomeScreen from '../HomeScreen.js';

const navigate = vi.hoisted(() => vi.fn());
vi.mock('@gsap/react', () => ({ useGSAP: () => ({ contextSafe: (run: unknown) => run }) }));
vi.mock('../../../lib/playtest.js', () => ({ isPlaytestMode: true }));
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigate,
}));

const pick = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('home menu', () => {
  beforeEach(async () => {
    localStorage.clear();
    navigate.mockClear();
    await initI18n();
    useGameStore.getState().resetGame();
    useGameStore.setState({ gameState: null, careerStart: null, scenarioId: null });
    renderScreen(<HomeScreen />);
  });
  afterEach(cleanup);

  it('opens the president select for a quick card game', async () => {
    pick('Presidente');
    expect(screen.getByRole('button', { name: 'Presidente' })).toHaveAttribute('aria-pressed', 'true');
    pick('Jugar');
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/president'));
    expect(useGameStore.getState().careerStart).toBeNull();
  });

  it('opens the conquest alone or with friends', () => {
    pick('Tu historia');
    pick('Jugar');
    expect(navigate).toHaveBeenLastCalledWith('/conquista');
    pick('Jugar con amigos');
    expect(navigate).toHaveBeenLastCalledWith('/conquista/online');
  });

  it('starts a career from the chosen office', async () => {
    pick('Carrera política');
    pick('Gobernador');
    pick('Jugar');
    expect(useGameStore.getState().careerStart).toBe('governor');
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/president'));
  });

  it('offers the run of each mode and warns only where it would be replaced', async () => {
    await act(async () => {
      const store = useGameStore.getState();
      await store.startNewGame('normal');
      store.setCareerStart('mayor');
      await store.startNewGame('normal');
    });
    pick('Presidente');
    expect(screen.getByText(/reemplaza la presidencia/)).toBeTruthy();
    pick('Carrera política');
    expect(screen.getByText(/reemplaza la carrera/)).toBeTruthy();
    pick('Tu historia');
    expect(screen.queryByText(/reemplaza/)).toBeNull();

    pick('Seguir la presidencia, turno 1');
    expect(navigate).toHaveBeenLastCalledWith('/game');
    expect(useGameStore.getState().gameState?.career).toBeFalsy();
  });

  it('asks for Full Access on a locked era instead of starting it', () => {
    pick('Épocas históricas');
    fireEvent.click(screen.getAllByRole('button', { name: /Acceso Total/ })[0]!);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
    expect(useGameStore.getState().scenarioId).toBeNull();
  });
});
