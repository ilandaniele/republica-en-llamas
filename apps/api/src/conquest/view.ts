import type { AiPartyId, ConquestMatch, ConquestMatchAction } from '@republica/game-engine';
import { findMember } from './room.js';
import type { RoomRecord, RoomStatus } from './types.js';

export interface RoomMemberView {
  seat: string;
  name: string;
  party: AiPartyId | null;
  home: string;
  ready: boolean;
  online: boolean;
  submitted: boolean;
}

export interface RoomView {
  code: string;
  status: RoomStatus;
  maxPlayers: number;
  turnSeconds: number;
  turnLimit: number;
  host: string;
  you: string;
  members: RoomMemberView[];
  match: ConquestMatch | null;
  plan: ConquestMatchAction[];
  deadline: number | null;
  now: number;
}

/**
 * What one member may see: no user ids, no other seat's pending plan,
 * and no RNG seed (it would let clients precompute election swings).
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
    host: room.host,
    you,
    members: room.members.map(({ userId: memberId, seat, name, party, home, ready }) => ({
      seat,
      name,
      party,
      home,
      ready,
      online: online.has(memberId),
      submitted: room.submitted.includes(seat),
    })),
    match: room.match && { ...room.match, seed: 0 },
    plan: room.plans[you] ?? [],
    deadline: room.deadline,
    now,
  };
}
