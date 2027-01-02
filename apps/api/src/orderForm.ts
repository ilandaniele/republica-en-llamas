import type { RouteContext } from './context.js';
import { readLimitedText } from './http.js';
import { emailHash, normalizeEmail, normalizeOrderNumber } from './impultienda.js';
import { enforceDailyLimit, enforceIpRateLimit } from './rateLimit.js';

const LIMIT_PER_MINUTE = 10;

export interface OrderProof {
  orderNumber: number;
  emailHash: string;
}

/** Reads the email and order number a buyer typed; null when either cannot be right. */
export async function readOrderProof(ctx: RouteContext, bucket: string): Promise<OrderProof | null> {
  await enforceIpRateLimit(ctx.env.DB, ctx.request, bucket, LIMIT_PER_MINUTE);
  const form = new URLSearchParams(await readLimitedText(ctx.request, 1024));
  const email = normalizeEmail(form.get('email'));
  const orderNumber = normalizeOrderNumber(form.get('order_number'));
  if (!email || orderNumber === null) return null;
  const proof = { orderNumber, emailHash: await emailHash(email) };
  await enforceDailyLimit(ctx.env.DB, proof.emailHash, 'store-order');
  return proof;
}
