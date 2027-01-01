import { create } from 'zustand';
import type {
  ConquestBallot,
  ConquestMatchAction,
  ConquestRoomView,
  EventChoice,
  PresidentialDecision,
} from '@republica/game-engine';
import { ApiError } from '../../../lib/api.js';
import { browserStorage } from '../../../lib/browserStorage.js';
import { createRoom, getRoom, joinRoom, roomErrorCode, sendRoomOperation } from './onlineApi.js';
import type { CreateRoomInput, RoomOperation, RoomReply } from './onlineApi.js';
import { openRoomSocket } from './roomSocket.js';
import type { RoomSocket, SocketStatus } from './roomSocket.js';

export const ONLINE_ROOM_KEY = 'conquest.online.room';

interface OnlineStore {
  room: ConquestRoomView | null;
  /** Server clock minus local clock, so the turn timer agrees across devices. */
  clockOffset: number;
  connection: SocketStatus | 'idle';
  error: string | null;
  busy: boolean;
  create: (input: CreateRoomInput) => Promise<void>;
  join: (code: string, name: string) => Promise<void>;
  resume: () => Promise<void>;
  operate: (operation: RoomOperation) => Promise<void>;
  setPlan: (actions: ConquestMatchAction[]) => void;
  /** Answers this round's event card; it can change until the turn is sent. */
  chooseEvent: (choice: EventChoice) => void;
  /** Answers this round's classic presidential card; it can change until the turn is sent. */
  decidePresidential: (decision: PresidentialDecision) => void;
  /** Fills in this election's ballot and, once the server has it, ends the turn. */
  voteAndEndTurn: (ballot: ConquestBallot) => Promise<void>;
  endTurn: () => void;
  leave: () => Promise<void>;
  /** Leaves the screen but keeps the room saved, so coming back reconnects. */
  disconnect: () => void;
  exit: () => void;
  clearError: () => void;
}

/** Reasons the server gives for closing a member's socket that have their own message. */
const CLOSE_REASONS = ['not_member', 'removed', 'signed_out'];

/** The room closed or the player is no longer in it; anything else may work on the next try. */
const isGone = (error: unknown): boolean => error instanceof ApiError && [403, 404].includes(error.status);

let socket: RoomSocket | null = null;
/** Counts the times the screen was left: an answer asked for before that must not connect again. */
let departures = 0;

export const useOnlineStore = create<OnlineStore>((set, get) => {
  /** The reply to a request can land after the socket already told what came next: the older view is dropped. */
  const showView = (room: ConquestRoomView) => {
    const shown = get().room;
    if (shown?.code === room.code && room.now < shown.now) return;
    set({ room, clockOffset: room.now - Date.now() });
  };

  const disconnect = () => {
    departures += 1;
    socket?.close();
    socket = null;
    set({ room: null, connection: 'idle', busy: false });
  };

  const exit = () => {
    disconnect();
    browserStorage.removeItem(ONLINE_ROOM_KEY);
  };

  /** Shows why the server refused; whoever the host removed goes back to the entry screen. */
  const refuse = (error: unknown) => {
    const code = roomErrorCode(error);
    if (code === 'removed') exit();
    set({ error: code });
  };

  const connect = (code: string) => {
    socket?.close();
    socket = openRoomSocket(code, {
      onMessage: (message) =>
        message.type === 'room' ? showView(message.room) : set({ error: message.error }),
      onStatus: (connection) => set({ connection }),
      onClosed: (reason) => {
        exit();
        if (reason === 'room_closed') return;
        set({ error: CLOSE_REASONS.includes(reason) ? reason : 'generic' });
      },
      onUnreachable: () => {
        getRoom(code).then(showView, (error: unknown) => {
          if (isGone(error)) exit();
          if (roomErrorCode(error) === 'removed') refuse(error);
        });
      },
    });
  };

  const enter = (room: ConquestRoomView, askedAt: number) => {
    browserStorage.setItem(ONLINE_ROOM_KEY, room.code);
    if (askedAt !== departures) return;
    showView(room);
    if (!socket) connect(room.code);
  };

  const request = async (call: () => Promise<RoomReply>) => {
    const askedAt = departures;
    set({ busy: true, error: null });
    try {
      const reply = await call();
      if ('closed' in reply) exit();
      else enter(reply, askedAt);
    } catch (error) {
      if (askedAt === departures) refuse(error);
    } finally {
      if (askedAt === departures) set({ busy: false });
    }
  };

  const sendInGame = async (message: object, operation: RoomOperation) => {
    const room = get().room;
    if (!room) return;
    set({ error: null });
    const turn = room.match?.turn;
    if (socket?.send({ ...message, turn })) return;
    await request(() => sendRoomOperation(room.code, operation, turn));
  };

  const sendTurn = (type: 'plan' | 'end_turn', actions: ConquestMatchAction[]) =>
    void sendInGame(
      { type, actions },
      type === 'plan' ? { op: 'actions', body: { actions } } : { op: 'end-turn', body: { actions } },
    );

  return {
    room: null,
    clockOffset: 0,
    connection: 'idle',
    error: null,
    busy: false,
    create: (input) => request(() => createRoom(input)),
    join: (code, name) => request(() => joinRoom(code, name)),
    resume: async () => {
      const code = browserStorage.getItem(ONLINE_ROOM_KEY);
      if (!code || get().room) return;
      const askedAt = departures;
      try {
        enter(await getRoom(code), askedAt);
      } catch (error) {
        if (askedAt !== departures) return;
        if (isGone(error)) exit();
        refuse(error);
      }
    },
    operate: (operation) => {
      const room = get().room;
      return room ? request(() => sendRoomOperation(room.code, operation)) : Promise.resolve();
    },
    setPlan: (actions) => {
      const room = get().room;
      if (room) set({ room: { ...room, plan: actions } });
      sendTurn('plan', actions);
    },
    chooseEvent: (choice) => {
      const room = get().room;
      if (room) set({ room: { ...room, choice } });
      void sendInGame({ type: 'event', choice }, { op: 'event', body: { choice } });
    },
    decidePresidential: (decision) => {
      const room = get().room;
      if (room) set({ room: { ...room, decision } });
      void sendInGame({ type: 'presidential', decision }, { op: 'presidential', body: { decision } });
    },
    voteAndEndTurn: async (ballot) => {
      const room = get().room;
      if (room) set({ room: { ...room, vote: ballot } });
      await sendInGame({ type: 'vote', ballot }, { op: 'vote', body: { ballot } });
      if (!get().error) get().endTurn();
    },
    endTurn: () => sendTurn('end_turn', get().room?.plan ?? []),
    leave: async () => {
      const room = get().room;
      if (room) await request(() => sendRoomOperation(room.code, { op: 'leave' }));
      exit();
    },
    disconnect,
    exit,
    clearError: () => set({ error: null }),
  };
});
