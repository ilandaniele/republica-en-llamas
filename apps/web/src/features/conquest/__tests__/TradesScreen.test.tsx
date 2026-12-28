import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame, triggerConquestEvent } from '@republica/game-engine';
import type { ConquestLife, ConquestPlayer, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { useConquestStore } from '../conquestStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../cloud/useTodaysNews.js', () => ({ useTodaysNews: () => null }));
vi.mock('../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const HOME = '14';
const newGame = () => createConquestGame(3, { playerName: 'Ana', home: HOME });

function gameWith(player: Partial<ConquestPlayer>, life: Partial<ConquestLife> = {}): ConquestState {
  const game = newGame();
  const { path } = { ...game.player, ...player };
  const chapters = path === 'none' ? [] : [{ trade: path, from: 1, to: null, rank: player.rank ?? 0 }];
  return {
    ...game,
    player: { ...game.player, ...player },
    life: { ...game.life!, chapters, ...life },
  };
}

function open(game: ConquestState, selected: string | null = null) {
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
  act(() => useConquestStore.setState({ game, selected }));
}

const current = () => useConquestStore.getState().game!;
const button = (name: RegExp | string) => screen.getByRole('button', { name });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, selected: null });
});

afterEach(cleanup);

describe('trades on the Conquest screen', () => {
  it('shows twelve trades three at a time, each with what it is good at', () => {
    open(newGame());
    const groups = within(screen.getByRole('group', { name: 'Tipos de trabajo' })).getAllByRole('button');
    expect(groups.map((group) => group.textContent)).toEqual(['Barrio', 'Fuerzas', 'Fama', 'Plata']);
    expect(button(/^Médico.*Calma tu provincia/)).toBeEnabled();
    expect(screen.queryByRole('button', { name: /^Periodista/ })).not.toBeInTheDocument();

    fireEvent.click(button('Fama'));
    expect(button('Fama')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(button(/^Periodista/));
    expect(current().player.path).toBe('journalist');
    expect(screen.getByText(/Con rango 1 se abre tu acción especial/)).toBeInTheDocument();
    expect(screen.getByText('Podés cambiar de trabajo desde el turno 6.')).toBeInTheDocument();
  });

  it('changes trade for a price and keeps the story', () => {
    open({ ...gameWith({ path: 'doctor', rank: 3, funds: 40, renown: 30 }), turn: 9 });
    fireEvent.click(button('Cambiar de trabajo'));
    expect(screen.getByText('Cambiar cuesta 10 de plata y 6 de renombre.')).toBeInTheDocument();
    fireEvent.click(button(/^Docente.*Empezás con rango 1/));
    expect(current().player).toMatchObject({ path: 'teacher', rank: 1, funds: 30, renown: 24 });
    const chapters = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(chapters).toEqual(
      expect.arrayContaining([
        'MédicoTurnos 1 a 9 · rango máximo 3',
        'DocenteTurnos 9 a hoy · rango máximo 1',
      ]),
    );
  });

  it('tells someone with a record why the police will not take them', () => {
    open(gameWith({}, { convicted: true }));
    fireEvent.click(button('Fuerzas'));
    expect(button(/^Policía/)).toBeDisabled();
    expect(screen.getAllByText('Con antecedentes penales no te toman.')).toHaveLength(3);
  });

  it('shows the risk of a live stream before going on air', () => {
    open(gameWith({ path: 'influencer', rank: 2, renown: 20 }), HOME);
    fireEvent.click(button(/^Salir en vivo.*Riesgo de que te cancelen: 37%/));
    expect(current().player.renown).not.toBe(20);
    expect(screen.getByText(/Turno 1: (tu vivo explotó|te cancelaron)/)).toBeInTheDocument();
  });

  it('gives a worker their action from the first day, and a criminal the risk of theirs', () => {
    open(gameWith({ path: 'worker', rank: 0, funds: 50 }), HOME);
    fireEvent.click(button(/^Recuperar una fábrica cerrada.*desempleo/));
    expect(current().player.funds).toBe(42);
    cleanup();
    open(gameWith({ path: 'criminal', rank: 2, heat: 30 }), HOME);
    expect(button(/^Cobrar protección a los comercios.*Riesgo de que te denuncien: 20%/)).toBeEnabled();
  });

  it('calls a strike from the map and lifts it from the player panel', () => {
    open(gameWith({ path: 'union', rank: 2, funds: 40 }), HOME);
    fireEvent.click(button(/^Llamar al paro/));
    expect(current().life!.strike).toEqual({ province: HOME, since: 1 });
    act(() => useConquestStore.setState({ game: { ...current(), turn: 3 }, selected: null }));
    expect(screen.getByText(/^Turnos de paro en .*: 2$/)).toBeInTheDocument();
    fireEvent.click(button(/^Levantar el paro/));
    expect(current().life!.strike).toBeNull();
  });

  it('shows what a card does to the whole country', () => {
    const game = gameWith({ path: 'union', rank: 3 });
    open(triggerConquestEvent(game, 'union_general_strike', HOME));
    expect(screen.getByText('La central llama al paro general')).toBeInTheDocument();
    expect(screen.getAllByText(/En el país: .*malestar/).length).toBeGreaterThan(0);
  });

  it('closes the game with a biography', () => {
    const chapters = [
      { trade: 'athlete' as const, from: 1, to: 12, rank: 4 },
      { trade: 'influencer' as const, from: 12, to: null, rank: 2 },
    ];
    const game = gameWith({ path: 'influencer', rank: 1 }, { chapters });
    open({
      ...game,
      isOver: true,
      turn: 40,
      log: [{ turn: 14, kind: 'election', office: 'intendente', won: true }] as ConquestState['log'],
    });
    const life = screen.getByRole('region', { name: 'Biografía de Ana' });
    expect(life).toHaveTextContent('Empezó de cero en Córdoba.');
    expect(life).toHaveTextContent('DeportistaTurnos 1 a 12 · rango máximo 4');
    expect(life).toHaveTextContent('InfluencerTurnos 12 a 40 · rango máximo 2');
    expect(life).toHaveTextContent('Turno 14: Intendente.');
  });

  it('remembers who began in the Casa Rosada, even after losing office', () => {
    const { presidency: _lost, ...game } = createConquestGame(3, {
      playerName: 'Ana',
      home: HOME,
      scenarioId: 'libertad_avanza_2023',
      startAs: 'president',
    });
    open({ ...game, isOver: true, player: { ...game.player, office: 'civilian' } });
    const life = screen.getByRole('region', { name: /^Biografía de/ });
    expect(life).toHaveTextContent('Llegó a la historia ya como presidente.');
    expect(life).not.toHaveTextContent('Empezó de cero');
  });
});
