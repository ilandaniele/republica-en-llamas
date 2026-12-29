import { MAX_SAVED_GAMES, isRunMode, runModeOf } from '@republica/game-engine';
import type { ClassicSave, ConquestState, SavedGame } from '@republica/game-engine';
import type { SaveRow, SaveStore } from './cloudSave.js';
import { RequestError } from './http.js';

const removeFrom =
  (table: 'conquest_games' | 'run_saves'): SaveStore<never>['remove'] =>
  async (db, userId, revision) => {
    const sql = `delete from ${table} where user_id = ?1 and revision = ?2 returning revision`;
    return (await db.prepare(sql).bind(userId, revision).first()) !== null;
  };

/** What the Worker before conquest_games left, or writes while it is being replaced. */
const ADOPT_GAME_SQL = `insert into conquest_games (user_id, seed, revision, save, updated_at)
  select user_id, json_extract(save, '$.game.seed'), revision, save, updated_at
  from conquest_saves where user_id = ?1 and adopted_revision is not revision
    and json_extract(save, '$.game.seed') is not null
  on conflict (user_id, seed) do update set
    revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
  where excluded.updated_at > conquest_games.updated_at`;
const MARK_GAME_ADOPTED_SQL = `update conquest_saves set adopted_revision = revision
  where user_id = ?1 and adopted_revision is not revision`;

const LIST_GAMES_SQL = `select seed as id, revision, updated_at as updatedAt,
    json_extract(save, '$.game.player.name') as name,
    json_extract(save, '$.game.turn') as turn,
    json_extract(save, '$.game.player.office') as office,
    json_extract(save, '$.game.player.home') as home,
    json_extract(save, '$.game.character') as character,
    json_extract(save, '$.game.scenarioId') as scenarioId,
    json_extract(save, '$.game.isOver') as isOver
  from conquest_games where user_id = ?1 order by updated_at desc limit ${MAX_SAVED_GAMES}`;

// A client from before there were several games asks for none: it gets the one played last.
const READ_GAME_SQL = `select save, revision, updated_at from conquest_games
  where user_id = ?1 and (?2 is null or seed = ?2) and (?3 is null or revision = ?3)
  order by updated_at desc limit 1`;

const WRITE_GAME_SQL = `insert into conquest_games (user_id, seed, revision, save, updated_at)
  select ?1, ?2, ?3, ?4, ?5
  where exists (select 1 from conquest_games where user_id = ?1 and seed = ?2)
    or ((?6 is null or exists (select 1 from conquest_games where user_id = ?1 and revision = ?6))
      and (select count(*) from conquest_games where user_id = ?1) < ${MAX_SAVED_GAMES})
  on conflict (user_id, seed) do update set
    revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
  where conquest_games.revision = ?6
  returning revision`;

const HAS_NO_ROOM_SQL = `select count(*) >= ${MAX_SAVED_GAMES} and total(seed = ?2) = 0 as hasNoRoom
  from conquest_games where user_id = ?1`;

async function hasNoRoom(db: D1Database, userId: string, seed: number): Promise<boolean> {
  const row = await db.prepare(HAS_NO_ROOM_SQL).bind(userId, seed).first<{ hasNoRoom: number }>();
  return row?.hasNoRoom === 1;
}

const adoptGame = (db: D1Database, userId: string) => [
  db.prepare(ADOPT_GAME_SQL).bind(userId),
  db.prepare(MARK_GAME_ADOPTED_SQL).bind(userId),
];

interface SavedGameRow extends Omit<SavedGame, 'isOver'> {
  isOver: number;
  revision: string;
  updatedAt: string;
}

/** The games of an account, the one played last first. */
export async function listSavedGames(db: D1Database, userId: string) {
  const results = await db.batch<SavedGameRow>([
    ...adoptGame(db, userId),
    db.prepare(LIST_GAMES_SQL).bind(userId),
  ]);
  return (results[2]?.results ?? []).map((row) => ({ ...row, isOver: row.isOver === 1 }));
}

function requestedSeed(id: string | null): number | null {
  if (id === null) return null;
  if (!/^\d{1,16}$/.test(id)) throw new RequestError(400, 'Malformed game');
  return Number(id);
}

/** Several games per account, each with its own revision. */
export const conquestSaveStore: SaveStore<{ game: ConquestState }> = {
  async read(db, userId, params) {
    const seed = requestedSeed(params.get('id'));
    const results = await db.batch<SaveRow>([
      ...adoptGame(db, userId),
      db.prepare(READ_GAME_SQL).bind(userId, seed, params.get('revision')),
    ]);
    return results[2]?.results[0] ?? null;
  },

  async write(db, userId, { save, saveJson, revision, updatedAt, baseRevision }) {
    const written = await db
      .prepare(WRITE_GAME_SQL)
      .bind(userId, save.game.seed, revision, saveJson, updatedAt, baseRevision)
      .first();
    if (written === null && baseRevision === null && (await hasNoRoom(db, userId, save.game.seed)))
      throw new RequestError(422, 'Too many saved games');
    return written !== null;
  },

  remove: removeFrom('conquest_games'),
};

/** What the Worker before run_saves left, or writes while it is being replaced, goes to the slot of its mode. */
const ADOPT_SQL = `insert into run_saves (user_id, mode, revision, save, updated_at)
  select user_id, iif(json_extract(save, '$.config.careerStart') is null, 'classic', 'career'),
    revision, save, updated_at
  from classic_saves where user_id = ?1 and adopted_revision is not revision
  on conflict (user_id, mode) do update set
    revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
  where excluded.updated_at > run_saves.updated_at`;
const MARK_ADOPTED_SQL = `update classic_saves set adopted_revision = revision
  where user_id = ?1 and adopted_revision is not revision`;

// A client from before the modes had their own slot asks for none: it gets the run played last.
const READ_RUN_SQL = `select save, revision, updated_at from run_saves
  where user_id = ?1 and (?2 is null or mode = ?2)
  order by updated_at desc limit 1`;

// That client also writes a run of one mode over the revision of the other one.
const WRITE_RUN_SQL = `insert into run_saves (user_id, mode, revision, save, updated_at)
  select ?1, ?2, ?3, ?4, ?5
  where ?6 is null or exists (select 1 from run_saves where user_id = ?1 and revision = ?6)
  on conflict (user_id, mode) do update set
    revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
  where run_saves.revision = ?6
  returning revision`;

/** One save per account and mode. */
export const runSaveStore: SaveStore<ClassicSave> = {
  async read(db, userId, params) {
    const mode = params.get('mode');
    if (mode !== null && !isRunMode(mode)) throw new RequestError(400, 'Unknown mode');
    const results = await db.batch<SaveRow>([
      db.prepare(ADOPT_SQL).bind(userId),
      db.prepare(MARK_ADOPTED_SQL).bind(userId),
      db.prepare(READ_RUN_SQL).bind(userId, mode),
    ]);
    return results[2]?.results[0] ?? null;
  },

  async write(db, userId, { save, saveJson, revision, updatedAt, baseRevision }) {
    const written = await db
      .prepare(WRITE_RUN_SQL)
      .bind(userId, runModeOf(save.config), revision, saveJson, updatedAt, baseRevision)
      .first();
    return written !== null;
  },

  remove: removeFrom('run_saves'),
};
