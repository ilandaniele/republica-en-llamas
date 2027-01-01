import { requireAccount } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, json, readJsonBody, RequestError } from '../http.js';
import { requireOwnerProof } from '../ownerProof.js';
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

const FIND_SQL = `select r.user_id as userId from recovery_codes r
  join "user" u on u.id = r.user_id
  join account a on a.userId = u.id and a.providerId = 'credential'
  where u.email = ?1 and r.code_hash = ?2`;

/** Only while the code is still there: of two requests with the same one, the second changes nothing. */
const UNSPENT = 'exists (select 1 from recovery_codes where user_id = ?1 and code_hash = ?2)';
const NEW_PASSWORD_SQL = `update account set password = ?3, updatedAt = ?4
  where userId = ?1 and providerId = 'credential' and ${UNSPENT}`;
const SIGN_OUT_SQL = `delete from session where userId = ?1 and ${UNSPENT}`;
const SPEND_SQL = 'delete from recovery_codes where user_id = ?1 and code_hash = ?2';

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
  await requireOwnerProof(ctx, user.id);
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

  const { DB } = ctx.env;
  const codeHash = await RECOVERY_CODE.hash(input.code);
  const owner = await DB.prepare(FIND_SQL).bind(input.email, codeHash).first<{ userId: string }>();
  if (!owner) throw new RequestError(400, INVALID);

  const { userId } = owner;
  const password = await hashPassword(input.password);
  const [, , spent] = await DB.batch([
    DB.prepare(NEW_PASSWORD_SQL).bind(userId, codeHash, password, new Date().toISOString()),
    DB.prepare(SIGN_OUT_SQL).bind(userId, codeHash),
    DB.prepare(SPEND_SQL).bind(userId, codeHash),
  ]);
  if (!spent!.meta.changes) throw new RequestError(400, INVALID);
  return json({ ok: true });
}
