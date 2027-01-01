import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CONQUEST_RULES,
  STORY_RULES,
  endConquestTurn,
  recordConquestMove,
  savedGameOf,
} from '@republica/game-engine';
import type { ConquestOptions, ConquestRecord, ConquestSave } from '@republica/game-engine';
import { AuthContext } from '../../../../app/authContext.js';
import { ApiError } from '../../../../lib/api.js';
import { initI18n } from '../../../../lib/i18n.js';
import ConquestScreen from '../../ConquestScreen.js';
import { CONQUEST_SAVE_KEY, loadConquestSave, useConquestStore } from '../../conquestStore.js';
import { EMBLEM_STORAGE } from '../../politics/emblem/emblem.js';
import { clearEmblem, useEmblemStore } from '../../politics/emblem/emblemStore.js';
import { flushConquestCloud, leaveConquestCloud, useCloudSyncStore } from '../cloudSync.js';
import { SYNC_MARK_KEY } from '../syncMark.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const api = vi.hoisted(() => ({ apiGet: vi.fn(), apiSend: vi.fn(), apiDelete: vi.fn() }));
vi.mock('../../../../lib/api.js', async (original) => ({ ...(await original<object>()), ...api }));

interface Row {
  save: ConquestSave;
  revision: string;
  updatedAt: string;
}

/** The Worker's save endpoints: one row per game, written only over the revision it holds. */
const server = {
  rows: [] as Row[],
  writes: 0,
  /** The game written last. */
  get slot(): Row | null {
    return this.rows[0] ?? null;
  },
};

const rowOf = (seed: number) => server.rows.find(({ save }) => save.game.seed === seed);
const putRow = (row: Row) => {
  server.rows = [row, ...server.rows.filter(({ save }) => save.game.seed !== row.save.game.seed)];
};

function readRow(params: URLSearchParams): Row | null {
  const id = params.get('id');
  const revision = params.get('revision');
  const isWanted = (row: Row) =>
    (id === null || row.save.game.seed === Number(id)) && (revision === null || row.revision === revision);
  return server.rows.find(isWanted) ?? null;
}

const listRows = () =>
  server.rows.map(({ save, revision, updatedAt }) => ({ ...savedGameOf(save.game), revision, updatedAt }));

function store(save: ConquestSave) {
  server.writes += 1;
  const revision = `r${server.writes}`;
  putRow({
    save: JSON.parse(JSON.stringify(save)) as ConquestSave,
    revision,
    updatedAt: '2026-12-22T10:00:00Z',
  });
  return { revision };
}

const USER = { id: 'ana', email: 'ana@example.test', name: 'Ana' };

function mount(user: typeof USER | null = USER) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={{ user, loading: false }}>
        <MemoryRouter>
          <ConquestScreen />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

const play = (step: (store: ReturnType<typeof useConquestStore.getState>) => void) =>
  act(() => step(useConquestStore.getState()));
const start = (seed: number, options: Partial<ConquestOptions> = {}) =>
  play((s) =>
    s.start({ playerName: 'Ana', home: '14', ...options }, { id: `ticket-${seed}`, seed, today: null }),
  );
const STORY = { world: true, character: 'mayor' } as const;
const answerAndEndTurn = () =>
  play((s) => {
    s.act({ type: 'resolve_event', choice: 1 });
    s.act({ type: 'resolve_event', choice: 0 });
    s.endTurn();
  });
const recordStep = (record: ConquestSave['record']) =>
  recordConquestMove(record as ConquestRecord, { type: 'end_turn' });
const turn = () => useConquestStore.getState().game?.turn;
const synced = () => waitFor(() => expect(useCloudSyncStore.getState().status).toBe('synced'));

/** Leaves this browser's storage aside and continues in another one. */
function switchDevice(storage: Record<string, string> = {}): Record<string, string> {
  const left = Object.fromEntries(
    [CONQUEST_SAVE_KEY, SYNC_MARK_KEY].flatMap((key) => {
      const value = localStorage.getItem(key);
      return value === null ? [] : [[key, value]];
    }),
  );
  localStorage.removeItem(CONQUEST_SAVE_KEY);
  localStorage.removeItem(SYNC_MARK_KEY);
  for (const [key, value] of Object.entries(storage)) localStorage.setItem(key, value);
  act(() =>
    useConquestStore.setState({ ...(loadConquestSave() ?? { game: null, record: null }), selected: null }),
  );
  return left;
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  useConquestStore.setState({ game: null, record: null, selected: null });
  useEmblemStore.setState({ emblem: null, mayTravel: true });
  server.rows = [];
  server.writes = 0;
  vi.clearAllMocks();
  api.apiGet.mockImplementation(async (path: string) =>
    path === 'conquest/saves'
      ? { saves: listRows() }
      : { cloud: readRow(new URLSearchParams(path.split('?')[1])) },
  );
  api.apiSend.mockImplementation(
    async (path: string, body: { save: ConquestSave; baseRevision: string | null }) => {
      if (path !== 'conquest/save') throw new ApiError(500, 'unexpected');
      if ((rowOf(body.save.game.seed)?.revision ?? null) !== body.baseRevision)
        throw new ApiError(409, 'Save conflict');
      return store(body.save);
    },
  );
  api.apiDelete.mockImplementation(async (path: string) => {
    const row = readRow(new URLSearchParams(path.split('?')[1]));
    if (!row) throw new ApiError(409, 'Save conflict');
    server.rows = server.rows.filter((other) => other !== row);
  });
});

describe('conquest cloud save', () => {
  const games = () => screen.findByRole('dialog', { name: 'Tus partidas' });

  it('puts a game in the account as soon as it starts', async () => {
    mount();
    await waitFor(() => expect(api.apiGet).toHaveBeenCalled());
    await act(() => new Promise<void>((resolve) => setTimeout(resolve)));
    start(3);
    await waitFor(() => expect(rowOf(3)?.save.game.turn).toBe(1));
  });

  it('writes once per turn, not on every action', async () => {
    mount();
    start(3);
    await synced();
    const before = server.writes;
    play((s) => s.act({ type: 'fundraise' }));
    play((s) => s.act({ type: 'fundraise' }));
    expect(server.writes).toBe(before);
    play((s) => s.endTurn());
    await waitFor(() => expect(server.writes).toBe(before + 1));
    expect(server.slot?.save.game.turn).toBe(2);
  });

  it('only reads the news for guests and keeps saving locally', async () => {
    mount(null);
    start(3);
    play((s) => s.endTurn());
    expect(screen.getByText('Guardada en este navegador')).toBeInTheDocument();
    expect(loadConquestSave()?.game.turn).toBe(2);
    expect(api.apiGet.mock.calls).toEqual([['conquest/news']]);
    expect(api.apiSend).not.toHaveBeenCalled();
  });

  it('continues on another device and back on the first one', async () => {
    const first = mount();
    start(3);
    play((s) => s.endTurn());
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(2));
    await synced();
    first.unmount();

    const firstDevice = switchDevice();
    const second = mount();
    fireEvent.click(within(await games()).getByRole('button', { name: /^Ana/ }));
    await waitFor(() => expect(turn()).toBe(2));
    answerAndEndTurn();
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(3));
    await synced();
    second.unmount();

    switchDevice(firstDevice);
    expect(turn()).toBe(2);
    mount();
    await waitFor(() => expect(turn()).toBe(3));
    expect(screen.queryByRole('dialog', { name: '¿Con cuál seguís?' })).not.toBeInTheDocument();
  });

  const secondDeviceWith = async (seed: number | null) => {
    const other = mount();
    start(9, { ...STORY, playerName: 'Beto' });
    play((s) => s.endTurn());
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(2));
    await synced();
    other.unmount();
    switchDevice();
    if (seed !== null) start(seed, STORY);
    mount();
    return games();
  };

  it('shows the games of the account on a new device, with a way to begin another one', async () => {
    const dialog = await secondDeviceWith(null);
    expect(within(dialog).getByText(/turno 2/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /Empezar una nueva/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Empezar' })).toBeInTheDocument();
    expect(server.rows).toHaveLength(1);
  });

  it('keeps the game of this device and those of the account, and goes from one to the other', async () => {
    const dialog = await secondDeviceWith(3);
    await waitFor(() => expect(server.rows).toHaveLength(2));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Beto/ }));
    await waitFor(() => expect(useConquestStore.getState().game?.seed).toBe(9));
    expect(server.rows).toHaveLength(2);
    expect(rowOf(3)?.save.record).toMatchObject({ ticketId: 'ticket-3' });
    expect(screen.queryByRole('dialog', { name: 'Tus partidas' })).not.toBeInTheDocument();
  });

  it('stays in the open game when it could not be saved before leaving it', async () => {
    const dialog = await secondDeviceWith(3);
    await waitFor(() => expect(server.rows).toHaveLength(2));
    await synced();
    play((s) => s.act({ type: 'fundraise' }));
    api.apiSend.mockRejectedValue(new ApiError(0, 'offline'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Beto/ }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('la partida abierta sigue acá');
    expect(useConquestStore.getState().game?.seed).toBe(3);
  });

  it('deletes a game only after asking', async () => {
    const dialog = await secondDeviceWith(3);
    await waitFor(() => expect(server.rows).toHaveLength(2));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Borrar la partida de Beto' }));
    expect(server.rows).toHaveLength(2);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Borrar' }));
    await waitFor(() => expect(server.rows.map(({ save }) => save.game.seed)).toEqual([3]));
    expect(useConquestStore.getState().game?.seed).toBe(3);
  });

  it('gives a new game its own place in the account', async () => {
    mount();
    start(3, STORY);
    play((s) => s.endTurn());
    await synced();
    start(4, STORY);
    await waitFor(() => expect(server.rows.map(({ save }) => save.game.seed)).toEqual([4, 3]));
    expect(rowOf(3)?.save.game.turn).toBe(2);
  });

  it('takes the party emblem to another device', async () => {
    const PICTURE = { kind: 'picture', src: 'data:image/webp;base64,UklGRAAA' } as const;
    const first = mount();
    start(3);
    await synced();
    act(() => useEmblemStore.getState().setEmblem(PICTURE));
    first.unmount();
    const reopened = mount();
    await waitFor(() => expect(server.slot?.save).toMatchObject({ emblem: PICTURE }));
    await synced();
    reopened.unmount();

    switchDevice();
    act(clearEmblem);
    mount();
    fireEvent.click(within(await games()).getByRole('button', { name: /^Ana/ }));
    await waitFor(() => expect(useEmblemStore.getState().emblem).toEqual(PICTURE));
    expect(JSON.parse(localStorage.getItem(EMBLEM_STORAGE)!)).toMatchObject(PICTURE);
    const { writes } = server;
    await synced();
    expect(server.writes).toBe(writes);
  });

  it('never sends a picture that was promised to stay on the device', async () => {
    const picture = { kind: 'picture', src: 'data:image/webp;base64,UklGRAAA' } as const;
    const first = mount();
    start(3);
    act(() => useEmblemStore.setState({ emblem: picture, mayTravel: false }));
    play((s) => s.endTurn());
    await synced();
    expect(server.slot?.save).not.toHaveProperty('emblem');
    first.unmount();
    localStorage.removeItem(SYNC_MARK_KEY);
    mount();
    await synced();
    expect(useEmblemStore.getState().emblem).toEqual(picture);
  });

  it('asks when another device wrote while this one was playing', async () => {
    mount();
    start(3);
    await synced();
    const elsewhere = loadConquestSave()!;
    play((s) => s.endTurn());
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(2));
    await synced();
    store({ ...elsewhere, record: { ...elsewhere.record!, ticketId: 'ticket-elsewhere' } });
    answerAndEndTurn();
    expect(await screen.findByRole('dialog', { name: '¿Con cuál seguís?' })).toBeInTheDocument();
    expect(server.slot?.save.record?.ticketId).toBe('ticket-elsewhere');
    expect(loadConquestSave()?.game.turn).toBe(3);
  });

  it('keeps playing without connection and catches up on the next turn', async () => {
    mount();
    start(3);
    await synced();
    api.apiSend.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    play((s) => s.endTurn());
    await waitFor(() => expect(screen.getByText(/Sin guardar en tu cuenta/)).toBeInTheDocument());
    expect(loadConquestSave()?.game.turn).toBe(2);
    answerAndEndTurn();
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(3));
  });

  it('never hands the game of one account to the next one on the same browser', async () => {
    const first = mount();
    start(5);
    await synced();
    first.unmount();
    server.rows = [];
    mount({ id: 'beto', email: 'beto@example.test', name: 'Beto' });
    await waitFor(() => expect(useConquestStore.getState().game).toBeNull());
    expect(loadConquestSave()).toBeNull();
    expect(server.slot).toBeNull();
  });

  it('gives a game started while signed out to whoever signs in next', async () => {
    const first = mount();
    start(5);
    await synced();
    first.unmount();
    server.rows = [];
    const guest = mount(null);
    play((s) => s.abandon());
    start(6);
    guest.unmount();
    mount({ id: 'beto', email: 'beto@example.test', name: 'Beto' });
    await synced();
    expect(server.slot).toMatchObject({ save: { game: { seed: 6 } } });
  });

  it('never takes an endless game started without an account for the one of the last account', async () => {
    const first = mount();
    start(5);
    await synced();
    first.unmount();
    mount(null);
    play((s) => s.start({ playerName: 'Ana', home: '14', world: true }));
    expect(useConquestStore.getState().record).toBeNull();
    expect(localStorage.getItem(SYNC_MARK_KEY)).toBeNull();
  });

  it('saves the last moves and leaves nothing behind when signing out', async () => {
    const screenOfAna = mount();
    start(5);
    await synced();
    play((s) => s.act({ type: 'fundraise' }));
    screenOfAna.unmount();
    await flushConquestCloud();
    leaveConquestCloud();
    expect(server.slot!.save.record!.moves).toEqual([{ type: 'fundraise' }]);
    expect(useConquestStore.getState().game).toBeNull();
    expect(loadConquestSave()).toBeNull();
    expect(localStorage.getItem(SYNC_MARK_KEY)).toBeNull();
  });

  it('keeps the game in the browser when the last moves could not be saved', async () => {
    const screenOfAna = mount();
    start(5);
    await synced();
    play((s) => s.act({ type: 'fundraise' }));
    screenOfAna.unmount();
    api.apiSend.mockRejectedValue(new ApiError(0, 'offline'));
    await flushConquestCloud();
    leaveConquestCloud();
    expect(useConquestStore.getState().game).not.toBeNull();
  });

  it('deletes the cloud save when the game is abandoned', async () => {
    mount();
    start(3);
    play((s) => s.endTurn());
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(2));
    play((s) => s.abandon());
    await waitFor(() => expect(server.slot).toBeNull());
  });

  it('deletes a game abandoned while its first save was still on its way', async () => {
    mount();
    await act(() => new Promise<void>((resolve) => setTimeout(resolve)));
    let answer = () => {};
    const answered = new Promise<void>((resolve) => (answer = resolve));
    api.apiSend.mockImplementationOnce(async (_path: string, body: { save: ConquestSave }) => {
      await answered;
      return store(body.save);
    });
    start(3);
    await waitFor(() => expect(api.apiSend).toHaveBeenCalled());
    play((s) => s.abandon());
    await act(async () => answer());
    await waitFor(() => expect(api.apiDelete).toHaveBeenCalled());
    expect(server.slot).toBeNull();
  });

  it('follows the game played in another tab, and goes on from there', async () => {
    mount();
    start(3);
    await synced();
    const { game, record } = useConquestStore.getState();
    const played = { game: endConquestTurn(game!), record: recordStep(record) };
    localStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(played));
    const { revision } = store(played);
    localStorage.setItem(SYNC_MARK_KEY, JSON.stringify({ userId: USER.id, revision, dirty: false }));
    act(() => {
      for (const key of [CONQUEST_SAVE_KEY, SYNC_MARK_KEY])
        window.dispatchEvent(new StorageEvent('storage', { key }));
    });
    expect(turn()).toBe(2);
    const before = server.writes;
    answerAndEndTurn();
    await waitFor(() => expect(server.slot?.save.game.turn).toBe(3));
    expect(server.writes).toBe(before + 1);
    expect(useCloudSyncStore.getState().conflict).toBeNull();
  });

  it('warns when the browser has no room for the game', async () => {
    mount(null);
    start(3);
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    play((s) => s.act({ type: 'fundraise' }));
    full.mockRestore();
    expect(screen.getByText(/No se pudo guardar/)).toBeInTheDocument();
    play((s) => s.act({ type: 'fundraise' }));
    expect(screen.getByText('Guardada en este navegador')).toBeInTheDocument();
  });

  it('says the game is only in this browser until the account holds it', async () => {
    mount();
    await waitFor(() => expect(api.apiGet).toHaveBeenCalled());
    await act(async () => {});
    start(3);
    expect(screen.getByText('Guardada en este navegador')).toBeInTheDocument();
    play((s) => s.endTurn());
    await synced();
    expect(server.slot?.save.game.turn).toBe(2);
  });

  it('leaves a cloud save it cannot read untouched', async () => {
    const unreadable = { save: { version: 2 } as unknown as ConquestSave, revision: 'future', updatedAt: '' };
    server.rows = [unreadable];
    mount();
    start(3);
    play((s) => s.endTurn());
    await waitFor(() => expect(screen.getByText(/Sin guardar en tu cuenta/)).toBeInTheDocument());
    expect(server.slot).toBe(unreadable);
  });
});

describe('ranked conquest games', () => {
  function finish(user: typeof USER | null = USER) {
    start(3);
    play((s) => s.act({ type: 'fundraise' }));
    act(() => useConquestStore.setState((s) => ({ game: { ...s.game!, isOver: true } })));
    return mount(user);
  }

  it('submits the setup and the moves, never a score', async () => {
    api.apiSend.mockImplementation(async (path: string) =>
      path === 'conquest/submit' ? { id: 'run', score: 12 } : { revision: 'r' },
    );
    finish();
    fireEvent.click(screen.getByRole('button', { name: 'Mandar al ranking' }));
    expect(await screen.findByText('Tu partida ya está en el ranking.')).toBeInTheDocument();
    expect(api.apiSend).toHaveBeenCalledWith('conquest/submit', {
      ticketId: 'ticket-3',
      rules: CONQUEST_RULES,
      setup: { home: '14', warMode: false, scenarioId: null, startAs: 'civilian' },
      moves: [{ type: 'fundraise' }],
    });
  });

  it('records an endless game, orders of the world included, and sends it to its own ranking', async () => {
    api.apiSend.mockResolvedValue({ id: 'run', score: 3 });
    const options = { playerName: 'Ana', home: '14', character: 'mayor', world: true, openingCard: true };
    play((s) => s.start(options, { id: 'ticket-3', seed: 3, today: null }));
    act(() =>
      useConquestStore.setState((s) => ({
        game: { ...s.game!, pendingEvent: null, world: { ...s.game!.world!, cards: [] } },
      })),
    );
    play((s) => s.command({ type: 'retire' }));
    const { record, game } = useConquestStore.getState();
    expect(game?.isOver).toBe(true);
    expect(loadConquestSave()?.record).toEqual(record);
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Mandar al ranking' }));
    expect(await screen.findByText('Tu partida ya está en el ranking.')).toBeInTheDocument();
    expect(api.apiSend).toHaveBeenCalledWith('conquest/stories', {
      story: true,
      ticketId: 'ticket-3',
      rules: STORY_RULES,
      setup: { home: '14', warMode: false, character: 'mayor', scenarioId: null, situation: null },
      moves: [[expect.any(Number)]],
    });
  });

  it('keeps no log of an endless game without a ticket and says why it cannot rank', () => {
    const options = { playerName: 'Ana', home: '14', character: 'mayor', world: true };
    play((s) => s.start(options));
    expect(useConquestStore.getState().record).toBeNull();
    act(() => useConquestStore.setState((s) => ({ game: { ...s.game!, isOver: true } })));
    mount();
    expect(screen.getByText(/queda fuera del ranking/)).toBeInTheDocument();
  });

  it('explains a refused game', async () => {
    api.apiSend.mockImplementation(async (path: string) => {
      if (path === 'conquest/submit') throw new ApiError(422, 'Invalid run');
      return { revision: 'r' };
    });
    finish();
    fireEvent.click(screen.getByRole('button', { name: 'Mandar al ranking' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El servidor no pudo validar esta partida.');
  });

  it('asks a signed-out player to sign in and tells unranked games why', () => {
    finish(null).unmount();
    mount(null);
    expect(screen.getByText(/Iniciá sesión con la cuenta/)).toBeInTheDocument();
    const { record } = useConquestStore.getState();
    act(() => useConquestStore.setState({ record: { ...(record as ConquestRecord), ticketId: null } }));
    expect(screen.getByText(/queda fuera del ranking/)).toBeInTheDocument();
    act(() => useConquestStore.setState({ record: null }));
    expect(screen.getByText(/empezó con reglas anteriores/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mandar al ranking' })).not.toBeInTheDocument();
  });
});
