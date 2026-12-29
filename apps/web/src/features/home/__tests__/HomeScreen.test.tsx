import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderScreen } from '../../../app/__tests__/support/classicRun.js';
import { initI18n } from '../../../lib/i18n.js';
import { STORY_SAVE } from '../../../lib/savedStory.js';
import { useGameStore } from '../../../stores/gameStore.js';
import HomeScreen from '../HomeScreen.js';

const navigate = vi.hoisted(() => vi.fn());
const accountGames = vi.hoisted(() => ({ data: [] as { id: number }[] }));
vi.mock('../../../hooks/useSavedGames.js', () => ({ useSavedGames: () => accountGames }));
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

  it('opens the president select for a short card game', async () => {
    pick('Un mandato');
    expect(screen.getByRole('button', { name: 'Un mandato' })).toHaveAttribute('aria-pressed', 'true');
    pick('Jugar');
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/president'));
    expect(useGameStore.getState().careerStart).toBeNull();
  });

  it('is one game where the player only picks who to be', () => {
    expect(screen.getByRole('heading', { name: '¿Quién querés ser?' })).toBeInTheDocument();
    for (const [name, group] of [
      ['Un presidente', 'president'],
      ['Alguien importante', 'figure'],
      ['Un civil', 'civilian'],
    ] as const) {
      pick(name);
      pick('Jugar');
      expect(navigate).toHaveBeenLastCalledWith('/jugar', { state: { group, fresh: false } });
    }
    pick('Jugar con amigos');
    expect(navigate).toHaveBeenLastCalledWith('/jugar/online');
  });

  it('goes on with the story in progress instead of starting another', () => {
    cleanup();
    localStorage.setItem(STORY_SAVE, JSON.stringify({ game: { turn: 12, isOver: false } }));
    renderScreen(<HomeScreen />);
    expect(screen.queryByRole('button', { name: 'Jugar' })).toBeNull();
    pick('Partida nueva');
    expect(navigate).toHaveBeenLastCalledWith('/jugar', { state: { group: 'president', fresh: true } });
    pick('Seguir tu historia, turno 12');
    expect(navigate).toHaveBeenLastCalledWith('/jugar');
  });

  it('counts the open game with the account ones, uploaded or not', () => {
    const list = () => screen.queryByRole('button', { name: /^Tus partidas/ });
    const openWith = (ids: number[]) => {
      cleanup();
      accountGames.data = ids.map((id) => ({ id }));
      renderScreen(<HomeScreen />);
    };
    localStorage.setItem(STORY_SAVE, JSON.stringify({ game: { seed: 7, turn: 1, isOver: false } }));
    openWith([7]);
    expect(list()).toBeNull();
    openWith([3]);
    expect(list()).toHaveTextContent('Tus partidas (2)');
    openWith([7, 3]);
    expect(list()).toHaveTextContent('Tus partidas (2)');
    accountGames.data = [];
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
    pick('Un mandato');
    expect(screen.getByText(/reemplaza la presidencia/)).toBeTruthy();
    pick('Carrera política');
    expect(screen.getByText(/reemplaza la carrera/)).toBeTruthy();
    pick('Un civil');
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
