import { createConquestMatch } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';

export const CODE = 'ABCDEFGH23';

export class FakeSocket {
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

export const latestSocket = () => FakeSocket.instances.at(-1)!;

export function lobbyView(overrides: Partial<ConquestRoomView> = {}): ConquestRoomView {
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
        trade: null,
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
        trade: null,
        ready: false,
        bot: false,
        online: true,
        submitted: false,
      },
    ],
    warMode: false,
    events: false,
    scenarioId: null,
    president: null,
    isPublic: false,
    match: null,
    plan: [],
    choice: null,
    presidentialCard: null,
    decision: null,
    vote: null,
    nations: {},
    ranking: null,
    deadline: null,
    now: Date.now(),
    ...overrides,
  };
}

export function playingView(overrides: Partial<ConquestRoomView> = {}): ConquestRoomView {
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

export function warView(overrides: Partial<ConquestRoomView> = {}): ConquestRoomView {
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
