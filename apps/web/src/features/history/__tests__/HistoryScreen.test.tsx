import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

const run = {
  id: 'run-1',
  difficulty: 'normal',
  turns_survived: 47,
  created_at: '2026-12-01T00:00:00Z',
  game_over_reason: 'election_loss',
  score: 1200,
  is_win: false,
  run_events: [
    { turn_number: 1, card_id: 'char_min_001', choice_index: 1 },
    { turn_number: 2, card_id: 'retired_card', choice_index: 0 },
  ],
};

const useAuth = vi.hoisted(() => vi.fn());
const useRunHistory = vi.hoisted(() => vi.fn());
vi.mock('../../../hooks/useAuth.js', () => ({ useAuth }));
vi.mock('../../../app/routes.js', () => ({ prefetchOnIntent: () => ({}) }));
vi.mock('../useRunHistory.js', () => ({ useRunHistory }));
vi.mock('../useAchievements.js', () => ({ useAchievements: () => ({ data: undefined }) }));

const { default: HistoryScreen } = await import('../HistoryScreen.js');

function renderHistory(query: object, user: { id: string } | null = { id: 'alice' }) {
  useAuth.mockReturnValue({ user });
  useRunHistory.mockReturnValue(query);
  return render(<HistoryScreen />, { wrapper: MemoryRouter });
}

afterEach(cleanup);

describe('HistoryScreen', () => {
  it('names difficulty, ending and cards instead of showing internal ids', () => {
    const { container } = renderHistory({ data: [run] });
    const summary = container.querySelector('summary');
    expect(summary).toHaveTextContent(/Derrota electoral.*Normal — Turno 47.*1\.200/);
    expect(screen.getByText('CAPUTO PIDE AUDIENCIA')).toBeInTheDocument();
    expect(screen.getByText('Pedirle que presente todo por escrito')).toBeInTheDocument();
    expect(screen.queryByText(/char_min_001|retired_card|election_loss|gameover\.|difficulty\./)).toBeNull();
    expect(screen.queryByText(/\/50/)).toBeNull();
  });

  it('offers to try again when the history does not load', () => {
    const refetch = vi.fn();
    renderHistory({ isError: true, refetch });
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar tu historial');
    fireEvent.click(screen.getByRole('button', { name: 'Probar otra vez' }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it('invites a guest to sign in or create an account', () => {
    renderHistory({}, null);
    expect(screen.getByRole('heading', { name: 'Historial de partidas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrarse' })).toBeInTheDocument();
  });
});
