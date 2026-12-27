import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestMatch, redactMatchFor, resolveConquestRound } from '@republica/game-engine';
import type {
  ConquestMatch,
  ConquestMatchLogEntry,
  ConquestRoomView,
  ConquestSeat,
} from '@republica/game-engine';
import { initI18n } from '../../../../lib/i18n.js';
import { ONLINE_ROOM_KEY, useOnlineStore } from '../onlineStore.js';
import { mountOnline, stubFetch } from './onlineHarness.js';
import { CODE, FakeSocket, latestSocket, lobbyView, playingView, warView } from './roomFixtures.js';

vi.mock('../../../../lib/runTicket.js', () => ({ ensureSession: vi.fn(async () => true) }));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const HOME = '50';
const fetchMock = vi.fn();
const newMatch = (options: Partial<Parameters<typeof createConquestMatch>[1]> = {}) =>
  createConquestMatch(9, {
    seats: [
      { id: 's1', name: 'Ana', home: HOME, party: 'pj' },
      { id: 's2', name: 'Beto', home: '70', party: 'ucr' },
    ],
    ...options,
  });

function withSeat(
  match: ConquestMatch,
  id: string,
  career: Partial<ConquestSeat['career']>,
  extra: Partial<ConquestSeat> = {},
): ConquestMatch {
  const seats = match.seats.map((seat) =>
    seat.id === id ? { ...seat, ...extra, career: { ...seat.career, ...career } } : seat,
  );
  return { ...match, seats };
}

/** Opens a room in progress as Ana sees it, connected to the fake socket. */
async function play(match: ConquestMatch, overrides: Partial<ConquestRoomView> = {}): Promise<FakeSocket> {
  const room = playingView({ match: redactMatchFor(match, 's1'), ...overrides });
  localStorage.setItem(ONLINE_ROOM_KEY, room.code);
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(room)));
  mountOnline();
  await act(async () => {});
  act(() => latestSocket().open());
  return latestSocket();
}

/** The orders sent, without the turn each one is for. */
const sent = (socket: FakeSocket) =>
  socket.sent.map((message) => {
    const { turn: _turn, ...order } = JSON.parse(message);
    return order;
  });
const button = (name: string | RegExp) => screen.getByRole('button', { name });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
  FakeSocket.instances = [];
  fetchMock.mockReset();
  stubFetch(fetchMock);
  vi.stubGlobal('WebSocket', FakeSocket);
  useOnlineStore.getState().exit();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('taking an order back', () => {
  it('takes with it the orders that needed it', async () => {
    const socket = await play(newMatch(), {
      plan: [{ type: 'choose_path', path: 'teacher' }, { type: 'work' }, { type: 'fundraise' }],
    });
    fireEvent.click(screen.getByRole('button', { name: /^Quitar .*Docente/ }));
    expect(sent(socket).at(-1)).toEqual({ type: 'plan', actions: [{ type: 'fundraise' }] });
  });
});

describe('online trades', () => {
  it('picks a trade in the lobby and shows everyone else’s', async () => {
    const [ana, beto] = lobbyView().members;
    const room = lobbyView({ members: [ana!, { ...beto!, trade: 'journalist' }] });
    act(() => useOnlineStore.setState({ room, connection: 'open', error: null, busy: false }));
    mountOnline();
    expect(within(screen.getByRole('list')).getByText(/UCR · Mendoza · Periodista/)).toBeInTheDocument();
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(room)));
    await act(async () =>
      fireEvent.change(screen.getByLabelText('Tu trabajo'), { target: { value: 'doctor' } }),
    );
    expect(fetchMock.mock.calls[0]![0]).toBe(`/api/conquest/rooms/${CODE}/lobby`);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({ trade: 'doctor' });
  });

  it('plans the shift of work and the signature action of the trade', async () => {
    const seats = [
      { id: 's1', name: 'Ana', home: HOME, party: 'pj' as const, trade: 'doctor' as const },
      { id: 's2', name: 'Beto', home: '70', party: 'ucr' as const },
    ];
    const socket = await play(withSeat(newMatch({ seats }), 's1', { rank: 1, funds: 100 }));
    fireEvent.click(button(/Hacer guardia en el hospital/));
    fireEvent.click(button(/Abrir una salita/));
    expect(sent(socket).at(-1)).toEqual({
      type: 'plan',
      actions: [{ type: 'work' }, { type: 'signature', province: HOME }],
    });
    expect(screen.getByText('Abrir una salita · Mendoza')).toBeInTheDocument();
    expect(button('Recaudar fondos')).toBeDisabled();
  });

  it('builds each order on the ones already planned', async () => {
    await play(newMatch());
    expect(screen.queryByRole('button', { name: /Dar clases/ })).not.toBeInTheDocument();
    fireEvent.click(button(/^Docente/));
    expect(screen.getByText('Nuevo trabajo: Docente')).toBeInTheDocument();
    expect(button(/Dar clases/)).toBeEnabled();
  });
});

describe('online elections', () => {
  const electionDay = () => ({ ...newMatch(), turn: 3 });

  it('shows the poll with named candidates and sends the ballot before the turn', async () => {
    const socket = await play(electionDay());
    expect(screen.getByRole('region', { name: 'Campaña' })).toBeInTheDocument();
    fireEvent.click(button('Ir a votar y terminar el turno'));
    const booth = screen.getByRole('dialog', { name: 'Cuarto oscuro' });
    fireEvent.click(within(booth).getByRole('radio', { name: /PJ/ }));
    await act(async () => fireEvent.click(within(booth).getByRole('button', { name: /Meter el sobre/ })));
    expect(sent(socket)).toEqual([
      { type: 'vote', ballot: 'pj' },
      { type: 'end_turn', actions: [] },
    ]);
    expect(screen.getByText(/^Tu voto: .+Solo lo ves vos/)).toBeInTheDocument();
  });

  it('keeps the turn open when the server refuses the ballot', async () => {
    const socket = await play(electionDay());
    socket.readyState = 3;
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'vote:bad_ballot' }), { status: 422 }),
    );
    await act(async () => useOnlineStore.getState().voteAndEndTurn('pj'));
    expect(fetchMock.mock.calls.at(-1)![0]).toBe(`/api/conquest/rooms/${CODE}/vote`);
    expect(screen.getByRole('alert')).toHaveTextContent('Esa boleta no está en el cuarto oscuro.');
  });
});

describe('online government', () => {
  it('offers measures, siege and protest answers to the president only', async () => {
    const governed = (id: string) => {
      const match = withSeat(newMatch(), id, { office: 'presidente', security: 100 });
      const next = resolveConquestRound(match, { s1: [], s2: [] });
      const home = { ...next.provinces[HOME]!, unrest: 70 };
      return { ...next, provinces: { ...next.provinces, [HOME]: home } };
    };
    const socket = await play(governed('s1'));
    fireEvent.click(button(/Subir la tasa/));
    fireEvent.click(button(/Negociar con los manifestantes/));
    expect(sent(socket).at(-1)!.actions).toEqual([
      { type: 'economic_measure', measure: 'raise_rates' },
      { type: 'handle_protest', province: HOME, method: 'negotiate' },
    ]);
    cleanup();
    useOnlineStore.getState().exit();
    await play(governed('s2'));
    expect(screen.queryByRole('button', { name: /Subir la tasa/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Gobierna el país: Beto \(UCR\)/)).not.toHaveTextContent('Por turno');
  });
});

describe('online troops and uprisings', () => {
  it('sends troops to a province tapped on the map', async () => {
    const socket = await play(warView().match!, { warMode: true });
    fireEvent.click(document.querySelector(`[data-troops="${HOME}"]`)!);
    const bar = screen.getByRole('region', { name: 'Órdenes en Mendoza' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Una tropa menos' }));
    const target = document.querySelector('path[aria-label^="Atacar "]')!;
    fireEvent.click(target);
    const [order] = sent(socket).at(-1)!.actions;
    expect(order).toMatchObject({ type: 'move_troops', from: HOME, unit: 'army' });
    expect(screen.queryByRole('region', { name: 'Órdenes en Mendoza' })).not.toBeInTheDocument();
  });

  it('organizes secret cells and counts the planned ones', async () => {
    const socket = await play(withSeat(newMatch(), 's1', { funds: 100, renown: 60 }, { cells: 1 }));
    expect(screen.getByText(/Células listas: 1/)).toBeInTheDocument();
    fireEvent.click(button(/Armar una célula secreta/));
    expect(sent(socket).at(-1)).toEqual({ type: 'plan', actions: [{ type: 'organize_cell' }] });
    expect(screen.getByText(/Células listas: 2/)).toBeInTheDocument();
  });

  it('takes no more orders once the turn is sent', async () => {
    const view = warView();
    const members = view.members.map((member) => ({ ...member, submitted: member.seat === 's1' }));
    await play(view.match!, { warMode: true, members });
    expect(screen.queryByRole('button', { name: /Recaudar fondos/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Entrenar/ })).not.toBeInTheDocument();
    fireEvent.click(document.querySelector(`[data-troops="${HOME}"]`)!);
    expect(screen.queryByRole('region', { name: 'Órdenes en Mendoza' })).not.toBeInTheDocument();
  });
});

describe('online chronicle', () => {
  it('speaks to you about your own news and names rivals in theirs', async () => {
    const strike = (seat: string): ConquestMatchLogEntry => ({
      turn: 2,
      kind: 'solo',
      seat,
      entry: { turn: 2, kind: 'strike', step: 'called', province: HOME },
    });
    await play({ ...newMatch(), log: [strike('s1'), strike('s2')] });
    expect(screen.getByText('Turno 2: llamaste a un paro en Mendoza.')).toBeInTheDocument();
    expect(screen.getByText('Turno 2: Beto llamó a un paro en Mendoza.')).toBeInTheDocument();
  });
});
