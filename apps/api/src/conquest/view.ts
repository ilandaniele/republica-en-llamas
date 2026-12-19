import type { ConquestMatch, ConquestRoomView } from '@republica/game-engine';
import { findMember } from './room.js';
import type { RoomRecord } from './types.js';

export type RoomView = ConquestRoomView;

/** No RNG seed (it would let clients precompute swings and battles) and no other seat's event card. */
function redactMatch(match: ConquestMatch, you: string): ConquestMatch {
  const seats = match.seats.map((seat) => (seat.id === you ? seat : { ...seat, event: null }));
  return { ...match, seed: 0, seats };
}

/**
 * What one member may see: no user ids, no other seat's pending plan, event card or answer,
 * and no RNG seed.
 */
export function roomView(
  room: RoomRecord,
  userId: string,
  online: ReadonlySet<string>,
  now: number,
): RoomView {
  const you = findMember(room, userId)!.seat;
  return {
    code: room.code,
    status: room.status,
    maxPlayers: room.maxPlayers,
    turnSeconds: room.turnSeconds,
    turnLimit: room.turnLimit,
    warMode: !!room.warMode,
    events: !!room.events,
    host: room.host,
    you,
    members: room.members.map(({ userId: memberId, seat, name, party, founded, home, ready }) => ({
      seat,
      name,
      party,
      founded: founded ?? null,
      home,
      ready,
      online: online.has(memberId),
      submitted: room.submitted.includes(seat),
    })),
    match: room.match && redactMatch(room.match, you),
    plan: room.plans[you] ?? [],
    choice: room.choices?.[you] ?? null,
    deadline: room.deadline,
    now,
  };
}
