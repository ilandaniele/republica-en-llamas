import type { RouteContext } from '../context.js';
import { json } from '../http.js';
import { readOrderProof } from '../orderForm.js';
import { DAY_MS } from '../time.js';
import {
  alreadyRefundedPage,
  WITHDRAWAL_DAYS,
  withdrawalExpiredPage,
  withdrawalFormPage,
  withdrawalInvalidPage,
  withdrawalNotFoundPage,
  withdrawalRequestedPage,
} from '../withdrawalPage.js';

const ORDER_SQL = `select o.order_id, o.created_at, c.revoked_at, w.request_number
  from store_orders o
  join redeem_codes c on c.code_hash = o.code_hash
  left join store_withdrawals w on w.order_id = o.order_id
  where o.order_number = ?1 and o.email_hash = ?2`;

/** Asking twice keeps the first request and its number. */
const REQUEST_SQL = `insert into store_withdrawals (order_id, request_number, requested_at) values (?1, ?2, ?3)
  on conflict (order_id) do update set order_id = excluded.order_id
  returning request_number`;

const PENDING_SQL = `select exists (
    select 1 from store_withdrawals w
    join store_orders o on o.order_id = w.order_id
    join redeem_codes c on c.code_hash = o.code_hash
    where c.revoked_at is null
  ) as pending`;

interface OrderRow {
  order_id: string;
  created_at: string;
  revoked_at: string | null;
  request_number: string | null;
}

function newRequestNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `ARR-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

/** The day of the purchase does not count and the last day counts whole, so nobody loses hours. */
const isExpired = (purchasedAt: string, now: number) =>
  now >= Date.parse(purchasedAt) + (WITHDRAWAL_DAYS + 1) * DAY_MS;

export async function withdrawalForm(): Promise<Response> {
  return withdrawalFormPage();
}

export async function requestWithdrawal(ctx: RouteContext): Promise<Response> {
  const proof = await readOrderProof(ctx, 'store-withdraw');
  if (!proof) return withdrawalInvalidPage();

  const order = await ctx.env.DB.prepare(ORDER_SQL)
    .bind(proof.orderNumber, proof.emailHash)
    .first<OrderRow>();
  if (!order) return withdrawalNotFoundPage();
  if (order.revoked_at) return alreadyRefundedPage();
  if (order.request_number) return withdrawalRequestedPage(order.request_number);
  const now = Date.now();
  if (isExpired(order.created_at, now)) return withdrawalExpiredPage();

  const request = await ctx.env.DB.prepare(REQUEST_SQL)
    .bind(order.order_id, newRequestNumber(), new Date(now).toISOString())
    .first<{ request_number: string }>();
  return withdrawalRequestedPage(request!.request_number);
}

/** Tells the daily reminder whether a refund is due, and nothing about who asked. */
export async function withdrawalsPending(ctx: RouteContext): Promise<Response> {
  const row = await ctx.env.DB.prepare(PENDING_SQL).first<{ pending: number }>();
  return json({ pending: Boolean(row?.pending) });
}
