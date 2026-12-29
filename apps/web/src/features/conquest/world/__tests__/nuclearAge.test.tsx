import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TECHNOLOGIES, atomOf, capitalCell, createConquestGame } from '@republica/game-engine';
import type { Atom, ConquestState } from '@republica/game-engine';
import { razedIn } from '../../../../components/country-map/map3d/aftermath.js';
import { provinceSites } from '../../../../components/country-map/map3d/settlements.js';
import { initI18n } from '../../../../lib/i18n.js';
import ConquestScreen from '../../ConquestScreen.js';
import { useConquestStore } from '../../conquestStore.js';
import { AtomTab } from '../atom/AtomTab.js';
import { LaunchOrder } from '../atom/LaunchOrder.js';
import { useWorldStore } from '../worldStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../ai/GuideBox.js', () => ({ GuideBox: () => null }));
vi.mock('../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));

const CORDOBA = capitalCell('14');
const everyTech = { done: TECHNOLOGIES.map(({ id }) => id), current: null, progress: 0 };

function gameOf(startAs: 'civilian' | 'president'): ConquestState {
  const game = createConquestGame(3, {
    playerName: 'Ana',
    home: startAs === 'president' ? '02' : '14',
    world: true,
    startAs,
    ...(startAs === 'president' && { scenarioId: 'libertad_avanza_2023' }),
  });
  return {
    ...game,
    pendingEvent: null,
    player: { ...game.player, funds: 500 },
    ...(game.presidency && { presidency: { ...game.presidency, cardId: null } }),
    world: { ...game.world!, cards: [], research: everyTech },
  };
}

const withAtom = (game: ConquestState, part: Partial<Atom>): ConquestState => ({
  ...game,
  world: { ...game.world!, atom: { ...atomOf(game), ...part } },
});

const show = (game: ConquestState) => act(() => useConquestStore.setState({ game, selected: null }));
const stored = () => atomOf(useConquestStore.getState().game!);
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const mountScreen = () =>
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, record: null, selected: null });
  useWorldStore.getState().reset();
});

afterEach(cleanup);

describe('the nuclear age', () => {
  it('shows the clock and who has the bomb, and leaves the programme to the president', () => {
    render(<AtomTab game={withAtom(gameOf('civilian'), { alarm: 82 })} />);
    expect(screen.getByRole('meter', { name: 'Alarma nuclear' })).toHaveAttribute('aria-valuenow', '82');
    expect(screen.getByText(/Rusia/)).toBeInTheDocument();
    expect(screen.getByText(/Solo quien preside el país decide/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /programa/i })).toBeNull();
  });

  it('lets a president with the technology start the programme', () => {
    show(gameOf('president'));
    render(<AtomTab game={useConquestStore.getState().game!} />);
    fireEvent.click(button(/Empezar el programa/));
    expect(stored().progress).toBe(0);
  });

  it('lists what is missing and keeps the button off until all of it is true', () => {
    const armed = withAtom(gameOf('president'), { treaty: false, progress: 100, tested: true, warheads: 2 });
    render(<LaunchOrder game={armed} nation="ru" name="Rusia" />);
    const needs = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(needs.some((need) => need.dataset.met === 'true')).toBe(true);
    expect(needs.some((need) => need.dataset.met === 'false')).toBe(true);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('has no button without a warhead', () => {
    const { container } = render(<LaunchOrder game={gameOf('president')} nation="ru" name="Rusia" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('marks ruins and the next target on the map', () => {
    show(
      withAtom(gameOf('civilian'), {
        ruins: [capitalCell('82')],
        incoming: { nation: 'ru', cell: CORDOBA },
        fallout: { '82': 80 },
      }),
    );
    mountScreen();
    expect(screen.getByRole('img', { name: 'Ruinas de Santa Fe' })).toBeInTheDocument();
    expect(document.querySelector('.flat-incoming')).not.toBeNull();
    expect(document.querySelectorAll('.flat-ash')).toHaveLength(1);
  });

  it('builds nothing where a city was erased', () => {
    const razed = razedIn([{ cell: capitalCell('82'), name: 'Ruinas de Santa Fe' }]);
    expect([...razed]).toEqual(['82']);
    expect(provinceSites('82', 0.5, razed)).toHaveLength(provinceSites('82', 0.5).length - 1);
  });

  it('tells how the story ended under the bomb', () => {
    const game = gameOf('civilian');
    const ending = { turn: game.turn, kind: 'world', news: 'vaporized', province: '14' } as const;
    show({ ...game, isOver: true, log: [...game.log, ending] });
    mountScreen();
    expect(screen.getByText('Te alcanzó la bomba')).toBeInTheDocument();
  });
});
