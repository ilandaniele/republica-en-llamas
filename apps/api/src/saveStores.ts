import { isRunMode, runModeOf } from '@republica/game-engine';
import type { ClassicSave } from '@republica/game-engine';
import type { SaveRow, SaveStore } from './cloudSave.js';
import { RequestError } from './http.js';

const removeFrom =
  (table: 'conquest_saves' | 'run_saves'): SaveStore<never>['remove'] =>
  async (db, userId, revision) => {
    const sql = `delete from ${table} where user_id = ?1 and revision = ?2 returning revision`;
    return (await db.prepare(sql).bind(userId, revision).first()) !== null;
  };

/** One save per account. */
export const conquestSaveStore: SaveStore<object> = {
  read: (db, userId) =>
    db
      .prepare('select save, revision, updated_at from conquest_saves where user_id = ?1')
      .bind(userId)
      .first<SaveRow>(),

  async write(db, userId, { saveJson, revision, updatedAt, baseRevision }) {
    const written = await db
      .prepare(
        `insert into conquest_saves (user_id, revision, save, updated_at)
         select ?1, ?2, ?3, ?4
         where ?5 is null or exists (select 1 from conquest_saves where user_id = ?1 and revision = ?5)
         on conflict (user_id) do update set
           revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
         where conquest_saves.revision = ?5
         returning revision`,
      )
      .bind(userId, revision, saveJson, updatedAt, baseRevision)
      .first();
    return written !== null;
  },

  remove: removeFrom('conquest_saves'),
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
