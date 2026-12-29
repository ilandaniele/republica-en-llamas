import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame, triggerConquestEvent } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { CONQUEST_SAVE_KEY, loadConquestSave, useConquestStore } from '../conquestStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../ai/GuideBox.js', () => ({ GuideBox: () => null }));
vi.mock('../../../lib/analytics.js', () => ({
  trackGameStarted: vi.fn(),
  trackPaywallShown: vi.fn(),
  trackExperimentStarted: vi.fn(),
  getFeatureFlag: () => undefined,
}));

const entitlements = vi.hoisted(() => ({ owned: [] as string[] }));
vi.mock('../cloud/useTodaysNews.js', () => ({ useTodaysNews: () => null }));
vi.mock('../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: (id: string) => entitlements.owned.includes(id) }),
}));

function mount() {
  return render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
}

const pickGroup = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const pickCharacter = (name: RegExp) => fireEvent.click(screen.getByRole('radio', { name }));
const begin = () => fireEvent.click(screen.getByRole('button', { name: 'Empezar' }));

function loadGame(game: ConquestState) {
  act(() => useConquestStore.setState({ game, selected: null }));
}

function stubScreen({ wide }: { wide: boolean }) {
  vi.stubGlobal('matchMedia', () => ({
    matches: wide,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

function warPresident(): ConquestState {
  const game = createConquestGame(5, { playerName: 'Ana', home: '50', warMode: true });
  return { ...game, player: { ...game.player, party: 'pj', office: 'presidente', funds: 100 } };
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, selected: null });
  entitlements.owned = [];
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Conquest mode screen', () => {
  it('starts as a civilian from the setup form, without a last turn, and saves it locally', () => {
    mount();
    pickGroup('Un civil');
    pickCharacter(/^Docente/);
    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Rocío' } });
    fireEvent.change(screen.getByLabelText('Provincia de origen'), { target: { value: '50' } });
    begin();

    expect(screen.getByRole('heading', { name: 'Turno 1' })).toBeInTheDocument();
    const { game } = loadConquestSave()!;
    expect(game.turnLimit).toBeUndefined();
    expect(game).toMatchObject({
      character: 'teacher',
      player: { name: 'Rocío', home: '50', office: 'civilian', path: 'teacher' },
    });
  });

  it('starts as somebody who already holds an office', () => {
    mount();
    pickGroup('Alguien importante');
    pickCharacter(/^Gobernador/);
    begin();
    const { player, provinces } = useConquestStore.getState().game!;
    expect(player).toMatchObject({
      name: 'Gobernador',
      office: 'gobernador',
      party: provinces['14']!.governor,
    });
  });

  it('governs as a president of today, with their name and party', () => {
    mount();
    pickCharacter(/^Sergio Massa/);
    expect(screen.queryByLabelText('Tu nombre')).not.toBeInTheDocument();
    begin();
    expect(useConquestStore.getState().game).toMatchObject({
      character: 'massa',
      player: { office: 'presidente', party: 'pj', home: '02' },
    });
    expect(useConquestStore.getState().game!.presidency).toBeTruthy();
  });

  it('offers to buy a locked president instead of starting', () => {
    mount();
    pickCharacter(/^Carlos Menem, 1991.*Bloqueado/);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /^Carlos Menem, 1991/ })).not.toBeChecked();
    expect(useConquestStore.getState().game).toBeNull();
  });

  it('starts as the historical president of an owned scenario', () => {
    entitlements.owned = ['mode_historical'];
    mount();
    pickCharacter(/^Carlos Menem, 1991/);
    begin();
    expect(loadConquestSave()?.game).toMatchObject({
      scenarioId: 'convertibilidad',
      player: { name: 'Carlos Menem', office: 'presidente', party: 'pj', home: '02' },
    });
  });

  it('keeps paid moments of history locked for the rest of the cast', () => {
    mount();
    pickGroup('Un civil');
    const origin = screen.getByLabelText('Punto de partida');
    expect(
      within(origin).getByRole('option', { name: '1989 · La Hiperinflación · bloqueado' }),
    ).toBeDisabled();
  });

  it('starts today in the trouble that was picked, for a president or a civilian', () => {
    mount();
    pickCharacter(/^Sergio Massa/);
    const origin = screen.getByLabelText('Punto de partida');
    expect(within(origin).getByRole('group', { name: /^Hoy, con problemas/ })).toBeInTheDocument();
    expect(within(origin).queryByRole('group', { name: 'Otras épocas' })).not.toBeInTheDocument();
    fireEvent.change(origin, { target: { value: 'brink' } });
    expect(origin).toHaveAccessibleDescription(/se apuntan/);
    begin();
    const { game } = useConquestStore.getState();
    expect(game!.world!.atom!.standoff).toMatchObject({ nation: 'us', rival: 'ru' });
    expect(game!.player.office).toBe('presidente');
  });

  it('always begins at war when the country is split', () => {
    mount();
    pickGroup('Un civil');
    fireEvent.change(screen.getByLabelText('Punto de partida'), { target: { value: 'split' } });
    const war = screen.getByRole('checkbox', { name: /guerra/i });
    expect(war).toBeChecked();
    expect(war).toBeDisabled();
    begin();
    expect(useConquestStore.getState().game!.warMode).toBe(true);
  });

  it('opens everything to somebody who bought full access', () => {
    entitlements.owned = ['full_access'];
    mount();
    expect(screen.queryAllByRole('radio', { name: /Bloqueado/ })).toHaveLength(0);
    pickGroup('Un civil');
    expect(screen.queryAllByRole('option', { name: /bloqueado/ })).toHaveLength(0);
  });

  it('starts another game over the one in progress only once the player says so', () => {
    const inProgress = createConquestGame(3, { playerName: 'Ana', home: '14', world: true });
    loadGame(inProgress);
    render(
      <MemoryRouter initialEntries={[{ pathname: '/jugar', state: { group: 'civilian', fresh: true } }]}>
        <ConquestScreen />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /Ana/ })).toBeInTheDocument();
    expect(useConquestStore.getState().game).toBe(inProgress);
    fireEvent.click(screen.getByRole('button', { name: 'Reemplazar y empezar' }));
    expect(useConquestStore.getState().game).not.toBe(inProgress);
    expect(screen.getByRole('button', { name: 'Opciones' })).toBeInTheDocument();
  });

  it('closes the story when the player retires', async () => {
    loadGame(createConquestGame(3, { playerName: 'Ana', home: '14', world: true }));
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Opciones' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Retirarme' }));
    fireEvent.click(screen.getByRole('button', { name: 'Retirarme' }));
    expect(screen.getByRole('heading', { name: 'Te retiraste' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Opciones' })).not.toBeInTheDocument();
    expect(screen.getByText('Duraste un turno')).toBeInTheDocument();
  });

  it('tells where a robbery ended the story', () => {
    const game = createConquestGame(3, { playerName: 'Ana', home: '14', world: true });
    loadGame({
      ...game,
      isOver: true,
      player: { ...game.player, status: 'dead' },
      log: [{ kind: 'world', turn: 1, news: 'murdered', province: '14' }],
    });
    mount();
    expect(screen.getByRole('heading', { name: 'Te mataron en un asalto' })).toBeInTheDocument();
    expect(screen.getByText(/^Fue en Córdoba, con la inseguridad en \d+/)).toBeInTheDocument();
  });

  it('goes back to the top, with the map and the new card, when a turn starts', () => {
    stubScreen({ wide: true });
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    loadGame(triggerConquestEvent(createConquestGame(3, { playerName: 'Ana', home: '14' }), 'flood', '14'));
    const { container } = mount();
    fireEvent.click(container.querySelector('.conquest-deal .conquest-event-choice:not(:disabled)')!);
    expect(container.querySelector('.conquest-turn-banner')).not.toBeInTheDocument();
    scrollTo.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /Terminar turno/ }));
    expect(container.querySelector('.conquest-turn-band')).toHaveTextContent('Turno 2');
    expect(container.querySelector('.conquest-turn-banner')).toHaveTextContent('Turno 2');
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  });

  it.each([true, false])('deals a card before the first turn, over the map (wide: %s)', (wide) => {
    stubScreen({ wide });
    mount();
    begin();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('says who the player is on the card and leaves it in sight once answered', () => {
    stubScreen({ wide: true });
    loadGame(triggerConquestEvent(createConquestGame(3, { playerName: 'Ana', home: '14' }), 'flood', '14'));
    const { container } = mount();
    const card = screen.getByRole('dialog');
    const title = card.querySelector('h2')!.textContent!;

    expect(card.querySelector('.conquest-turn-band')).toHaveTextContent('Turno 1');
    expect(within(card).getByText('Sin trabajo · Sin cargo')).toBeInTheDocument();
    expect(container.querySelector('.conquest-turn-banner')).toHaveTextContent('Pasa algo en Córdoba');

    fireEvent.click(card.querySelector('.conquest-event-choice:not(:disabled)')!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const settled = screen.getByRole('region', { name: 'Tu turno' });
    expect(within(settled).getByText(title)).toBeInTheDocument();
    expect(within(settled).getByText('Respondiste la carta')).toBeInTheDocument();
    expect(within(settled).getByText('Usá tus acciones').closest('li')).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByRole('button', { name: /Terminar turno/ })).toBeInTheDocument();
  });

  it('selects provinces by click, keyboard and the picker', () => {
    loadGame(createConquestGame(3, { playerName: 'Ana', home: '14' }));
    const { container } = mount();
    expect(screen.getByText('Elegí una provincia en el mapa para ver su situación.')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-province="82"]')!);
    expect(screen.getByRole('heading', { name: 'Santa Fe' })).toBeInTheDocument();

    fireEvent.keyDown(container.querySelector('[data-province="90"]')!, { key: 'Enter' });
    expect(screen.getByRole('heading', { name: 'Tucumán' })).toBeInTheDocument();
    expect(container.querySelector('[data-province="90"]')).toHaveAttribute('aria-pressed', 'true');

    fireEvent.change(screen.getByLabelText('Elegir provincia'), { target: { value: '02' } });
    expect(screen.getByRole('heading', { name: 'CABA' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('heading', { name: 'CABA' })).not.toBeInTheDocument();
  });

  it('joins a party and can militate from then on', () => {
    loadGame(createConquestGame(3, { playerName: 'Ana', home: '14' }));
    const { container } = mount();
    fireEvent.click(container.querySelector('[data-province="14"]')!);
    expect(screen.queryByRole('button', { name: 'Militar aquí' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Afiliarte/ }));
    const dialog = screen.getByRole('dialog', { name: 'Tu partido' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'UCR' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useConquestStore.getState().game!.player.party).toBe('ucr');

    fireEvent.click(screen.getByRole('button', { name: 'Militar aquí' }));
    expect(useConquestStore.getState().game!.actionPoints).toBe(0);
    expect(screen.getByText('0/2')).toBeInTheDocument();
  });

  it('founds an own party with name and colour', () => {
    loadGame(createConquestGame(3, { playerName: 'Ana', home: '14' }));
    mount();
    fireEvent.click(screen.getByRole('button', { name: /Afiliarte/ }));
    fireEvent.change(screen.getByLabelText('Nombre del partido'), { target: { value: 'Frente Serrano' } });
    fireEvent.click(screen.getByLabelText('Color 2'));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Fundar partido/ }));
    const game = useConquestStore.getState().game!;
    expect(game.playerParty).toEqual({ name: 'Frente Serrano', color: '#14b8a6' });
    expect(screen.getAllByText(/Frente Serrano/).length).toBeGreaterThan(0);
  });

  it('ends the turn, shows the event card and resolves it', () => {
    loadGame(createConquestGame(3, { playerName: 'Ana', home: '14' }));
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Terminar turno' }));
    const card = screen.getByRole('dialog');
    expect(screen.getByRole('button', { name: 'Terminar turno' })).toBeDisabled();
    fireEvent.click(within(card).getAllByRole('button')[1]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Turno 2 de 40' })).toBeInTheDocument();
  });

  it('restores the saved game after a reload', () => {
    const saved = createConquestGame(8, { playerName: 'Ana', home: '06' });
    localStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify({ ...saved, turn: 9 }));
    expect(loadConquestSave()?.game.turn).toBe(9);
    localStorage.setItem(CONQUEST_SAVE_KEY, '{"version":2}');
    expect(loadConquestSave()).toBeNull();
  });

  it('shows troops and moves an army in war mode', () => {
    loadGame(warPresident());
    const { container } = mount();
    expect(container.querySelectorAll('[data-troops]')).toHaveLength(24);
    fireEvent.click(container.querySelector('[data-province="50"]')!);
    expect(container.querySelectorAll('[data-arrow="move"]').length).toBeGreaterThan(0);

    const before = useConquestStore.getState().game!.provinces['50']!.troops;
    fireEvent.click(screen.getByRole('button', { name: /Entrenar: Ejército/ }));
    const trained = useConquestStore.getState().game!.provinces['50']!;
    expect(trained.troops).toBe(before + 3);

    fireEvent.change(screen.getByLabelText('Destino'), { target: { value: '70' } });
    fireEvent.click(screen.getByRole('button', { name: 'Mover: Ejército' }));
    expect(useConquestStore.getState().game!.provinces['50']!).toMatchObject({
      troops: trained.troops - trained.units!.army,
      units: { ...trained.units, army: 0 },
    });
  });

  it('ends the run when an attack kills an unprotected player and offers a restart', () => {
    let killed: ConquestState | null = null;
    for (let seed = 0; !killed && seed < 30; seed++) {
      const game = createConquestGame(seed, { playerName: 'Ana', home: '14' });
      const attacked = triggerConquestEvent({ ...game, player: { ...game.player, security: 0 } }, 'threat');
      if (attacked.player.status === 'dead') killed = attacked;
    }
    loadGame(killed!);
    mount();
    expect(screen.getByRole('heading', { name: 'Te asesinaron' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Nueva partida' }));
    expect(screen.getByRole('button', { name: 'Empezar' })).toBeInTheDocument();
    expect(localStorage.getItem(CONQUEST_SAVE_KEY)).toBeNull();
  });

  it('chooses a trade, works a shift and shows the rank', () => {
    loadGame(createConquestGame(3, { playerName: 'Ana', home: '14' }));
    mount();
    expect(screen.getByText('Elegí tu trabajo')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Laburante/ }));
    expect(useConquestStore.getState().game!.player.path).toBe('worker');
    expect(screen.getByText('Rango 0 de 5')).toBeInTheDocument();

    const funds = useConquestStore.getState().game!.player.funds;
    fireEvent.click(screen.getByRole('button', { name: /^Laburar en la fábrica.*\+8 plata/ }));
    expect(useConquestStore.getState().game!.player.funds).toBe(funds + 8);
  });

  it('invests in the selected province as a business owner and shows heat', () => {
    const game = createConquestGame(3, { playerName: 'Ana', home: '14' });
    loadGame({ ...game, player: { ...game.player, path: 'business', rank: 1, funds: 60, heat: 12 } });
    const { container } = mount();
    expect(screen.getByText('Atención policial 12')).toBeInTheDocument();
    fireEvent.click(container.querySelector('[data-province="14"]')!);
    fireEvent.click(screen.getByRole('button', { name: /Invertir aquí/ }));
    expect(useConquestStore.getState().game!.player.funds).toBe(35);
    expect(screen.queryByRole('button', { name: /Espiar al gobernador/ })).not.toBeInTheDocument();
  });

  it('loads a save from before career paths with the default trade', () => {
    const {
      path: _path,
      rank: _rank,
      heat: _heat,
      ...player
    } = createConquestGame(8, {
      playerName: 'Ana',
      home: '06',
    }).player;
    const saved = { ...createConquestGame(8, { playerName: 'Ana', home: '06' }), player };
    localStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(saved));
    expect(loadConquestSave()?.game.player).toMatchObject({ path: 'none', rank: 0, heat: 0 });
  });
});
