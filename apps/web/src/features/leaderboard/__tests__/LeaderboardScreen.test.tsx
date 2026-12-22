import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initI18n } from '../../../lib/i18n.js';
import LeaderboardScreen from '../LeaderboardScreen.js';

const apiGet = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/api.js', () => ({ apiGet, isOfflineMode: false }));
vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: () => ({ user: { id: 'ana' } }) }));

const CONQUEST_ENTRY = {
  id: 'run',
  user_id: 'ana',
  username: 'jugador_ana',
  score: 154,
  turns: 12,
  status: 'dead',
  best_office: 'presidente',
  scenario_id: 'convertibilidad',
  war_mode: true,
  created_at: '2026-12-22T10:00:00Z',
};

function mount(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <LeaderboardScreen />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(async () => {
  localStorage.setItem('language', 'es');
  await initI18n();
  apiGet.mockReset();
  apiGet.mockImplementation(async (path: string) => (path.includes('president') ? [CONQUEST_ENTRY] : []));
});

describe('LeaderboardScreen', () => {
  it('opens on the classic ranking and switches to conquest', async () => {
    mount('/leaderboard');
    expect(await screen.findByText(/Aún no hay puntajes/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Desafío de hoy' })).toBeInTheDocument();
    expect(apiGet).toHaveBeenLastCalledWith('leaderboard', { cache: 'no-cache' });

    fireEvent.click(screen.getByRole('button', { name: 'Conquista' }));
    expect(screen.queryByRole('button', { name: 'Desafío de hoy' })).not.toBeInTheDocument();
    expect(await screen.findByText(/Aún no hay puntajes/)).toBeInTheDocument();
    expect(apiGet).toHaveBeenLastCalledWith('conquest/leaderboard?start=civilian', { cache: 'no-cache' });
  });

  it('keeps games started as president in their own table', async () => {
    mount('/leaderboard?mode=conquest');
    fireEvent.click(screen.getByRole('button', { name: 'Desde la presidencia' }));
    expect(await screen.findByText('jugador_ana')).toBeInTheDocument();
    expect(screen.getByText('Presidente · 12 turnos')).toBeInTheDocument();
    expect(screen.getByText('La Convertibilidad · empezó en guerra')).toBeInTheDocument();
    expect(screen.getByText('Vos')).toBeInTheDocument();
  });
});
