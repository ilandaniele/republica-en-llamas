import { isRecord, sha256Hex } from './http.js';
import { codeFromBytes } from './redeemCode.js';

export const APPROVED_EVENT = 'order.approved';
export const REVOKING_EVENTS = ['order.refunded', 'order.chargeback'];
export const TEST_ORDER_PREFIX = 'TEST-';
export const GAME_PRODUCT_ID = '5739a385-e482-4580-9738-529b8f21dde9';

const MAX_SIGNATURE_AGE_SECONDS = 300;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const encoder = new TextEncoder();

export interface StoreEvent {
  event: string;
  test: boolean;
  orderId: string;
  orderNumber: number;
  email: string;
  includesGame: boolean;
}

function hmacKey(secret: string, usage: 'sign' | 'verify'): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    usage,
  ]);
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return null;
  return Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16));
}

export async function validSignature(
  secret: string,
  timestamp: string,
  body: string,
  signature: string,
  nowSeconds: number,
): Promise<boolean> {
  if (!/^\d+$/.test(timestamp) || Math.abs(nowSeconds - Number(timestamp)) > MAX_SIGNATURE_AGE_SECONDS)
    return false;
  const signatureBytes = hexToBytes(signature);
  if (!signatureBytes) return false;
  const key = await hmacKey(secret, 'verify');
  return crypto.subtle.verify('HMAC', key, signatureBytes, encoder.encode(`${timestamp}.${body}`));
}

export async function orderCode(secret: string, orderId: string): Promise<string> {
  const mac = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret, 'sign'),
    encoder.encode(`order:${orderId}`),
  );
  return codeFromBytes(new Uint8Array(mac));
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email) ? email : null;
}

export function normalizeOrderNumber(value: unknown): number | null {
  const raw = typeof value === 'number' ? String(value) : typeof value === 'string' ? value.trim() : '';
  const digits = raw.replace(/^#/, '');
  return /^\d{1,12}$/.test(digits) ? Number(digits) : null;
}

export function emailHash(email: string): Promise<string> {
  return sha256Hex(email);
}

export function parseStoreEvent(value: unknown): StoreEvent | null {
  if (!isRecord(value) || typeof value.event !== 'string' || !isRecord(value.data)) return null;
  const { order_id: orderId, order_number, customer, items } = value.data;
  const email = isRecord(customer) ? normalizeEmail(customer.email) : null;
  const orderNumber = normalizeOrderNumber(order_number);
  if (typeof orderId !== 'string' || !orderId || orderId.length > 128 || !email || orderNumber === null)
    return null;
  const includesGame =
    Array.isArray(items) && items.some((item) => isRecord(item) && item.product_id === GAME_PRODUCT_ID);
  return { event: value.event, test: value.test === true, orderId, orderNumber, email, includesGame };
}
