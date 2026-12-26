import { codePage, formPage, invalidPage, notFoundPage } from '../claimPage.js';
import type { RouteContext } from '../context.js';
import { json, readLimitedText, RequestError } from '../http.js';
import {
  APPROVED_EVENT,
  emailHash,
  orderCode,
  parseStoreEvent,
  REVOKING_EVENTS,
  TEST_ORDER_PREFIX,
  validSignature,
} from '../impultienda.js';
import type { StoreEvent } from '../impultienda.js';
import { readOrderProof } from '../orderForm.js';
import { hashCode, normalizeCode } from '../redeemCode.js';

export const WEBHOOK_MAX_BYTES = 65_536;
const ENTITLEMENT = 'full_access';
const BATCH = 'impultienda';

const INSERT_CODE_SQL = `insert or ignore into redeem_codes (code_hash, entitlement, batch, created_at)
  values (?1, ?2, ?3, ?4)`;

const INSERT_ORDER_SQL = `insert or ignore into store_orders (order_id, order_number, email_hash, code_hash, created_at)
  values (?1, ?2, ?3, ?4, ?5)`;

const REVOKE_ENTITLEMENT_SQL = `delete from user_entitlements
  where entitlement = ?2 and stripe_session_id is null and user_id = (
    select c.redeemed_by from redeem_codes c join store_orders o on o.code_hash = c.code_hash
    where o.order_id = ?1 and c.revoked_at is null
  )`;

const REVOKE_CODE_SQL = `update redeem_codes set revoked_at = coalesce(revoked_at, ?2)
  where code_hash = (select code_hash from store_orders where order_id = ?1)`;

const CLAIM_SQL = `select o.order_id from store_orders o join redeem_codes c on c.code_hash = o.code_hash
  where o.order_number = ?1 and o.email_hash = ?2 and c.revoked_at is null`;

function webhookSecret(ctx: RouteContext): string {
  const secret = ctx.env.IMPULTIENDA_WEBHOOK_SECRET;
  if (!secret) throw new RequestError(503, 'Webhook unavailable');
  return secret;
}

/** The order and its code, once: a repeated notice changes nothing. */
async function orderStatements(ctx: RouteContext, event: StoreEvent, now: string) {
  const code = await orderCode(webhookSecret(ctx), event.orderId);
  const codeHash = await hashCode(normalizeCode(code) ?? '');
  return [
    ctx.env.DB.prepare(INSERT_CODE_SQL).bind(codeHash, ENTITLEMENT, BATCH, now),
    ctx.env.DB.prepare(INSERT_ORDER_SQL).bind(
      event.orderId,
      event.orderNumber,
      await emailHash(event.email),
      codeHash,
      now,
    ),
  ];
}

async function issueCode(ctx: RouteContext, event: StoreEvent): Promise<Response> {
  await ctx.env.DB.batch(await orderStatements(ctx, event, new Date().toISOString()));
  return json({ ok: true, issued: true });
}

/** Writes the order down too: if its approval arrives after the refund, it finds the code already revoked. */
async function revokeCode(ctx: RouteContext, event: StoreEvent): Promise<Response> {
  const now = new Date().toISOString();
  await ctx.env.DB.batch([
    ...(await orderStatements(ctx, event, now)),
    ctx.env.DB.prepare(REVOKE_ENTITLEMENT_SQL).bind(event.orderId, ENTITLEMENT),
    ctx.env.DB.prepare(REVOKE_CODE_SQL).bind(event.orderId, now),
  ]);
  return json({ ok: true, revoked: true });
}

export async function impultiendaWebhook(ctx: RouteContext): Promise<Response> {
  const body = await readLimitedText(ctx.request, WEBHOOK_MAX_BYTES);
  const signed = await validSignature(
    webhookSecret(ctx),
    ctx.request.headers.get('X-Impultienda-Timestamp') ?? '',
    body,
    ctx.request.headers.get('X-Impultienda-Signature') ?? '',
    Math.floor(Date.now() / 1000),
  );
  if (!signed) throw new RequestError(401, 'Invalid signature');

  let event: StoreEvent | null;
  try {
    event = parseStoreEvent(JSON.parse(body));
  } catch {
    event = null;
  }
  if (!event) throw new RequestError(400, 'Invalid body');
  if (event.test || event.orderId.startsWith(TEST_ORDER_PREFIX)) return json({ ok: true, test: true });
  if (!event.includesGame) return json({ ok: true, ignored: true });
  if (event.event === APPROVED_EVENT) return issueCode(ctx, event);
  if (REVOKING_EVENTS.includes(event.event)) return revokeCode(ctx, event);
  return json({ ok: true, ignored: event.event });
}

export async function claimForm(): Promise<Response> {
  return formPage();
}

export async function claimCode(ctx: RouteContext): Promise<Response> {
  const proof = await readOrderProof(ctx, 'store-claim');
  if (!proof) return invalidPage();

  const row = await ctx.env.DB.prepare(CLAIM_SQL)
    .bind(proof.orderNumber, proof.emailHash)
    .first<{ order_id: string }>();
  if (!row) return notFoundPage();
  return codePage(await orderCode(webhookSecret(ctx), row.order_id), ctx.env.WEB_URL);
}
