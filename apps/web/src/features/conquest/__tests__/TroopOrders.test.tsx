import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conquestSetupRecord, createConquestGame, replayConquest } from '@republica/game-engine';
import type { ConquestPlayer, ConquestProvince, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { CONQUEST_SAVE_KEY, loadConquestSave, useConquestStore } from '../conquestStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const HOME = '50';
const NEXT = '74';
const UNITS = { army: 3, gendarmerie: 2, police: 2, rebels: 0 };

function game(player: Partial<ConquestPlayer> = {}, warMode = true): ConquestState {
  const base = createConquestGame(5, { playerName: 'Ana', home: HOME, warMode });
  const home: ConquestProvince = { ...base.provinces[HOME]!, troops: 7, units: UNITS, unrest: 10 };
  return {
    ...base,
    player: { ...base.player, funds: 100, ...player },
    provinces: { ...base.provinces, [HOME]: home },
  };
}

const president = (warMode = true) => game({ party: 'pj', office: 'presidente' }, warMode);
const current = () => useConquestStore.getState().game!;

function mount(state: ConquestState, selected: string | null = null) {
  act(() => useConquestStore.setState({ game: state, selected, order: null }));
  return render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  ).container;
}

const badge = (container: HTMLElement, id: string) => container.querySelector(`[data-troops="${id}"]`)!;
const province = (container: HTMLElement, id: string) => container.querySelector(`[data-province="${id}"]`)!;
const targetOf = (container: HTMLElement) =>
  container.querySelector('[aria-label^="Mover "]')!.getAttribute('data-province')!;
const orderBar = () => screen.getByRole('region', { name: 'Órdenes en Mendoza' });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
});

afterEach(cleanup);

describe('Conquest orders on the map', () => {
  it('moves the chosen type and amount to a highlighted province', () => {
    const container = mount(president());
    const before = current().provinces[NEXT]!.units!.gendarmerie;
    fireEvent.click(badge(container, HOME));
    const bar = orderBar();
    expect(bar).toHaveFocus();
    expect(within(bar).getByText('3 de 3')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-target]')).toHaveLength(
      current().provinces[HOME]!.adjacent.length,
    );

    fireEvent.click(within(bar).getByRole('radio', { name: /Gendarmería/ }));
    fireEvent.click(within(bar).getByRole('button', { name: 'Una tropa menos' }));
    expect(province(container, NEXT)).toHaveAccessibleName('Mover 1 a San Luis');
    fireEvent.click(province(container, NEXT));

    expect(current().provinces[HOME]!.units).toEqual({ ...UNITS, gendarmerie: 1 });
    expect(current().provinces[NEXT]!.units!.gendarmerie).toBe(before + 1);
    expect(screen.queryByRole('region', { name: 'Órdenes en Mendoza' })).not.toBeInTheDocument();
    expect(container.querySelector('[data-target]')).toBeNull();
  });

  it('records the typed order so the game can be ranked', () => {
    const options = {
      playerName: 'Ana',
      home: HOME,
      scenarioId: 'convertibilidad',
      startAs: 'president',
    } as const;
    const start = createConquestGame(7, options);
    const container = mount(start);
    const record = { ticketId: null, setup: conquestSetupRecord(options), moves: [] };
    act(() => useConquestStore.setState({ record }));
    fireEvent.click(container.querySelector('.conquest-troop-badge')!);
    fireEvent.click(province(container, targetOf(container)));
    const { moves } = useConquestStore.getState().record!;
    expect(moves).toEqual([expect.objectContaining({ type: 'move_troops', unit: expect.any(String) })]);
    expect(replayConquest(7, record.setup, moves).game.provinces).toEqual(current().provinces);
  });

  it('marks enemy provinces as attacks', () => {
    const state = president();
    const rebels = {
      force: 'rebels',
      troops: 2,
      units: { ...UNITS, army: 0, gendarmerie: 0, police: 0, rebels: 2 },
    };
    const enemy = { ...state.provinces[NEXT]!, ...rebels } as ConquestProvince;
    const container = mount({ ...state, provinces: { ...state.provinces, [NEXT]: enemy } });
    fireEvent.click(badge(container, HOME));
    expect(container.querySelectorAll('[data-target="attack"]')).toHaveLength(1);
    fireEvent.click(province(container, NEXT));
    expect(current().log.at(-1)).toMatchObject({ kind: 'battle', from: HOME, to: NEXT, unit: 'army' });
  });

  it('explains the types that do not follow the player', () => {
    const container = mount(president());
    fireEvent.click(badge(container, HOME));
    const bar = orderBar();
    expect(within(bar).getByRole('radio', { name: /Policía/ })).toBeDisabled();
    expect(within(bar).getByText(/La Policía responde al gobernador/)).toBeInTheDocument();
  });

  it('cancels with Escape or by picking another province', () => {
    const container = mount(president());
    const { order: none } = useConquestStore.getState();
    fireEvent.click(badge(container, HOME));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useConquestStore.getState().order).toBe(none);
    fireEvent.click(badge(container, HOME));
    fireEvent.click(province(container, '94'));
    expect(useConquestStore.getState()).toMatchObject({ order: null, selected: '94' });
    expect(current().provinces[HOME]!.units).toEqual(UNITS);
  });

  it('says why no destination is open without action points', () => {
    const container = mount({ ...president(), actionPoints: 0 });
    fireEvent.click(badge(container, HOME));
    expect(container.querySelector('[data-target]')).toBeNull();
    expect(orderBar().querySelector('[data-error="true"]')).toHaveTextContent(/\S/);
  });

  it('shows at peace only the troops the player commands', () => {
    const governor = mount(game({ party: 'pj', office: 'gobernador' }, false));
    expect(governor.querySelectorAll('[data-troops]')).toHaveLength(1);
    cleanup();
    expect(mount(game({}, false)).querySelectorAll('[data-troops]')).toHaveLength(0);
  });
});

describe('Conquest forces in the province panel', () => {
  it('starts a map order from the keyboard-friendly panel', () => {
    mount(president(), HOME);
    fireEvent.click(screen.getByRole('radio', { name: /Gendarmería/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Elegir el destino en el mapa' }));
    expect(useConquestStore.getState().order).toEqual({ from: HOME, unit: 'gendarmerie', amount: 2 });
  });

  it('tells a civilian who commands each force', () => {
    mount(game(), HOME);
    expect(screen.getByText('El Ejército responde al presidente y a los militares con rango.')).toBeVisible();
    fireEvent.click(screen.getByRole('radio', { name: /Rebeldes/ }));
    expect(screen.getByText(/siguen a un civil con partido y 40 de renombre/)).toBeVisible();
    expect(screen.getByRole('button', { name: /Entrenar: Rebeldes/ })).toBeDisabled();
  });

  it('gives officers useful work at peace', () => {
    mount(game({ path: 'military', rank: 2 }, false), HOME);
    fireEvent.click(screen.getByRole('button', { name: /Hacer ayuda social con el Ejército/ }));
    expect(current().player.funds).toBeGreaterThan(100);
    cleanup();
    mount(game({ path: 'police', rank: 1 }, false), HOME);
    expect(screen.getByRole('button', { name: /operativo de prevención/ })).toBeDisabled();
    expect(screen.getByText('Para mandar necesitás rango 2 en tu oficio.')).toBeVisible();
  });
});

describe('Conquest countdown to war', () => {
  it('warns while the country is on the brink and not at war', () => {
    mount({ ...game({}, false), crisisTurns: 2 });
    expect(screen.getByRole('heading', { name: 'El país está al borde de la guerra' })).toBeInTheDocument();
    expect(screen.getByText('Turnos hasta la guerra si nada cambia: 4')).toBeInTheDocument();
    cleanup();
    mount(game({}, false));
    expect(screen.queryByText(/al borde de la guerra/)).not.toBeInTheDocument();
  });
});

describe('Conquest saves from before force types', () => {
  it('sort their troops on load', () => {
    const saved = game();
    const provinces = Object.fromEntries(
      Object.entries(saved.provinces).map(([id, { units: _units, ...rest }]) => [id, rest]),
    );
    localStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify({ ...saved, provinces }));
    const { troops, units } = loadConquestSave()!.game.provinces[HOME]!;
    expect(troops).toBe(7);
    expect(Object.values(units!).reduce((sum, count) => sum + count, 0)).toBe(7);
  });
});
