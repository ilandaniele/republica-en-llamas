import { AI_PARTIES, CAPITAL, scenarioDrawnParties } from '@republica/game-engine';
import type { AiPartyId, ConquestTrade } from '@republica/game-engine';
import type { RoomMember, RoomRecord } from './types.js';

/** Where bots start; as many as a full room, so there is always one no other member lives in. */
const BOT_HOMES = ['06', '14', '82', '50', '90', '58'];
/** What bots do for a living, by the order they are dealt. */
const BOT_TRADES: readonly ConquestTrade[] = ['union', 'teacher', 'business', 'journalist', 'military'];

export const humans = (room: RoomRecord): RoomMember[] => room.members.filter((member) => !member.bot);

export const botCount = (room: RoomRecord): number => room.members.length - humans(room).length;

function freeSeat(room: RoomRecord): string {
  const used = new Set(room.members.map((member) => member.seat));
  for (let index = 1; ; index++) if (!used.has(`s${index}`)) return `s${index}`;
}

export function freeParty(room: RoomRecord): AiPartyId | null {
  const drawn = scenarioDrawnParties(room.scenarioId);
  return (
    AI_PARTIES.find(
      (party) => !drawn.includes(party) && !room.members.some((member) => member.party === party),
    ) ?? null
  );
}

export function newMember(room: RoomRecord, userId: string, name: string): RoomMember {
  return {
    userId,
    seat: freeSeat(room),
    name,
    party: freeParty(room),
    founded: null,
    home: CAPITAL,
    trade: null,
    ready: false,
  };
}

function newBot(room: RoomRecord, index: number): RoomMember {
  const home = BOT_HOMES.find((id) => !room.members.some((member) => member.home === id))!;
  const trade = BOT_TRADES[index % BOT_TRADES.length]!;
  return { ...newMember(room, '', `Bot ${index + 1}`), home, trade, bot: true, ready: true };
}

/**
 * The same people with up to `count` bots in the seats and parties they leave free. Bots are dealt
 * again on every lobby change, so they never keep a person from a seat, a party or a home.
 */
export function withBots(room: RoomRecord, count: number): RoomRecord {
  let next: RoomRecord = { ...room, members: humans(room) };
  for (let index = 0; index < count && next.members.length < room.maxPlayers; index++) {
    const bot = newBot(next, index);
    if (!bot.party) break;
    next = { ...next, members: [...next.members, bot] };
  }
  return next;
}
