import { requireAccount } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, json, readJsonBody, RequestError } from '../http.js';
import { enforceUserRateLimit } from '../rateLimit.js';
import { hashCode, normalizeCode } from '../redeemCode.js';

const CLAIM_SQL = `update redeem_codes set redeemed_by = ?1, redeemed_at = ?2
  where code_hash = ?3 and redeemed_by is null and revoked_at is null
  and not exists (
    select 1 from user_entitlements
    where user_id = ?1 and entitlement in (redeem_codes.entitlement, 'full_access')
  )
  returning entitlement`;

const GRANT_SQL = `insert or ignore into user_entitlements (id, user_id, entitlement, platform, purchased_at)
  select ?1, ?2, entitlement, 'web', ?3 from redeem_codes
  where code_hash = ?4 and redeemed_by = ?2 and redeemed_at = ?3`;

const INVALID_CODE = 'Código inválido, ya usado o de un contenido que ya tenés';

export async function redeemCode(ctx: RouteContext): Promise<Response> {
  const user = await requireAccount(ctx, 'Creá una cuenta para canjear códigos');
  await enforceUserRateLimit(ctx.env.DB, user.id, 'redeem');
  const body = await readJsonBody(ctx.request, 1024);
  const normalized = isRecord(body) && typeof body.code === 'string' ? normalizeCode(body.code) : null;
  if (!normalized) throw new RequestError(400, INVALID_CODE);

  const codeHash = await hashCode(normalized);
  const now = new Date().toISOString();
  const [claim] = await ctx.env.DB.batch<{ entitlement: string }>([
    ctx.env.DB.prepare(CLAIM_SQL).bind(user.id, now, codeHash),
    ctx.env.DB.prepare(GRANT_SQL).bind(crypto.randomUUID(), user.id, now, codeHash),
  ]);
  const entitlement = claim?.results[0]?.entitlement;
  if (!entitlement) throw new RequestError(400, INVALID_CODE);
  return json({ entitlement });
}
