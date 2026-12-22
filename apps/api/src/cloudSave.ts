import { requireAccount } from './context.js';
import type { RouteContext } from './context.js';
import { isRecord, isUuid, json, readJsonBody, RequestError } from './http.js';
import { enforceUserRateLimit } from './rateLimit.js';
import type { LimitedAction } from './rateLimit.js';

/** Room for the envelope around the largest save. */
const ENVELOPE_BYTES = 1024;
const CONFLICT = 'Save conflict';

interface CloudSaveOptions {
  table: 'conquest_saves' | 'classic_saves';
  action: LimitedAction;
  maxBytes: number;
  /** Room in the request for what `parse` may drop to make the save fit. */
  discardableBytes?: number;
  parse: (value: unknown) => object | null;
}

interface SaveRow {
  save: string;
  revision: string;
  updated_at: string;
}

/** Handlers for the one save each account has in a table. */
export function cloudSaveRoutes({ table, action, maxBytes, discardableBytes = 0, parse }: CloudSaveOptions) {
  const readSql = `select save, revision, updated_at from ${table} where user_id = ?1`;

  // Writes only over the revision the client last saw, or over nothing when it saw none.
  const writeSql = `insert into ${table} (user_id, revision, save, updated_at)
    select ?1, ?2, ?3, ?4
    where ?5 is null or exists (select 1 from ${table} where user_id = ?1 and revision = ?5)
    on conflict (user_id) do update set
      revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at
    where ${table}.revision = ?5
    returning revision`;

  const deleteSql = `delete from ${table} where user_id = ?1 and revision = ?2 returning revision`;

  const bodyBytes = maxBytes + discardableBytes + ENVELOPE_BYTES;

  async function requireSaveOwner(ctx: RouteContext): Promise<string> {
    const user = await requireAccount(ctx, 'Sign in to save games');
    await enforceUserRateLimit(ctx.env.DB, user.id, action);
    return user.id;
  }

  async function get(ctx: RouteContext): Promise<Response> {
    const userId = await requireSaveOwner(ctx);
    const row = await ctx.env.DB.prepare(readSql).bind(userId).first<SaveRow>();
    if (!row) return json({ cloud: null });
    const { save, revision, updated_at: updatedAt } = row;
    return json({ cloud: { save: JSON.parse(save) as unknown, revision, updatedAt } });
  }

  async function put(ctx: RouteContext): Promise<Response> {
    const userId = await requireSaveOwner(ctx);
    const body = await readJsonBody(ctx.request, bodyBytes);
    const save = isRecord(body) ? parse(body.save) : null;
    if (!save || !isRecord(body) || (body.baseRevision !== null && !isUuid(body.baseRevision)))
      throw new RequestError(400, 'Malformed save');
    const saveJson = JSON.stringify(save);
    if (saveJson.length > maxBytes) throw new RequestError(413, 'Save too large');

    const written = await ctx.env.DB.prepare(writeSql)
      .bind(userId, crypto.randomUUID(), saveJson, new Date().toISOString(), body.baseRevision)
      .first<{ revision: string }>();
    if (!written) throw new RequestError(409, CONFLICT);
    return json({ revision: written.revision });
  }

  async function remove(ctx: RouteContext): Promise<Response> {
    const userId = await requireSaveOwner(ctx);
    const revision = ctx.url.searchParams.get('revision');
    if (!isUuid(revision)) throw new RequestError(400, 'Malformed revision');
    const deleted = await ctx.env.DB.prepare(deleteSql).bind(userId, revision).first();
    if (!deleted) throw new RequestError(409, CONFLICT);
    return json({ ok: true });
  }

  return { get, put, remove, bodyBytes };
}
