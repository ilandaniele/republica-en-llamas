import { presidencySummaries, redactMatchFor, seatPresidentialCard } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { roomOptions } from './options.js';
import { rankingStatus } from './ranking.js';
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
  const { match } = room;
  const { bots: _bots, ...rules } = roomOptions(room);
  /** Whoever left no longer sees the hand the bot plays for them. */
  const hand = match?.seats.some((seat) => seat.id === you && seat.left) ? '' : you;
  return {
    code: room.code,
    status: room.status,
    maxPlayers: room.maxPlayers,
    turnSeconds: room.turnSeconds,
    turnLimit: room.turnLimit,
    ...rules,
    host: room.host,
    you,
    members: room.members.map(
      ({ userId: memberId, seat, name, party, founded, home, trade, ready, bot }) => ({
        seat,
        name,
        party,
        founded: founded ?? null,
        home,
        trade: trade ?? null,
        bot: !!bot,
        ready,
        online: !!bot || online.has(memberId),
        submitted: room.submitted.includes(seat),
      }),
    ),
    match: match && redactMatchFor(match, hand),
    plan: room.plans[you] ?? [],
    choice: room.choices?.[you] ?? null,
    presidentialCard: match && hand ? seatPresidentialCard(match, hand) : null,
    decision: room.decisions?.[you] ?? null,
    vote: room.votes?.[you] ?? null,
    nations: match ? presidencySummaries(match) : {},
    ranking: rankingStatus(room, userId),
    deadline: room.deadline,
    now,
  };
}
