import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CITIES,
  UNIT_PROFILES,
  WORLD_CARDS,
  capitalCell,
  createConquestGame,
  governorOf,
  heroReach,
  mayorOf,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { initI18n } from '../../../../lib/i18n.js';
import ConquestScreen from '../../ConquestScreen.js';
import { loadConquestSave, useConquestStore } from '../../conquestStore.js';
import manifest from '../../../../assets/image-manifest.json';
import { WORLD_CARD_SCENES, worldCardScene } from '../worldCardScenes.js';
import { provinceName } from '../../labels.js';
import { useWorldMap } from '../map/useWorldMap.js';
import { useWorldStore } from '../worldStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../ai/GuideBox.js', () => ({ GuideBox: () => <p>Guide with AI</p> }));
vi.mock('../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../ai/OwnAnswer.js', () => ({ OwnAnswer: () => null }));
vi.mock('../../cloud/useTodaysNews.js', () => ({ useTodaysNews: () => null }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => true }),
}));

const mount = () =>
  render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );

const cleared = (game: ConquestState): ConquestState => ({
  ...game,
  pendingEvent: null,
  ...(game.presidency && { presidency: { ...game.presidency, cardId: null } }),
  world: { ...game.world!, cards: [] },
});
const civilian = () =>
  cleared(createConquestGame(3, { playerName: 'Ana', home: '14', world: true, startAs: 'civilian' }));
const president = () =>
  cleared(
    createConquestGame(3, {
      playerName: 'Ana',
      home: '02',
      world: true,
      startAs: 'president',
      scenarioId: 'libertad_avanza_2023',
    }),
  );
const show = (game: ConquestState) => act(() => useConquestStore.setState({ game, selected: null }));
const world = () => useConquestStore.getState().game!.world!;
const pickSelf = () => act(() => useWorldStore.getState().pick('hero'));
const button = (name: string | RegExp) => screen.getByRole('button', { name });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  localStorage.setItem('conquest.guide.seen', '1');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, record: null, selected: null });
  useWorldStore.getState().reset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const unit: FieldUnit = {
  id: 90,
  type: 'armor',
  side: 'state',
  cell: capitalCell('14') + 2,
  strength: 8,
  moves: UNIT_PROFILES.armor.moves,
  hasFought: false,
};

describe('living world', () => {
  it('is what a new game starts in, unranked and with its card on the table', () => {
    mount();
    fireEvent.click(button('Empezar'));
    expect(world().hero.cell).toBeGreaterThan(0);
    expect(loadConquestSave()).toMatchObject({ record: null });
    expect(loadConquestSave()!.game.turnLimit).toBeUndefined();
    expect(button(/Terminar turno/)).toBeDisabled();
  });

  it('walks the player to the chosen cell after a confirmation', () => {
    show(civilian());
    mount();
    pickSelf();
    const from = world().hero.cell;
    const to = [...heroReach(useConquestStore.getState().game!).keys()].find((cell) => cell !== from)!;
    act(() => useWorldStore.getState().aim(to));
    expect(world().hero.cell).toBe(from);
    fireEvent.click(button('Ir'));
    expect(world().hero.cell).toBe(to);
    expect(useWorldStore.getState().goal).toBeNull();
  });

  it('starts with nobody picked and shows one thing at a time in the panel', () => {
    show(civilian());
    mount();
    const panel = within(screen.getByRole('region', { name: 'Lo que elegiste' }));
    expect(panel.queryByRole('region', { name: 'Acciones' })).not.toBeInTheDocument();
    fireEvent.click(panel.getByRole('button', { name: /^Ana/ }));
    expect(panel.getByRole('region', { name: 'Acciones' })).toBeInTheDocument();
    act(() => useConquestStore.getState().select('02'));
    expect(useWorldStore.getState().piece).toBeNull();
    expect(panel.getByRole('heading', { name: provinceName('02') })).toBeInTheDocument();
    expect(panel.queryByRole('region', { name: 'Acciones' })).not.toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(useConquestStore.getState().selected).toBeNull();
  });

  it('shows a place with the left button and orders the picked piece with the right one', () => {
    show(civilian());
    const map = renderHook(() => useWorldMap(useConquestStore((s) => s.game)!));
    const to = capitalCell('02');
    pickSelf();
    act(() => map.result.current!.onCell(to, true));
    expect(useWorldStore.getState()).toMatchObject({ piece: 'hero', goal: null });
    expect(world().hero.target ?? world().hero.cell).toBe(to);
    act(() => map.result.current!.onCell(to, false));
    expect(useWorldStore.getState()).toMatchObject({ piece: null, goal: null });
    expect(useConquestStore.getState().selected).toBe('02');
  });

  it('sends the player off with the right button even with nothing picked, and turns them round', () => {
    show(civilian());
    const map = renderHook(() => useWorldMap(useConquestStore((s) => s.game)!));
    const from = world().hero.cell;
    act(() => map.result.current!.onCell(capitalCell('94'), true));
    expect(world().hero).toMatchObject({ target: capitalCell('94') });
    expect(world().hero.cell).not.toBe(from);
    act(() => map.result.current!.onCell(capitalCell('50'), true));
    expect(world().hero.target).toBe(capitalCell('50'));
  });

  it('asks before an attack and says why a place is closed', () => {
    const game = president();
    const unit: FieldUnit = {
      ...game.world!.units.find(({ side }) => side === 'state')!,
      moves: 3,
      hasFought: false,
    };
    const enemy: FieldUnit = { ...unit, id: 9001, side: 'rebels', cell: unit.cell + 1, strength: 2 };
    show({ ...game, world: { ...game.world!, units: [unit, enemy] } });
    const map = renderHook(() => useWorldMap(useConquestStore((s) => s.game)!));
    act(() => useWorldStore.getState().pick(unit.id));
    act(() => map.result.current!.onPiece(enemy.id, true));
    expect(useWorldStore.getState()).toMatchObject({ piece: unit.id, goal: enemy.cell });
    expect(world().units).toHaveLength(2);
    act(() => useWorldStore.getState().pick(null));
    act(() => map.result.current!.onCell(0, true));
    expect(useWorldStore.getState()).toMatchObject({ piece: 'hero', goal: 0 });
  });

  it('opens a city with whoever governs it, how it is and the way there', () => {
    show(civilian());
    mount();
    const map = renderHook(() => useWorldMap(useConquestStore((s) => s.game)!));
    const city = CITIES.find(({ name }) => name === 'Mendoza')!;
    act(() => map.result.current!.onTown(city, false));
    const panel = within(screen.getByRole('region', { name: 'Lo que elegiste' }));
    expect(panel.getByRole('heading', { name: 'Mendoza' })).toBeInTheDocument();
    const game = useConquestStore.getState().game!;
    const [mayor, governor] = within(panel.getByRole('list', { name: 'Quién gobierna' })).getAllByRole(
      'listitem',
    );
    expect(mayor).toHaveTextContent(mayorOf(game, city)!.name);
    expect(mayor).toHaveTextContent(/^Intendent[ea]/);
    expect(governor).toHaveTextContent(governorOf(game, '50').name);
    fireEvent.click(panel.getByRole('button', { name: 'Ir ahí' }));
    expect(useWorldStore.getState()).toMatchObject({ piece: 'hero', goal: city.cell, town: null });
    act(() => map.result.current!.onTown(city, false));
    fireEvent.click(panel.getByRole('button', { name: 'Ver la provincia' }));
    expect(useWorldStore.getState().town).toBeNull();
    expect(useConquestStore.getState().selected).toBe('50');
  });

  it('finds whoever stands in a city from its card, and the city from theirs', () => {
    show(civilian());
    mount();
    pickSelf();
    fireEvent.click(button('Ver Córdoba'));
    expect(useWorldStore.getState()).toMatchObject({ piece: null, town: capitalCell('14') });
    fireEvent.click(
      within(screen.getByRole('list', { name: 'Quién está acá' })).getByRole('button', { name: 'Ana' }),
    );
    expect(useWorldStore.getState()).toMatchObject({ piece: 'hero', town: null });
  });

  it('sends the picked piece to a city with an order, and the camera goes along', () => {
    show(civilian());
    mount();
    const map = renderHook(() => useWorldMap(useConquestStore((s) => s.game)!));
    pickSelf();
    act(() =>
      map.result.current!.onTown(
        CITIES.find(({ name }) => name === 'Mendoza')!,
        true,
      ),
    );
    expect(useWorldStore.getState()).toMatchObject({ piece: 'hero', goal: null, town: null });
    expect(world().hero.target ?? world().hero.cell).toBe(capitalCell('50'));
    expect(useWorldStore.getState().look).toMatchObject({ follow: 'hero' });
  });

  it('keeps a long trip in sight until it ends or is called off', () => {
    show(civilian());
    mount();
    pickSelf();
    act(() => useWorldStore.getState().aim(capitalCell('94')));
    fireEvent.click(button('Ir'));
    expect(screen.getByText(/^De viaje a Ushuaia/)).toBeInTheDocument();
    expect(screen.getByText(/^Llegada en \d+ turnos/)).toBeInTheDocument();
    expect(document.querySelector('.flat-goal[data-under-way]')).toHaveTextContent(/Ushuaia: llegada en/);
    fireEvent.click(button('Dejar el viaje'));
    expect(world().hero.target).toBeUndefined();
    expect(document.querySelector('.flat-goal')).not.toBeInTheDocument();
  });

  it('opens each drawer when the player has a use for it', () => {
    const drawers = () =>
      within(screen.getByRole('navigation', { name: 'Paneles del país' }))
        .getAllByRole('button')
        .map(({ textContent }) => textContent!.replace(/[\d!]/g, ''));
    show(civilian());
    mount();
    expect(drawers()).toEqual(['Vos', 'Diario']);
    show(president());
    expect(drawers()).toEqual(['Vos', 'Diario', 'Unidades', 'Ciencia', 'Mundo', 'Gobierno']);
  });

  it('keeps the guide next to the actions on a desk', () => {
    show(civilian());
    mount();
    pickSelf();
    const card = screen.getByRole('region', { name: 'Acciones' }).parentElement!;
    expect(within(card).getByText('Guide with AI')).toBeInTheDocument();
  });

  it('sorts by kind on the card of the player everything an action can be spent on', () => {
    const game = civilian();
    show({ ...game, player: { ...game.player, path: 'journalist', party: 'ucr' } });
    mount();
    pickSelf();
    const deck = within(screen.getByRole('region', { name: 'Acciones' }));
    const offers = {
      Trabajo: [/Salir a buscar la nota/, /Recaudar fondos/],
      Gente: [/Hablar con la gente/],
      Política: [/Militar en Córdoba/],
      Cuidarte: [/Contratar custodia/],
    };
    for (const [kind, actions] of Object.entries(offers)) {
      fireEvent.click(deck.getByRole('tab', { name: kind }));
      for (const name of actions) expect(deck.getByRole('button', { name })).toBeEnabled();
    }
    expect(deck.queryByRole('button', { name: /refugio/ })).not.toBeInTheDocument();
    show({ ...game, actionPoints: 0 });
    expect(deck.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Viajar']);
    expect(deck.getByText(/Ya usaste todas tus acciones|Usaste/)).toBeInTheDocument();
  });

  it('says what is still closed and how to get to it', async () => {
    show(civilian());
    mount();
    fireEvent.click(button('Vos'));
    const locked = (await screen.findByText('Lo que se abre más adelante')).closest('details');
    expect(locked).toHaveTextContent('CienciaAl llegar a la presidencia.');
  });

  it('walks a new player through a turn', () => {
    localStorage.removeItem('conquest.guide.seen');
    const game = civilian();
    show(game);
    mount();
    const guide = within(screen.getByRole('complementary', { name: 'Tutorial' }));
    expect(guide.getByText('1 de 5')).toBeInTheDocument();
    fireEvent.click(guide.getByRole('button', { name: 'Siguiente' }));
    fireEvent.click(guide.getByRole('button', { name: 'Siguiente' }));
    expect(guide.getByText('3 de 5')).toBeInTheDocument();
    show({ ...game, actionPoints: game.actionPoints - 1 });
    expect(guide.getByText('4 de 5')).toBeInTheDocument();
    show({ ...game, turn: 2 });
    fireEvent.click(guide.getByRole('button', { name: /Listo|Entendido|jugar/i }));
    expect(screen.queryByRole('complementary', { name: 'Tutorial' })).not.toBeInTheDocument();
  });

  it('keeps the tutorial out of the way while a panel is open', async () => {
    localStorage.removeItem('conquest.guide.seen');
    show(civilian());
    mount();
    const tutorial = () => screen.queryByRole('complementary', { name: 'Tutorial' });
    await waitFor(() => expect(tutorial()).toBeInTheDocument());
    const panel = document.body.appendChild(document.createElement('div'));
    panel.setAttribute('role', 'dialog');
    await waitFor(() => expect(tutorial()).not.toBeInTheDocument());
    panel.remove();
    await waitFor(() => expect(tutorial()).toBeInTheDocument());
  });

  it('puts the world card first and applies the answer', () => {
    const game = civilian();
    show({
      ...game,
      world: { ...game.world!, cards: [{ id: 'market_queue', cell: game.world!.hero.cell }] },
    });
    mount();
    const { renown } = game.player;
    fireEvent.click(document.querySelector('.conquest-event-choice')!);
    expect(world().cards).toHaveLength(0);
    expect(useConquestStore.getState().game!.player.renown).toBe(renown + 2);
  });

  it('says what a card costs and lets it pass for nothing', () => {
    const game = civilian();
    const cards = [{ id: 'market_queue', cell: game.world!.hero.cell }];
    show({ ...game, actionPoints: 0, world: { ...game.world!, cards } });
    mount();
    const [first] = document.querySelectorAll<HTMLButtonElement>('.conquest-event-choice');
    expect(first).toBeDisabled();
    expect(first).toHaveTextContent('−1 acción');
    expect(first).toHaveTextContent('No te quedan acciones este turno.');
    expect(screen.getByText(/Esta la tenés que dejar pasar/)).toBeInTheDocument();
    fireEvent.click(button(/No hacer nada/));
    expect(world().cards).toHaveLength(0);
    expect(useConquestStore.getState().game!.actionPoints).toBe(0);
  });

  it('lets the card of a province pass, but not an arrest', () => {
    const game = civilian();
    const pending = (cardId: string) => show({ ...game, pendingEvent: { cardId, province: '14' } });
    pending('arrest');
    mount();
    expect(screen.getByText('Esta hay que responderla. No gasta acciones.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /No hacer nada/ })).not.toBeInTheDocument();
    pending('school_coop');
    fireEvent.click(button(/No hacer nada/));
    expect(useConquestStore.getState().game!.pendingEvent).toBeNull();
    expect(useConquestStore.getState().game!.actionPoints).toBe(game.actionPoints);
  });

  it('has a scene for every card', () => {
    expect(WORLD_CARDS.filter(({ id }) => !(id in WORLD_CARD_SCENES))).toEqual([]);
  });

  it('draws every card with a picture that only a card like it shares', () => {
    const cardsByPicture = new Map<string, string[]>();
    for (const { id } of WORLD_CARDS) {
      const { scene } = worldCardScene(id);
      cardsByPicture.set(scene, [...(cardsByPicture.get(scene) ?? []), id]);
    }
    const shared = [...cardsByPicture.values()].filter((cards) => cards.length > 1);

    expect([...cardsByPicture.keys()].filter((picture) => !(picture in manifest))).toEqual([]);
    expect(shared.map((cards) => cards.join(' ')).sort()).toEqual([
      'business_warehouse warehouse_news',
      'case_reopened inquiry_result',
      'faith_school_act school_grows',
      'governor_dinner governor_returns',
      'nation_quiet_offer ransom_weapons',
      'old_friend comrade_free',
      'secret_interview someone_talked',
      'smuggler_offer smuggler_favour',
      'war_sealed_letter draft_notice',
    ]);
  });

  it('says what each answer brings beyond its effects', () => {
    mount();
    const game = president();
    const putCard = (id: string, nation?: string) =>
      show({
        ...game,
        world: { ...game.world!, cards: [{ id, cell: capitalCell('14'), ...(nation && { nation }) }] },
      });
    putCard('nation_disaster', 'cl');
    expect(button(/relación con Chile.*novedades/)).toHaveTextContent('+22 relación con Chile');
    expect(button(/relación con Chile.*novedades/)).toHaveTextContent('traerá novedades');
    putCard('photo_from_above');
    expect(button(/Mandar infantería/)).toHaveTextContent('manda una unidad: Infantería');
    putCard('nation_complaint', 'cl');
    expect(screen.getByText(/sube la tensión con Chile/)).toBeInTheDocument();
  });

  it('keeps a list of what the player started, with when and where the news comes', async () => {
    mount();
    const game = civilian();
    const cell = capitalCell('82');
    show({
      ...game,
      world: {
        ...game.world!,
        stories: [{ card: 'friend_workshop', cell, since: game.turn, due: game.turn + 4 }],
      },
    });
    fireEvent.click(button('Vos'));
    const list = await screen.findByRole('region', { name: 'Asuntos abiertos' });
    const matter = within(list).getByRole('button', { name: /El préstamo a tu amistad/ });
    expect(matter).toHaveTextContent('Novedades en 4 turnos');
    fireEvent.click(matter);
    expect(useWorldStore.getState().look?.cell).toBe(cell);
  });

  it('marches a unit and shows it in the list of forces', async () => {
    const game = president();
    show({ ...game, world: { ...game.world!, units: [unit] } });
    mount();
    fireEvent.click(button(/^Unidades/));
    const panel = await screen.findByRole('dialog', { name: 'Unidades' });
    fireEvent.click((await within(panel).findAllByRole('button', { name: 'Ver en el mapa' }))[0]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    act(() => useWorldStore.getState().aim(unit.cell + 1));
    fireEvent.click(button('Ir'));
    expect(world().units[0]).toMatchObject({ cell: unit.cell + 1 });
    expect(world().units[0]!.moves).toBeLessThan(unit.moves);
  });

  it('orders a unit from the list alone, without touching the map', async () => {
    const game = president();
    show({ ...game, world: { ...game.world!, units: [unit] } });
    mount();
    fireEvent.click(button(/^Unidades/));
    const panel = await screen.findByRole('dialog', { name: 'Unidades' });
    fireEvent.click(await within(panel).findByRole('button', { name: 'Mover o atacar' }));
    fireEvent.click(within(panel).getByRole('button', { name: /^Córdoba/ }));
    fireEvent.click(button('Ir'));
    expect(world().units[0]!.cell).toBe(capitalCell('14'));
  });

  it('lets go of a unit that is gone', () => {
    show(civilian());
    act(() => useWorldStore.getState().pick(90));
    mount();
    expect(button(/^Ana/)).toBeInTheDocument();
    expect(document.querySelector('.piece-head')).not.toBeInTheDocument();
  });

  it('asks twice before disbanding a unit', async () => {
    const game = president();
    show(game);
    mount();
    const count = game.world!.units.length;
    fireEvent.click(button(/^Unidades/));
    fireEvent.click((await screen.findAllByRole('button', { name: 'Disolver' }))[0]!);
    expect(world().units).toHaveLength(count);
    fireEvent.click(button('Sí, disolver'));
    expect(world().units).toHaveLength(count - 1);
  });

  it('forgets what was picked when the game is left', () => {
    show(civilian());
    act(() => {
      useWorldStore.getState().pick(4);
      useWorldStore.getState().open('science');
      useConquestStore.getState().abandon();
    });
    expect(useWorldStore.getState()).toMatchObject({ piece: null, panel: null, goal: null });
  });
});
