import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestMatch } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { ApiError } from '../../../../lib/api.js';
import { initI18n } from '../../../../lib/i18n.js';
import { formatRoomCode, normalizeRoomCode, roomErrorCode } from '../onlineApi.js';
import OnlineScreen from '../OnlineScreen.js';
import { ONLINE_ROOM_KEY, useOnlineStore } from '../onlineStore.js';

vi.mock('../../../../lib/runTicket.js', () => ({ ensureSession: vi.fn(async () => true) }));

const CODE = 'ABCDEFGH23';

class FakeSocket {
  static OPEN = 1;
  static instances: FakeSocket[] = [];
  readyState = 0;
  sent: string[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  constructor(readonly url: string) {
    FakeSocket.instances.push(this);
  }
  send(data: string) {
    this.sent.push(data);
  }
  close() {
    this.readyState = 3;
  }
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  push(room: ConquestRoomView) {
    this.onmessage?.({ data: JSON.stringify({ type: 'room', room }) });
  }
  drop(code = 1006, reason = '') {
    this.readyState = 3;
    this.onclose?.({ code, reason });
  }
}

const latestSocket = () => FakeSocket.instances.at(-1)!;

function lobbyView(overrides: Partial<ConquestRoomView> = {}): ConquestRoomView {
  return {
    code: CODE,
    status: 'lobby',
    maxPlayers: 4,
    turnSeconds: 120,
    turnLimit: 20,
    host: 's1',
    you: 's1',
    members: [
      { seat: 's1', name: 'Ana', party: 'pj', home: '02', ready: false, online: true, submitted: false },
      { seat: 's2', name: 'Beto', party: 'ucr', home: '50', ready: false, online: true, submitted: false },
    ],
    match: null,
    plan: [],
    deadline: null,
    now: Date.now(),
    ...overrides,
  };
}

function playingView(overrides: Partial<ConquestRoomView> = {}): ConquestRoomView {
  const match = createConquestMatch(9, {
    seats: [
      { id: 's1', name: 'Ana', home: '50', party: 'pj' },
      { id: 's2', name: 'Beto', home: '50', party: 'ucr' },
    ],
  });
  return lobbyView({
    status: 'playing',
    match: { ...match, seed: 0 },
    deadline: Date.now() + 90_000,
    ...overrides,
  });
}

const fetchMock = vi.fn();

function reply(body: unknown, status = 200) {
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
}

function mount(path = '/conquista/online') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <OnlineScreen />
    </MemoryRouter>,
  );
}

function show(room: ConquestRoomView) {
  act(() => {
    useOnlineStore.setState({ room, clockOffset: 0, connection: 'open', error: null, busy: false });
  });
}

async function enterRoom(room: ConquestRoomView) {
  localStorage.setItem(ONLINE_ROOM_KEY, room.code);
  reply(room);
  mount();
  await act(async () => {});
  act(() => latestSocket().open());
  return latestSocket();
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
  FakeSocket.instances = [];
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('WebSocket', FakeSocket);
  useOnlineStore.getState().exit();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('room code helpers', () => {
  it('normalizes typed codes and keeps server error codes', () => {
    expect(normalizeRoomCode('abcde-fgh 23')).toBe(CODE);
    expect(formatRoomCode(CODE)).toBe('ABCDE-FGH23');
    expect(roomErrorCode(new ApiError(409, 'room_full'))).toBe('room_full');
    expect(roomErrorCode(new ApiError(422, 'plan:needs_funds'))).toBe('plan:needs_funds');
    expect(roomErrorCode(new ApiError(429, 'Too many requests'))).toBe('rate_limited');
    expect(roomErrorCode(new ApiError(500, 'Internal server error'))).toBe('generic');
    expect(roomErrorCode(new TypeError('fetch failed'))).toBe('network');
  });
});

describe('online entry', () => {
  it('needs a name and a full code before joining, then opens the room socket', async () => {
    mount(`/conquista/online?code=${CODE.toLowerCase()}`);
    const join = screen.getByRole('button', { name: 'Entrar' });
    expect(screen.getByLabelText('Código de sala')).toHaveValue('ABCDE-FGH23');
    expect(join).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Beto' } });
    expect(join).toBeEnabled();

    reply(lobbyView({ you: 's2' }));
    await act(async () => fireEvent.click(join));
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`/api/conquest/rooms/${CODE}/join`);
    expect(JSON.parse(init.body)).toEqual({ name: 'Beto' });
    expect(screen.getByRole('heading', { name: 'Sala ABCDE-FGH23' })).toBeInTheDocument();
    expect(latestSocket().url).toContain(`/api/conquest/rooms/${CODE}/ws`);
    expect(localStorage.getItem(ONLINE_ROOM_KEY)).toBe(CODE);
  });

  it('creates a room with the chosen rules and explains server refusals', async () => {
    mount();
    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Jugadores'), { target: { value: '6' } });
    reply({ error: 'Too many requests' }, 429);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Crear sala' })));
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({
      name: 'Ana',
      maxPlayers: 6,
      turnSeconds: 120,
      turnLimit: 20,
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Demasiados pedidos');
  });
});

describe('online lobby', () => {
  it('lists players with parties and lets the host start only when everyone is ready', async () => {
    show(lobbyView());
    mount();
    const players = screen.getByRole('list');
    expect(within(players).getByText(/Beto/)).toBeInTheDocument();
    expect(within(players).getByText(/UCR/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Empezar partida' })).toBeDisabled();

    show(lobbyView({ members: lobbyView().members.map((member) => ({ ...member, ready: true })) }));
    reply(playingView());
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Empezar partida' })));
    expect(fetchMock.mock.calls[0]![0]).toBe(`/api/conquest/rooms/${CODE}/start`);
    expect(screen.getByRole('heading', { name: 'Turno 1 de 20' })).toBeInTheDocument();
  });

  it('only offers parties no other player took', () => {
    show(lobbyView({ you: 's2' }));
    mount();
    const options = within(screen.getByLabelText('Tu partido')).getAllByRole('option');
    expect(options.map((option) => option.textContent)).not.toContain('PJ');
    expect(screen.queryByRole('button', { name: 'Empezar partida' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Estoy listo')).not.toBeChecked();
  });
});

describe('online match', () => {
  it('builds a plan over the socket and ends the turn', async () => {
    const socket = await enterRoom(playingView());
    expect(fetchMock.mock.calls[0]![0]).toBe(`/api/conquest/rooms/${CODE}`);
    expect(screen.getByText(/Cierra en 1:/)).toBeInTheDocument();
    expect(screen.getAllByText('Beto').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Recaudar fondos' }));
    expect(JSON.parse(socket.sent.at(-1)!)).toEqual({ type: 'plan', actions: [{ type: 'fundraise' }] });
    expect(screen.getByRole('button', { name: 'Quitar Recaudar fondos' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Terminar turno' }));
    expect(JSON.parse(socket.sent.at(-1)!)).toEqual({ type: 'end_turn', actions: [{ type: 'fundraise' }] });

    const submitted = playingView({ plan: [{ type: 'fundraise' }] });
    submitted.members[0]!.submitted = true;
    act(() => socket.push(submitted));
    expect(screen.getByText('Turno enviado. Esperando a 1 más.')).toBeInTheDocument();
  });

  it('disables actions the engine refuses and shows why', () => {
    const view = playingView();
    view.match!.seats[0]!.career.funds = 0;
    show(view);
    mount();
    expect(screen.getByRole('button', { name: /Contratar custodia/ })).toBeDisabled();
    expect(screen.getAllByText('No te alcanzan los fondos.').length).toBeGreaterThan(0);
  });

  it('reconnects after a dropped socket and stops when the room closes', async () => {
    await enterRoom(playingView());
    vi.useFakeTimers();
    act(() => latestSocket().drop());
    expect(screen.getByText('Sin conexión. Reconectando…')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(FakeSocket.instances).toHaveLength(2);
    act(() => latestSocket().open());
    act(() => latestSocket().drop(1000, 'room_closed'));
    expect(useOnlineStore.getState().room).toBeNull();
    expect(localStorage.getItem(ONLINE_ROOM_KEY)).toBeNull();
  });

  it('shows the final standings', () => {
    const view = playingView({ status: 'finished', deadline: null });
    view.match = { ...view.match!, isOver: true, winners: ['s2'] };
    view.match.seats[1]!.score = 12;
    show(view);
    mount();
    expect(screen.getByRole('dialog', { name: 'Ganó Beto' })).toBeInTheDocument();
  });
});
