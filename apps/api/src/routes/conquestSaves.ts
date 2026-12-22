import { MAX_EMBLEM_SRC_LENGTH, parseConquestSave, parseEmblem } from '@republica/game-engine';
import { requireAccount } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, isUuid, json, readJsonBody, RequestError } from '../http.js';
import { enforceUserRateLimit } from '../rateLimit.js';

export const CONQUEST_SAVE_MAX_BYTES = 65_536;
/** Room for the largest save, the party emblem and the envelope around them. */
export const CONQUEST_SAVE_BODY_BYTES = CONQUEST_SAVE_MAX_BYTES + MAX_EMBLEM_SRC_LENGTH + 1024;

interface SaveRow {
  save: string;
  revision: string;
  updated_at: string;
}

const READ_SQL = 'select save, revision, updated_at from conquest_saves where user_id = ?1';

/** Writes only over the revision the client last saw, or over nothing when it saw none. */
const WRITE_SQL = `insert into conquest_saves (user_id, revision, save, updated_at)
  select ?1, ?2, ?3, ?4
  where ?5 is null or exists (select 1 from conquest_saves where user_id = ?1 and revision = ?5)
  on conflict (user_id) do update set
    revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
  where conquest_saves.revision = ?5
  returning revision`;

const DELETE_SQL = 'delete from conquest_saves where user_id = ?1 and revision = ?2 returning revision';

const CONFLICT = 'Save conflict';

async function requireSaveOwner(ctx: RouteContext): Promise<string> {
  const user = await requireAccount(ctx, 'Sign in to save games');
  await enforceUserRateLimit(ctx.env.DB, user.id, 'conquest-save');
  return user.id;
}

/** The save as stored. The emblem is decoration: a bad one, or one that does not fit, never costs the save. */
function storedSave(value: unknown): string | null {
  const save = parseConquestSave(value);
  if (!save || !isRecord(value)) return null;
  const { emblem } = value;
  const picked = parseEmblem(emblem);
  if (picked || emblem === null) {
    const decorated = JSON.stringify({ ...save, emblem: picked });
    if (decorated.length <= CONQUEST_SAVE_MAX_BYTES) return decorated;
  }
  return JSON.stringify(save);
}

export async function getConquestSave(ctx: RouteContext): Promise<Response> {
  const userId = await requireSaveOwner(ctx);
  const row = await ctx.env.DB.prepare(READ_SQL).bind(userId).first<SaveRow>();
  if (!row) return json({ cloud: null });
  const { save, revision, updated_at: updatedAt } = row;
  return json({ cloud: { save: JSON.parse(save) as unknown, revision, updatedAt } });
}

export async function putConquestSave(ctx: RouteContext): Promise<Response> {
  const userId = await requireSaveOwner(ctx);
  const body = await readJsonBody(ctx.request, CONQUEST_SAVE_BODY_BYTES);
  const saveJson = isRecord(body) ? storedSave(body.save) : null;
  if (!saveJson || !isRecord(body) || (body.baseRevision !== null && !isUuid(body.baseRevision)))
    throw new RequestError(400, 'Malformed save');
  if (saveJson.length > CONQUEST_SAVE_MAX_BYTES) throw new RequestError(413, 'Save too large');

  const written = await ctx.env.DB.prepare(WRITE_SQL)
    .bind(userId, crypto.randomUUID(), saveJson, new Date().toISOString(), body.baseRevision)
    .first<{ revision: string }>();
  if (!written) throw new RequestError(409, CONFLICT);
  return json({ revision: written.revision });
}

export async function deleteConquestSave(ctx: RouteContext): Promise<Response> {
  const userId = await requireSaveOwner(ctx);
  const revision = ctx.url.searchParams.get('revision');
  if (!isUuid(revision)) throw new RequestError(400, 'Malformed revision');
  const deleted = await ctx.env.DB.prepare(DELETE_SQL).bind(userId, revision).first();
  if (!deleted) throw new RequestError(409, CONFLICT);
  return json({ ok: true });
}
