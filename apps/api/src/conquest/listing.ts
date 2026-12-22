import type { ConquestPublicRoom, ScenarioId } from '@republica/game-engine';
import { publicName } from '../username.js';
import { ROOM_LIMITS } from './limits.js';
import { humans } from './seating.js';
import type { RoomRecord } from './types.js';

const LISTED_ROOMS = 30;

export interface RoomListing extends Omit<ConquestPublicRoom, 'openedAgo'> {
  openedAt: number;
  expiresAt: number;
}

/** What strangers see of a room, or null unless it is public and its host is there waiting for players. */
export function roomListing(room: RoomRecord | null, online: ReadonlySet<string>): RoomListing | null {
  if (!room?.isPublic || room.status !== 'lobby') return null;
  const people = humans(room);
  const host = people.find(({ seat }) => seat === room.host);
  if (!host || !online.has(host.userId) || people.length >= room.maxPlayers) return null;
  return {
    code: room.code,
    host: publicName(host.name),
    scenarioId: room.scenarioId ?? null,
    warMode: !!room.warMode,
    players: people.length,
    maxPlayers: room.maxPlayers,
    openedAt: room.openedAt ?? room.updatedAt,
    expiresAt: room.updatedAt + ROOM_LIMITS.lobbyTtlMs,
  };
}

export async function publishListing(db: D1Database, listing: RoomListing): Promise<void> {
  const { code, host, scenarioId, warMode, players, maxPlayers, openedAt, expiresAt } = listing;
  await db
    .prepare(
      `insert into conquest_public_rooms
         (code, host_name, scenario_id, war_mode, players, max_players, opened_at, expires_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
       on conflict(code) do update set
         host_name = excluded.host_name, scenario_id = excluded.scenario_id, war_mode = excluded.war_mode,
         players = excluded.players, expires_at = excluded.expires_at`,
    )
    .bind(code, host, scenarioId, Number(warMode), players, maxPlayers, openedAt, expiresAt)
    .run();
}

export async function withdrawListing(db: D1Database, code: string): Promise<void> {
  await db.prepare('delete from conquest_public_rooms where code = ?1').bind(code).run();
}

interface ListedRow {
  code: string;
  host_name: string | null;
  scenario_id: ScenarioId | null;
  war_mode: number;
  players: number;
  max_players: number;
  opened_at: number;
}

/** Public rooms waiting for players, the ones with the latest activity first. */
export async function listPublicRooms(db: D1Database, now: number): Promise<ConquestPublicRoom[]> {
  const { results } = await db
    .prepare(
      `select code, host_name, scenario_id, war_mode, players, max_players, opened_at
       from conquest_public_rooms where expires_at > ?1 order by expires_at desc limit ?2`,
    )
    .bind(now, LISTED_ROOMS)
    .all<ListedRow>();
  return results.map((row) => ({
    code: row.code,
    host: row.host_name,
    scenarioId: row.scenario_id,
    warMode: row.war_mode === 1,
    players: row.players,
    maxPlayers: row.max_players,
    openedAgo: Math.max(0, Math.round((now - row.opened_at) / 1000)),
  }));
}
