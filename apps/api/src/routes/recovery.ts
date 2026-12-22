import { requireAccount } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, json, readJsonBody, RequestError } from '../http.js';
import { hashPassword } from '../password.js';
import { enforceUserRateLimit } from '../rateLimit.js';
import { RECOVERY_CODE } from '../redeemCode.js';

export const MIN_PASSWORD = 12;
export const MAX_PASSWORD = 128;
const INVALID = 'Mail o código de recuperación incorrectos';

const STATUS_SQL = `select r.created_at as createdAt,
    exists (select 1 from account a where a.userId = ?1 and a.providerId = 'credential') as hasPassword
  from (select 1) left join recovery_codes r on r.user_id = ?1`;

const UPSERT_SQL = `insert into recovery_codes (user_id, code_hash) values (?1, ?2)
  on conflict(user_id) do update set code_hash = excluded.code_hash,
    created_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`;

/** Spends the code: only one request can ever delete the row, so a code works exactly once. */
const CONSUME_SQL = `delete from recovery_codes where code_hash = ?2 and user_id = (
    select u.id from "user" u join account a on a.userId = u.id and a.providerId = 'credential'
    where u.email = ?1
  ) returning user_id as userId`;

interface Status {
  createdAt: string | null;
  hasPassword: number;
}

async function recoveryStatus(db: D1Database, userId: string): Promise<Status> {
  return (await db.prepare(STATUS_SQL).bind(userId).first<Status>()) ?? { createdAt: null, hasPassword: 0 };
}

export async function getRecoveryCode(ctx: RouteContext): Promise<Response> {
  const user = await requireAccount(ctx);
  const { createdAt, hasPassword } = await recoveryStatus(ctx.env.DB, user.id);
  return json({ createdAt, hasPassword: hasPassword === 1 });
}

export async function createRecoveryCode(ctx: RouteContext): Promise<Response> {
  const user = await requireAccount(ctx);
  await enforceUserRateLimit(ctx.env.DB, user.id, 'recovery-code');
  const { hasPassword } = await recoveryStatus(ctx.env.DB, user.id);
  if (hasPassword !== 1) throw new RequestError(400, 'Tu cuenta entra con Google: no necesita código');
  const code = RECOVERY_CODE.generate();
  await ctx.env.DB.prepare(UPSERT_SQL)
    .bind(user.id, await RECOVERY_CODE.hash(RECOVERY_CODE.normalize(code)!))
    .run();
  return json({ code });
}

function readRecovery(body: unknown) {
  if (!isRecord(body)) return null;
  const { email, code, password } = body;
  if (typeof email !== 'string' || typeof code !== 'string' || typeof password !== 'string') return null;
  const normalized = RECOVERY_CODE.normalize(code);
  if (!normalized) return null;
  return { email: email.trim().toLowerCase(), code: normalized, password };
}

export async function recoverPassword(ctx: RouteContext): Promise<Response> {
  const input = readRecovery(await readJsonBody(ctx.request, 1024));
  if (!input) throw new RequestError(400, INVALID);
  if (input.password.length < MIN_PASSWORD || input.password.length > MAX_PASSWORD)
    throw new RequestError(400, `Usá entre ${MIN_PASSWORD} y ${MAX_PASSWORD} caracteres`);

  const spent = await ctx.env.DB.prepare(CONSUME_SQL)
    .bind(input.email, await RECOVERY_CODE.hash(input.code))
    .first<{ userId: string }>();
  if (!spent) throw new RequestError(400, INVALID);

  const now = new Date().toISOString();
  await ctx.env.DB.batch([
    ctx.env.DB.prepare(
      `update account set password = ?1, updatedAt = ?2 where userId = ?3 and providerId = 'credential'`,
    ).bind(await hashPassword(input.password), now, spent.userId),
    ctx.env.DB.prepare('delete from session where userId = ?1').bind(spent.userId),
  ]);
  return json({ ok: true });
}
