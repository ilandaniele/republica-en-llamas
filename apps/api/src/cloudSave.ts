import { requireAccount } from './context.js';
import type { RouteContext } from './context.js';
import { isRecord, isUuid, json, readJsonBody, RequestError } from './http.js';
import { enforceUserRateLimit } from './rateLimit.js';
import type { LimitedAction } from './rateLimit.js';

/** Room for the envelope around the largest save. */
const ENVELOPE_BYTES = 1024;
const CONFLICT = 'Save conflict';

export interface SaveRow {
  save: string;
  revision: string;
  updated_at: string;
}

export interface SaveWrite<T> {
  save: T;
  saveJson: string;
  revision: string;
  updatedAt: string;
  /** The revision the client last saw, or null when it saw none. */
  baseRevision: string | null;
}

export interface SaveStore<T> {
  read: (db: D1Database, userId: string, params: URLSearchParams) => Promise<SaveRow | null>;
  /** Writes only over the base revision, or over nothing without one. Answers whether it did. */
  write: (db: D1Database, userId: string, write: SaveWrite<T>) => Promise<boolean>;
  /** Deletes only that revision. Answers whether it did. */
  remove: (db: D1Database, userId: string, revision: string) => Promise<boolean>;
}

interface CloudSaveOptions<T> {
  store: SaveStore<T>;
  action: LimitedAction;
  maxBytes: number;
  /** Room in the request for what `parse` may drop to make the save fit. */
  discardableBytes?: number;
  parse: (value: unknown) => T | null;
}

/** Handlers for the saves an account keeps in a store. */
export function cloudSaveRoutes<T extends object>({
  store,
  action,
  maxBytes,
  discardableBytes = 0,
  parse,
}: CloudSaveOptions<T>) {
  const bodyBytes = maxBytes + discardableBytes + ENVELOPE_BYTES;

  async function requireSaveOwner(ctx: RouteContext): Promise<string> {
    const user = await requireAccount(ctx, 'Sign in to save games');
    await enforceUserRateLimit(ctx.env.DB, user.id, action);
    return user.id;
  }

  async function get(ctx: RouteContext): Promise<Response> {
    const userId = await requireSaveOwner(ctx);
    const row = await store.read(ctx.env.DB, userId, ctx.url.searchParams);
    if (!row) return json({ cloud: null });
    const { save, revision, updated_at: updatedAt } = row;
    return json({ cloud: { save: JSON.parse(save) as unknown, revision, updatedAt } });
  }

  async function put(ctx: RouteContext): Promise<Response> {
    const userId = await requireSaveOwner(ctx);
    const body = await readJsonBody(ctx.request, bodyBytes);
    const save = isRecord(body) ? parse(body.save) : null;
    const baseRevision = isRecord(body) ? body.baseRevision : undefined;
    if (!save || (baseRevision !== null && !isUuid(baseRevision)))
      throw new RequestError(400, 'Malformed save');
    const saveJson = JSON.stringify(save);
    if (saveJson.length > maxBytes) throw new RequestError(413, 'Save too large');

    const revision = crypto.randomUUID();
    const updatedAt = new Date().toISOString();
    if (!(await store.write(ctx.env.DB, userId, { save, saveJson, revision, updatedAt, baseRevision })))
      throw new RequestError(409, CONFLICT);
    return json({ revision });
  }

  async function remove(ctx: RouteContext): Promise<Response> {
    const userId = await requireSaveOwner(ctx);
    const revision = ctx.url.searchParams.get('revision');
    if (!isUuid(revision)) throw new RequestError(400, 'Malformed revision');
    if (!(await store.remove(ctx.env.DB, userId, revision))) throw new RequestError(409, CONFLICT);
    return json({ ok: true });
  }

  return { get, put, remove, bodyBytes, requireSaveOwner };
}
