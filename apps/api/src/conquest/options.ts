import { botCount } from './seating.js';
import type { RoomCommand, RoomRecord } from './types.js';

type LobbyCommand = Extract<RoomCommand, { type: 'lobby' }>;

const OPTION_KEYS = ['warMode', 'events', 'scenarioId', 'president', 'isPublic', 'bots'] as const;

type OptionKey = (typeof OPTION_KEYS)[number];
export type RoomOptions = Required<Pick<LobbyCommand, OptionKey>>;
export type MemberUpdate = Omit<LobbyCommand, OptionKey | 'type'>;

const isOptionKey = (key: string): key is OptionKey => (OPTION_KEYS as readonly string[]).includes(key);

/** What the host picked, with the defaults of options added after a room was stored. */
export function roomOptions(room: RoomRecord): RoomOptions {
  return {
    warMode: !!room.warMode,
    events: !!room.events,
    scenarioId: room.scenarioId ?? null,
    president: room.president ?? null,
    isPublic: !!room.isPublic,
    bots: botCount(room),
  };
}

/** Splits a lobby change into the host's options and what any member sets for themselves. */
export function splitLobbyCommand(command: LobbyCommand): [Partial<RoomOptions>, MemberUpdate] {
  const { type: _type, ...fields } = command;
  const given = Object.entries(fields).filter(([, value]) => value !== undefined);
  return [
    Object.fromEntries(given.filter(([key]) => isOptionKey(key))),
    Object.fromEntries(given.filter(([key]) => !isOptionKey(key))),
  ];
}

/** The options after a change. Another era has another president, so the role goes back to nobody. */
export function changedOptions(current: RoomOptions, asked: Partial<RoomOptions>): RoomOptions {
  const { scenarioId = current.scenarioId } = asked;
  const president = scenarioId === current.scenarioId ? current.president : null;
  return { ...current, president, ...asked };
}

export const isSameOptions = (a: RoomOptions, b: RoomOptions) =>
  OPTION_KEYS.every((key) => a[key] === b[key]);
