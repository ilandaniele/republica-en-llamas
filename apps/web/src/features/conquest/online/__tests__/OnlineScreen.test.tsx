import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createConquestMatch,
  presidencySummaries,
  redactMatchFor,
  resolveConquestRound,
  seatPresidentialCard,
} from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { ApiError } from '../../../../lib/api.js';
import { initI18n } from '../../../../lib/i18n.js';
import { formatRoomCode, normalizeRoomCode, roomErrorCode } from '../onlineApi.js';
import type { ConquestMapProps } from '../../map/ConquestMap.js';
import OnlineScreen from '../OnlineScreen.js';
import { ONLINE_ROOM_KEY, useOnlineStore } from '../onlineStore.js';

vi.mock('../../../../lib/runTicket.js', () => ({ ensureSession: vi.fn(async () => true) }));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../map3d/ConquestMap3D.js', () => ({
  default: ({ game, commanded, armyColors }: ConquestMapProps) => (
    <div data-testid="map-3d">
      {JSON.stringify({ commanded, armyColors, event: game.pendingEvent?.province })}
    </div>
  ),
}));

const entitlements = vi.hoisted(() => ({ owned: [] as string[] }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: (id: string) => entitlements.owned.includes(id) }),
}));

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
      {
        seat: 's1',
        name: 'Ana',
        party: 'pj',
        founded: null,
        home: '02',
        ready: false,
        bot: false,
        online: true,
        submitted: false,
      },
      {
        seat: 's2',
        name: 'Beto',
        party: 'ucr',
        founded: null,
        home: '50',
        ready: false,
        bot: false,
        online: true,
        submitted: false,
      },
    ],
    warMode: false,
    events: false,
    scenarioId: null,
    match: null,
    plan: [],
    choice: null,
    presidentialCard: null,
    decision: null,
    nations: {},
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

function warView(overrides: Partial<ConquestRoomView> = {}): ConquestRoomView {
  const match = createConquestMatch(9, {
    seats: [
      { id: 's1', name: 'Ana', home: '50', party: 'pj' },
      { id: 's2', name: 'Beto', home: '70', party: 'ucr' },
    ],
    warMode: true,
    events: true,
  });
  return playingView({ warMode: true, events: true, match: { ...match, seed: 0 }, ...overrides });
}

/** Ana (s1) governs the country: her view carries her classic card and a seedless government. */
function presidentView(you = 's1'): ConquestRoomView {
  const match = createConquestMatch(9, {
    seats: [
      { id: 's1', name: 'Ana', home: '50', party: 'pj' },
      { id: 's2', name: 'Beto', home: '70', party: 'ucr' },
    ],
  });
  const seats = match.seats.map((seat) =>
    seat.id === 's1' ? { ...seat, career: { ...seat.career, office: 'presidente' as const } } : seat,
  );
  const governed = resolveConquestRound({ ...match, seats }, { s1: [], s2: [] });
  return playingView({
    you,
    match: redactMatchFor(governed, you),
    presidentialCard: seatPresidentialCard(governed, you),
    nations: presidencySummaries(governed),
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
  entitlements.owned = [];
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

describe('online rules and founded parties', () => {
  it('lets the host switch war mode and events, and warns about shared homes', async () => {
    show(lobbyView({ members: lobbyView().members.map((member) => ({ ...member, ready: true })) }));
    mount();
    reply(lobbyView({ warMode: true }));
    await act(async () => fireEvent.click(screen.getByLabelText('Empezar en guerra')));
    expect(fetchMock.mock.calls[0]![0]).toBe(`/api/conquest/rooms/${CODE}/lobby`);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({ warMode: true });

    const sameHome = lobbyView({ warMode: true });
    sameHome.members = sameHome.members.map((member) => ({ ...member, home: '50', ready: true }));
    show(sameHome);
    expect(screen.getByRole('button', { name: 'Empezar partida' })).toBeDisabled();
    expect(screen.getByText(/cada jugador necesita otra provincia/)).toBeInTheDocument();
  });

  it('shows guests the rules read-only', () => {
    show(lobbyView({ you: 's2', events: true }));
    mount();
    expect(screen.queryByLabelText('Empezar en guerra')).not.toBeInTheDocument();
    expect(screen.getByText('Empezar en guerra: no')).toBeInTheDocument();
    expect(screen.getByText('Cartas de evento: sí')).toBeInTheDocument();
  });

  it('founds a party with a validated name and a free colour', async () => {
    const view = lobbyView({ you: 's2' });
    view.members[0]!.founded = { name: 'Frente Sur', color: '#f97316' };
    show(view);
    mount();
    expect(screen.getByText(/Frente Sur/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Fundar mi propio partido'));
    expect(screen.getByLabelText('Color 1')).toBeDisabled();
    const found = screen.getByRole('button', { name: 'Fundar partido' });
    fireEvent.change(screen.getByLabelText('Nombre del partido'), { target: { value: '<b>' } });
    expect(found).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Nombre del partido'), { target: { value: 'Movimiento Norte' } });
    reply(view);
    await act(async () => fireEvent.click(found));
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({
      founded: { name: 'Movimiento Norte', color: '#14b8a6' },
    });
  });
});

const BOT = {
  seat: 's3',
  name: 'Bot 1',
  party: 'pro' as const,
  founded: null,
  home: '14',
  bot: true,
  ready: true,
  online: true,
  submitted: false,
};

describe('online bots', () => {
  it('lets the host choose how many free seats they fill', async () => {
    show(lobbyView({ members: [...lobbyView().members, BOT] }));
    mount();
    const bots = screen.getByLabelText('Bots');
    expect(bots).toHaveValue('1');
    expect(within(bots).getAllByRole('option')).toHaveLength(3);
    expect(within(screen.getByRole('list')).getByText('Bot')).toBeInTheDocument();
    expect(
      within(screen.getByLabelText('Tu partido')).getByRole('option', { name: 'PRO' }),
    ).toBeInTheDocument();
    reply(lobbyView());
    await act(async () => fireEvent.change(bots, { target: { value: '2' } }));
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({ bots: 2 });
  });

  it('starts alone against bots', () => {
    show(lobbyView({ members: [lobbyView().members[0]!, BOT] }));
    mount();
    expect(screen.getByRole('button', { name: 'Empezar partida' })).toBeEnabled();
  });

  it('tells guests how many there are without letting them change it', () => {
    show(lobbyView({ you: 's2', members: [...lobbyView().members, BOT] }));
    mount();
    expect(screen.queryByLabelText('Bots')).not.toBeInTheDocument();
    expect(screen.getByText('Bots: 1')).toBeInTheDocument();
  });

  it('marks them in the match and never waits for them', () => {
    const view = playingView({ plan: [] });
    view.match!.seats[1]!.bot = true;
    view.members = [
      { ...view.members[0]!, submitted: true },
      { ...BOT, seat: 's2' },
    ];
    show(view);
    mount();
    expect(document.querySelector('[data-state="bot"]')).toHaveTextContent('Bot 1');
    expect(screen.getByText('Turno enviado. Esperando a 0 más.')).toBeInTheDocument();
  });
});

describe('online 3D map', () => {
  const getContext = HTMLCanvasElement.prototype.getContext;

  beforeEach(() => {
    vi.stubGlobal('WebGL2RenderingContext', function WebGL2RenderingContext() {});
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
      getExtension: () => ({ loseContext: vi.fn() }),
    })) as unknown as typeof getContext;
  });
  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = getContext;
  });

  it('switches to the solo 3D map with your armies, everyone’s colours and your card', async () => {
    const view = warView();
    view.match!.seats[0]!.event = { cardId: 'donor', province: '14' };
    view.choice = 0;
    show(view);
    mount();
    fireEvent.click(screen.getByRole('button', { name: '3D' }));
    const map = await screen.findByTestId('map-3d');
    const { commanded, armyColors, event } = JSON.parse(map.textContent!);
    expect(commanded).toEqual(['50']);
    expect(Object.keys(armyColors).sort()).toEqual(['50', '70']);
    expect(event).toBe('14');
    fireEvent.click(screen.getByRole('button', { name: '2D' }));
    expect(document.querySelectorAll('[data-province]')).toHaveLength(24);
  });
});

describe('online economy and war on crisis', () => {
  it('shows the shared economy and tells when war breaks out', () => {
    const view = playingView();
    view.match!.log = [
      { turn: 3, kind: 'economy', shock: 'run' },
      { turn: 4, kind: 'war_outbreak' },
    ];
    show(view);
    mount();
    expect(screen.getByRole('region', { name: 'Economía del país' })).toBeInTheDocument();
    expect(screen.getByText(/estalla la guerra/)).toBeInTheDocument();
    expect(screen.getByText(/Corrida cambiaria/)).toBeInTheDocument();
  });

  it('counts down to war while the country is on the brink', () => {
    const view = playingView();
    view.match!.crisisTurns = 2;
    view.match!.log = [{ turn: 3, kind: 'crisis', stage: 'riots' }];
    show(view);
    mount();
    expect(screen.getByText('Turnos hasta la guerra si nada cambia: 4')).toBeInTheDocument();
    expect(screen.getByText(/La crisis se agrava/)).toBeInTheDocument();
  });

  it('hides the economy in matches from before it was shared', () => {
    const view = playingView();
    delete view.match!.economy;
    show(view);
    mount();
    expect(document.querySelector('.conquest-economy')).toBeNull();
  });
});

describe('online war and events', () => {
  it('plans troop orders for the provinces you command and shows rival armies', async () => {
    const socket = await enterRoom(warView());
    fireEvent.click(screen.getByRole('button', { name: /Entrenar tropas en Mendoza/ }));
    expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
      type: 'plan',
      actions: [{ type: 'train_troops', province: '50' }],
    });
    expect(screen.getByRole('button', { name: /Desarrollar medicamentos/ })).toBeEnabled();
    expect(screen.getByRole('group', { name: 'Mover tropas' })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-army="true"]')).toHaveLength(2);
    expect(screen.getAllByText(/tropas/).length).toBeGreaterThan(0);
  });

  it('opens your secret event card, sends the answer and keeps it changeable', async () => {
    const view = warView();
    view.match!.seats[0]!.event = { cardId: 'donor', province: '50' };
    view.match!.seats[1]!.event = null;
    const socket = await enterRoom(view);
    const dialog = screen.getByRole('dialog', { name: 'Un empresario quiere "colaborar"' });
    expect(within(dialog).getByText(/Cierra en/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /Aceptar el sobre/ }));
    expect(JSON.parse(socket.sent.at(-1)!)).toEqual({ type: 'event', choice: 0 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Respondiste: Aceptar el sobre')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar respuesta' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('tells the battle story in the chronicle', () => {
    const view = warView();
    view.match!.seats.forEach((seat) => (seat.event = null));
    view.match!.log = [
      {
        turn: 1,
        kind: 'battle',
        from: '50',
        to: '70',
        attacker: { force: 'state', seat: 's1' },
        defender: { force: 'state', seat: 's2' },
        won: true,
      },
      { turn: 1, kind: 'uprising', seat: 's2' },
    ];
    show(view);
    mount();
    expect(screen.getByText(/Ana tomó San Juan desde Mendoza/)).toBeInTheDocument();
    expect(screen.getByText(/Beto fue derrocado/)).toBeInTheDocument();
  });

  it('marks seats the AI took over in the standings and the chronicle', () => {
    const view = warView();
    view.match!.seats.forEach((seat) => (seat.event = null));
    view.match!.seats[1] = { ...view.match!.seats[1]!, ai: true, idleRounds: 2 };
    view.match!.log = [{ turn: 2, kind: 'ai_takeover', seat: 's2' }];
    show(view);
    mount();
    const beto = screen.getAllByText('Beto').at(-1)!.closest('li')!;
    expect(within(beto).getByText('IA')).toBeInTheDocument();
    expect(screen.getByText(/Beto no jugó 2 rondas; la IA lo reemplaza/)).toBeInTheDocument();
  });
});

describe('online scenarios and presidency', () => {
  it('lets the host pick an era, with locked scenarios shown locked', async () => {
    show(lobbyView());
    mount();
    const picker = screen.getByLabelText('Punto de partida') as HTMLSelectElement;
    const convertibilidad = within(picker).getByRole('option', { name: /La Convertibilidad/ });
    expect(convertibilidad).toBeDisabled();
    expect(screen.getByText(/Todos arrancan como civiles/)).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    cleanup();
    entitlements.owned = ['mode_historical'];
    show(lobbyView());
    mount();
    reply(lobbyView({ scenarioId: 'convertibilidad' }));
    await act(async () =>
      fireEvent.change(screen.getByLabelText('Punto de partida'), { target: { value: 'convertibilidad' } }),
    );
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({ scenarioId: 'convertibilidad' });
  });

  it('shows guests the picked era read-only', () => {
    show(lobbyView({ you: 's2', scenarioId: 'convertibilidad' }));
    mount();
    expect(screen.queryByLabelText('Punto de partida')).not.toBeInTheDocument();
    expect(screen.getByText(/Época: 1991 · La Convertibilidad/)).toBeInTheDocument();
  });

  it('gives the president the national strip and the classic card, answered over the socket', async () => {
    const view = presidentView();
    const card = view.presidentialCard!;
    const socket = await enterRoom(view);
    expect(screen.getByRole('heading', { name: 'Gobierno nacional' })).toBeInTheDocument();
    const dialog = screen.getByRole('dialog', card.isLaw ? undefined : { name: 'Decisión presidencial' });
    expect(within(dialog).getByText(/Cierra en/)).toBeInTheDocument();
    if (card.isLaw) {
      fireEvent.click(within(dialog).getByRole('button', { name: 'Mandar al Congreso' }));
      expect(JSON.parse(socket.sent.at(-1)!)).toEqual({
        type: 'presidential',
        decision: { congress: 'vote' },
      });
    } else {
      fireEvent.click(within(dialog).getAllByRole('button')[0]!);
      fireEvent.click(within(dialog).getByRole('button', { name: /CONFIRMAR TURNO/ }));
      expect(JSON.parse(socket.sent.at(-1)!)).toMatchObject({ type: 'presidential' });
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/^Respondiste:/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar respuesta' })).toBeInTheDocument();
  });

  it('can put the classic card off and shows the default answer', async () => {
    await enterRoom(presidentView());
    fireEvent.click(screen.getByRole('button', { name: 'Decidir después' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/^Sin respuesta se elige:/)).toBeInTheDocument();
  });

  it('shows rivals only the public approval of the president', async () => {
    const view = presidentView('s2');
    expect(view.match!.seats[0]!.presidency).toBeNull();
    await enterRoom(view);
    expect(screen.queryByRole('heading', { name: 'Gobierno nacional' })).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/aprobación \d+%/)).toBeInTheDocument();
  });
});
