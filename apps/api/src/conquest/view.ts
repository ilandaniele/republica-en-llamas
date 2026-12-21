import { presidencySummaries, redactMatchFor, seatPresidentialCard } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { findMember } from './room.js';
import type { RoomRecord } from './types.js';

export type RoomView = ConquestRoomView;

/**
 * What one member may see: no user ids, no other seat's pending plan, event card, national
 * government or answers, and no RNG seed (the match's or the classic game's; they would let a client
 * precompute swings, battles and upcoming cards). Other presidents show only a public summary.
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
    scenarioId: room.scenarioId ?? null,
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
    match: room.match && redactMatchFor(room.match, you),
    plan: room.plans[you] ?? [],
    choice: room.choices?.[you] ?? null,
    presidentialCard: room.match && seatPresidentialCard(room.match, you),
    decision: room.decisions?.[you] ?? null,
    nations: room.match ? presidencySummaries(room.match) : {},
    deadline: room.deadline,
    now,
  };
}
