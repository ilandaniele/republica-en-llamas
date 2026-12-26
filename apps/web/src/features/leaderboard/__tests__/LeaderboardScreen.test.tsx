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
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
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

    fireEvent.click(screen.getByRole('button', { name: 'Tu historia' }));
    expect(screen.queryByRole('button', { name: 'Desafío de hoy' })).not.toBeInTheDocument();
    expect(await screen.findByText(/Todavía no hay historias/)).toBeInTheDocument();
    expect(apiGet).toHaveBeenLastCalledWith('conquest/stories?group=civilian', { cache: 'no-cache' });
  });

  it('gives each cast of the endless game its own table', async () => {
    apiGet.mockImplementation(async (path: string) =>
      path.endsWith('figure') ? [{ ...CONQUEST_ENTRY, character: 'mayor' }] : [],
    );
    mount('/leaderboard?mode=conquest');
    fireEvent.click(await screen.findByRole('button', { name: 'Alguien importante' }));
    expect(await screen.findByText('jugador_ana')).toBeInTheDocument();
    expect(
      screen.getByText('Empezó como Intendente · La Convertibilidad · empezó en guerra'),
    ).toBeInTheDocument();
  });

  it('keeps the games of forty turns, those started as president apart', async () => {
    mount('/leaderboard?mode=forty');
    fireEvent.click(screen.getByRole('button', { name: 'Desde la presidencia' }));
    expect(await screen.findByText('jugador_ana')).toBeInTheDocument();
    expect(screen.getByText('Presidente · 12 turnos')).toBeInTheDocument();
    expect(screen.getByText('La Convertibilidad · empezó en guerra')).toBeInTheDocument();
    expect(screen.getByText('Vos')).toBeInTheDocument();
  });

  it('has an online ranking by wins and finds you by your public name', async () => {
    const rows = [
      { username: 'jugador_ana', wins: 3, matches: 5, best_score: 1240 },
      { username: 'jugador_beto', wins: 1, matches: 1, best_score: 80 },
    ];
    apiGet.mockImplementation(async (path: string) =>
      path === 'profile' ? { username: 'jugador_beto' } : rows,
    );
    mount('/leaderboard');
    fireEvent.click(screen.getByRole('button', { name: 'Online' }));
    expect(await screen.findByText('Ganó 3 de 5 partidas')).toBeInTheDocument();
    expect(screen.getByText('Mejor puntaje: 1.240')).toBeInTheDocument();
    expect(screen.getByText('Ganó 1 de 1 partida')).toBeInTheDocument();
    expect((await screen.findByText('Vos')).closest('li')).toHaveTextContent('jugador_beto');
    expect(apiGet).toHaveBeenCalledWith('conquest/online-leaderboard', { cache: 'no-cache' });
  });

  it('explains an empty online ranking and lets you retry a failed one', async () => {
    apiGet.mockRejectedValue(new Error('down'));
    mount('/leaderboard?mode=online');
    expect(screen.getByText('Cargando tabla...')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la tabla');
    apiGet.mockResolvedValue([]);
    fireEvent.click(screen.getByRole('button', { name: 'Probar otra vez' }));
    expect(await screen.findByText(/Todavía no hay partidas online/)).toBeInTheDocument();
  });
});
