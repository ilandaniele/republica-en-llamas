import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame, foreignCityCell } from '@republica/game-engine';
import type { AbroadLife, ConquestState, WorldCard } from '@republica/game-engine';
import { initI18n } from '../../../../lib/i18n.js';
import ConquestScreen from '../../ConquestScreen.js';
import { useConquestStore } from '../../conquestStore.js';
import { useWorldMap } from '../map/useWorldMap.js';
import { useWorldStore } from '../worldStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../ai/GuideBox.js', () => ({ GuideBox: () => null }));
vi.mock('../../ai/OwnAnswer.js', () => ({ OwnAnswer: () => null }));
vi.mock('../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../cloud/useTodaysNews.js', () => ({ useTodaysNews: () => null }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => true }),
}));

const MONTEVIDEO = foreignCityCell('uy')!;
/** Two rows of the map up the country. */
const INLAND = MONTEVIDEO - 2 * 60;
const HOME = createConquestGame(3, { playerName: 'Ana', home: '30', world: true, startAs: 'civilian' });
const atHome: ConquestState = { ...HOME, pendingEvent: null, world: { ...HOME.world!, cards: [] } };
const inMontevideo = (life: Partial<AbroadLife> = {}, cards: WorldCard[] = []): ConquestState => ({
  ...atHome,
  world: {
    ...atHome.world!,
    cards,
    hero: { cell: MONTEVIDEO, moves: 20 },
    abroad: { uy: { fame: 0, militancy: 0, attention: 0, ...life } },
  },
});
const mount = (game: ConquestState) => {
  act(() => useConquestStore.setState({ game, selected: null }));
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
  return renderHook(() => useWorldMap(useConquestStore((s) => s.game)!));
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const picked = () => within(screen.getByRole('region', { name: 'Lo que elegiste' }));

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  localStorage.setItem('conquest.guide.seen', '1');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, record: null, selected: null });
  useWorldStore.getState().reset();
});

afterEach(cleanup);

describe('a life in another country', () => {
  it('opens the city of a neighbour from anywhere in it and shows the way', () => {
    const map = mount(atHome);
    act(() => map.result.current!.onCell(INLAND, false));
    expect(picked().getByRole('heading', { name: 'Montevideo' })).toBeInTheDocument();
    expect(picked().getByText('Uruguay')).toBeInTheDocument();
    fireEvent.click(picked().getByRole('button', { name: 'Ir ahí' }));
    expect(useWorldStore.getState()).toMatchObject({ piece: 'hero', goal: MONTEVIDEO });
  });

  it('says why the border is shut and offers no way', () => {
    const map = mount({
      ...atHome,
      world: {
        ...atHome.world!,
        abroad: { uy: { fame: 9, militancy: 0, attention: 0, bannedUntil: atHome.turn + 4 } },
      },
    });
    act(() => map.result.current!.onCell(MONTEVIDEO, false));
    expect(picked().getByText('No te dejan entrar por 4 turnos.')).toBeInTheDocument();
    expect(picked().queryByRole('button', { name: 'Ir ahí' })).toBeNull();
  });

  it('offers what a foreigner can do, and keeps home politics away', () => {
    mount(inMontevideo({ fame: 30 }));
    act(() => useWorldStore.getState().pick('hero'));
    expect(screen.getByRole('tab', { name: 'En este país' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Política' })).toBeNull();
    expect(button(/^Conocer gente de acá/)).toHaveTextContent('Fama en Uruguay +6');
    fireEvent.click(button(/^Buscar un movimiento/));
    expect(screen.getByRole('heading', { name: 'Tres sombrillas en la plaza' })).toBeInTheDocument();
    fireEvent.click(button(/Sumarte a Encuentro de las Orillas/));
    expect(useConquestStore.getState().game!.world!.abroad!.uy!.movement).toBe('centre');
  });

  it('tells in the panel of the player who they are over there', async () => {
    mount(inMontevideo({ fame: 62, militancy: 75, attention: 80, movement: 'left', isResident: true }));
    act(() => useWorldStore.getState().open('self'));
    const life = within(await screen.findByRole('region', { name: 'Tu vida en otros países' }));
    expect(life.getByText(/Movimiento del Puerto/)).toHaveTextContent(
      'Dirigente, Movimiento del Puerto. Con residencia.',
    );
    expect(life.getByRole('meter', { name: 'Fama local' })).toHaveAttribute('aria-valuenow', '62');
    expect(life.getByText(/te expulsan/)).toBeInTheDocument();
  });
});
