import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FLASHPOINT_KINDS, PLACES, createConquestGame } from '@republica/game-engine';
import type { ConquestState, ConquestWorld, FieldUnit } from '@republica/game-engine';
import { i18n, initI18n } from '../../../../lib/i18n.js';
import ConquestScreen from '../../ConquestScreen.js';
import { useConquestStore } from '../../conquestStore.js';
import { openTroubles, pressPhoto } from '../paper/frontPage.js';
import { unitKit, unitName } from '../unitNames.js';
import { useWorldStore } from '../worldStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../ai/GuideBox.js', () => ({ GuideBox: () => null }));
vi.mock('../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => true }),
}));

const PORT = PLACES.find(({ kind }) => kind === 'port')!.cell;

function outlaw(part: Partial<ConquestWorld> = {}): ConquestState {
  const game = createConquestGame(3, { playerName: 'Ana', home: '14', world: true });
  return {
    ...game,
    pendingEvent: null,
    player: { ...game.player, funds: 100 },
    world: { ...game.world!, cards: [], outlaw: true, hero: { cell: PORT, moves: 0 }, ...part },
  };
}

const { t } = i18n;
const unit = (part: Partial<FieldUnit>): FieldUnit => ({
  id: 1,
  side: 'state',
  type: 'armor',
  cell: PORT,
  strength: 8,
  moves: 0,
  hasFought: false,
  ...part,
});

function open(game: ConquestState, panel: 'self' | 'paper') {
  act(() => useConquestStore.setState({ game, selected: null }));
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
  act(() => useWorldStore.getState().open(panel));
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useWorldStore.getState().reset();
});
afterEach(cleanup);

describe('an armed organisation', () => {
  it('is founded with the kind and the name the player gives it', async () => {
    open(outlaw(), 'self');
    await screen.findByRole('heading', { name: t('conquest.world.group.title') }, { timeout: 5000 });
    const found = screen.getByRole('button', {
      name: new RegExp(`^${t('conquest.world.group.found')}`),
    });
    expect(found).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: /guerrilla/i }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: ' Los Ceibos ' } });
    fireEvent.click(found);
    expect(useConquestStore.getState().game!.world!.group).toEqual({
      kind: 'guerrilla',
      name: 'Los Ceibos',
      zones: [],
    });
    expect(screen.getByRole('heading', { name: 'Los Ceibos' })).toBeInTheDocument();
  });

  it('lists the ground it holds and what it pays', async () => {
    open(outlaw({ group: { kind: 'cartel', name: 'Los Ceibos', zones: [PORT] } }), 'self');
    const section = (await screen.findByRole('heading', { name: 'Los Ceibos' })).closest('section')!;
    expect(within(section).getAllByRole('button')).toHaveLength(1);
  });
});

describe('the newspaper', () => {
  const flashpoints: ConquestWorld['flashpoints'] = [
    { kind: 'epidemic', nation: 'cn', stage: 1, since: 1 },
    { kind: 'border_clash', nation: 'fr', rival: 'de', stage: 3, since: 1 },
  ];

  it('opens with the worst that goes on abroad', async () => {
    open(outlaw({ flashpoints }), 'paper');
    const stories = await screen.findAllByRole('article');
    expect(stories).toHaveLength(2);
    expect(within(stories[0]!).getByRole('heading')).toHaveTextContent(/Francia.*Alemania/);
    expect(openTroubles(outlaw({ flashpoints }))[0]!.kind).toBe('border_clash');
  });

  it('has a press photo for every kind of trouble', async () => {
    const photos = Object.keys(import.meta.glob('../../../../../public/press/*.webp', { query: '?url' })).map(
      (path) => path.replace('../../../../../public', ''),
    );
    expect(photos.sort()).toEqual(FLASHPOINT_KINDS.map(pressPhoto).sort());
    open(outlaw({ flashpoints }), 'paper');
    const stories = await screen.findAllByRole('article');
    expect(stories[0]!.querySelector('img')).toHaveAttribute('src', '/press/border_clash.webp');
  });

  it('tells the topics of the real news from the invented ones, and where they come from', async () => {
    const [first, second] = flashpoints!;
    const today = { day: '2026-12-26', topics: [] };
    open(outlaw({ flashpoints: [{ ...first!, real: true }, second!], today }), 'paper');
    const stories = await screen.findAllByRole('article');
    const mark = t('conquest.world.paper.real');
    expect(stories.map((story) => within(story).queryByText(mark) !== null)).toEqual([false, true]);
    expect(screen.getByText(/26 de diciembre de 2026.*ficción/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Fuente: GDELT Project' })).toHaveAttribute(
      'href',
      'https://www.gdeltproject.org/',
    );
  });

  it('names no source in a game without real news', async () => {
    open(outlaw({ flashpoints }), 'paper');
    await screen.findAllByRole('article');
    expect(screen.queryByRole('link', { name: /GDELT/ })).toBeNull();
  });

  it('says so when the world is calm', async () => {
    open(outlaw({ flashpoints: [] }), 'paper');
    expect(await screen.findByText(i18n.t('conquest.world.paper.quiet'))).toBeInTheDocument();
  });
});

describe('the names of units', () => {
  const game = outlaw({ group: { kind: 'cartel', name: 'Los Ceibos', zones: [] } });

  it('are the ones of the Argentine army, with what they carry', () => {
    const tanks = unit({ badge: 0 });
    expect(unitName(t, game, tanks)).toBe('Regimiento de Caballería de Tanques 8');
    expect(unitKit(t, tanks)).toContain('TAM');
  });

  it('carry the country of a foreign force and the name of an organisation', () => {
    expect(unitName(t, game, unit({ side: 'foreign', nation: 'cl' }))).toContain('Chile');
    expect(unitKit(t, unit({ side: 'foreign', nation: 'cl' }))).toContain('Leopard');
    expect(unitName(t, game, unit({ side: 'resistance', type: 'rebels' }))).toContain('Los Ceibos');
  });

  it('fall back to the kind of unit in games saved before names existed', () => {
    expect(unitName(t, game, unit({}))).toBe(i18n.t('conquest.world.unit.armor'));
    expect(unitKit(t, unit({}))).toBe('');
  });
});
