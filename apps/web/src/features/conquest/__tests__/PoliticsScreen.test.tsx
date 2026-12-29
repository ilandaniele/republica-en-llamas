import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyConquestAction, createConquestGame } from '@republica/game-engine';
import type { ConquestPlayer, ConquestPolitics, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { CONQUEST_SAVE_KEY, loadConquestSave, useConquestStore } from '../conquestStore.js';
import { EMBLEM_STORAGE } from '../politics/emblem/emblem.js';
import { useEmblemStore } from '../politics/emblem/emblemStore.js';

vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../ai/GuideBox.js', () => ({ GuideBox: () => null }));

const HOME = '14';
const PICTURE = 'data:image/webp;base64,UklGRg==';

function game(player: Partial<ConquestPlayer> = {}, turn = 1): ConquestState {
  const base = createConquestGame(3, { playerName: 'Ana', home: HOME });
  return { ...base, turn, player: { ...base.player, funds: 100, ...player } };
}

function founder(politics: Partial<ConquestPolitics> = {}): ConquestState {
  const state = applyConquestAction(game(), {
    type: 'found_party',
    name: 'Frente Serrano',
    color: '#14b8a6',
  });
  return {
    ...state,
    actionPoints: 2,
    player: { ...state.player, funds: 100 },
    politics: { ...state.politics!, ...politics },
  };
}

function mount(state: ConquestState, selected: string | null = null) {
  act(() => useConquestStore.setState({ game: state, selected }));
  return render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
}

const current = () => useConquestStore.getState().game!;

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  useEmblemStore.setState({ emblem: null });
  await initI18n();
});

afterEach(cleanup);

describe('Conquest government and elections', () => {
  it('shows who governs and what they do to the country', () => {
    const state = game();
    mount({
      ...state,
      politics: { ...state.politics!, government: { party: 'pj', name: 'Elena Prueba' } },
    });
    expect(screen.getByText(/Gobierna el país: Elena Prueba \(PJ\)/)).toHaveTextContent('+1.2 inflación');
  });

  it('says so when the player governs', () => {
    mount(game({ party: 'pj', office: 'presidente' }));
    expect(screen.getByText(/Gobernás el país vos/)).toBeInTheDocument();
  });

  it('sends the player to vote before the election turn can end', () => {
    mount(game({}, 3));
    expect(screen.queryByRole('button', { name: 'Terminar turno' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ir a votar y terminar el turno' }));
    const booth = screen.getByRole('dialog', { name: 'Cuarto oscuro' });
    const confirm = within(booth).getByRole('button', { name: 'Meter el sobre en la urna' });
    expect(confirm).toBeDisabled();
    expect(within(booth).getByRole('radio', { name: /Voto en blanco/ })).not.toBeChecked();

    fireEvent.click(within(booth).getAllByRole('radio')[0]!);
    fireEvent.click(confirm);
    expect(current().turn).toBe(4);
    expect(current().politics!.followUp).not.toBeNull();
    expect(screen.getByText(/ganó la presidencia con \d+%/)).toBeInTheDocument();
  });

  it('lets the player leave the booth without voting', () => {
    mount(game({}, 3));
    fireEvent.click(screen.getByRole('button', { name: 'Ir a votar y terminar el turno' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(current()).toMatchObject({ turn: 3, politics: { vote: null } });
  });

  it('opens the campaign near the election, with a poll, ads and rallies', () => {
    mount(game({ party: 'pj', candidacy: 'concejal' }, 2), HOME);
    const campaign = screen.getByRole('region', { name: 'Campaña' });
    expect(within(campaign).getByText('Indecisos y otros')).toBeInTheDocument();
    fireEvent.click(within(campaign).getByRole('button', { name: /Pautar publicidad/ }));
    expect(within(campaign).getByText('Envión de campaña: +4 puntos')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hacer un acto acá/ }));
    expect(current().actionPoints).toBe(0);
    expect(current().politics!.momentum).toBeGreaterThan(4);
  });

  it('keeps the campaign closed right after an election', () => {
    mount(game({ party: 'pj', candidacy: 'concejal' }, 4), HOME);
    expect(screen.queryByRole('region', { name: 'Campaña' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Hacer un acto acá/ })).not.toBeInTheDocument();
  });

  it('loads a save from before politics existed', () => {
    const { politics: _politics, ...old } = game();
    localStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(old));
    const loaded = loadConquestSave()!.game;
    expect(loaded.politics!.government!.name).toBeTruthy();
    mount(loaded);
    fireEvent.click(screen.getByRole('button', { name: /^Se vota/ }));
    expect(screen.getByText(/Gobierna el país/)).toBeInTheDocument();
  });
});

describe('Conquest party management', () => {
  it('changes the party line from the panel', () => {
    mount(founder());
    fireEvent.change(screen.getByLabelText('Nueva línea'), { target: { value: 'federal' } });
    fireEvent.click(screen.getByRole('button', { name: /Cambiar de línea/ }));
    expect(current().politics!.line).toBe('federal');
    expect(screen.getByText('Línea actual: Federal')).toBeInTheDocument();
    expect(screen.getByText('Turno 1: tu partido tomó una línea federal.')).toBeInTheDocument();
  });

  it('signs an alliance with terms and breaks it', () => {
    mount(founder());
    fireEvent.click(screen.getByRole('button', { name: 'UCR' }));
    fireEvent.click(screen.getByRole('button', { name: 'Plata por turno' }));
    fireEvent.click(screen.getByRole('button', { name: /Aliarte con UCR/ }));
    expect(current().politics!.pacts).toEqual({ ucr: 'treasury' });
    fireEvent.click(screen.getByRole('button', { name: /Romper con UCR/ }));
    expect(current().player.allies).toEqual([]);
    expect(screen.getByText('Turno 1: rompiste la alianza con UCR.')).toBeInTheDocument();
  });

  it('names a candidate for governor in another province', () => {
    const state = founder();
    const province = state.provinces['82']!;
    state.provinces['82'] = { ...province, support: { ...province.support, player: 30 } };
    mount(state, '82');
    fireEvent.click(screen.getByRole('button', { name: /Nombrar candidato a gobernador/ }));
    const name = current().politics!.nominees['82']!;
    expect(screen.getByText(new RegExp(`Tu candidatura: ${name}`))).toBeInTheDocument();
  });

  it('offers a way back after losing the party', () => {
    mount(founder({ leads: false }));
    expect(screen.getByText(/Perdiste la interna/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cambiar de línea/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Pedir una interna/ })).toBeEnabled();
  });

  it('does not let a member of an established party run it', () => {
    mount(game({ party: 'pj' }));
    expect(screen.queryByText('Manejar el partido')).not.toBeInTheDocument();
  });

  it('asks before leaving a party and then offers another', () => {
    mount(game({ party: 'pj', renown: 30 }));
    fireEvent.click(screen.getByRole('button', { name: 'Dejar el partido' }));
    expect(screen.getByText(/Te cuesta -10 fama/)).toBeInTheDocument();
    expect(current().player.party).toBe('pj');
    fireEvent.click(screen.getByRole('button', { name: 'Dejar el partido' }));
    expect(current().player).toMatchObject({ party: null, renown: 20 });
    expect(screen.getByRole('button', { name: /Afiliarte/ })).toBeInTheDocument();
    expect(screen.getByText(/^Turno 1: dejaste/)).toBeInTheDocument();
  });

  it('dissolves a founded party, emblem included', () => {
    useEmblemStore.getState().setEmblem({ kind: 'builtin', id: 'sun' });
    mount(founder());
    fireEvent.click(screen.getByRole('button', { name: 'Dejar el partido' }));
    expect(screen.getByText(/el partido se disuelve/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dejar el partido' }));
    expect(current().playerParty).toBeNull();
    expect(useEmblemStore.getState().emblem).toBeNull();
    expect(screen.getByText('Turno 1: dejaste Frente Serrano.')).toBeInTheDocument();
  });
});

describe('Party emblem', () => {
  it('shows a built-in emblem next to the party, outside the game state', () => {
    const { container } = mount(founder());
    const saved = JSON.stringify(current());
    fireEvent.click(screen.getByRole('button', { name: 'Espiga' }));
    expect(container.querySelector('.conquest-hud .conquest-emblem')).toBeInTheDocument();
    expect(localStorage.getItem(EMBLEM_STORAGE)).toContain('wheat');
    expect(JSON.stringify(current())).toBe(saved);
  });

  it('deletes the picture when the run is abandoned', () => {
    act(() => useConquestStore.setState({ game: founder() }));
    act(() => useEmblemStore.getState().setEmblem({ kind: 'picture', src: PICTURE }));
    expect(localStorage.getItem(EMBLEM_STORAGE)).toContain('data:image/webp');
    act(() => useConquestStore.getState().abandon());
    expect(localStorage.getItem(EMBLEM_STORAGE)).toBeNull();
  });

  it('refuses a file that is not a real picture', async () => {
    mount(founder());
    const svg = new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'logo.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Subir foto o logo'), { target: { files: [svg] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Usá una imagen PNG, JPG o WebP.');
    expect(useEmblemStore.getState().emblem).toBeNull();
  });
});
