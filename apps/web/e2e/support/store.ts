import { createHmac, randomInt, randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { GAME_PRODUCT_ID } from '../../../api/src/impultienda.js';

export interface TestOrder {
  id: string;
  number: number;
  email: string;
}

export function newOrder(email: string): TestOrder {
  return { id: randomUUID(), number: randomInt(1_000, 999_999), email };
}

/** Sends the event the store sends after a payment, signed the same way. */
export async function sendStoreEvent(
  request: APIRequestContext,
  event: 'order.approved' | 'order.refunded',
  order: TestOrder,
) {
  const body = JSON.stringify({
    event,
    data: {
      order_id: order.id,
      order_number: order.number,
      customer: { email: order.email },
      items: [{ product_id: GAME_PRODUCT_ID }],
    },
  });
  const timestamp = String(Math.floor(Date.now() / 1_000));
  const signature = createHmac('sha256', process.env['E2E_STORE_SECRET'] ?? '')
    .update(`${timestamp}.${body}`)
    .digest('hex');
  const response = await request.post('/api/webhooks/impultienda', {
    data: body,
    headers: {
      'Content-Type': 'application/json',
      'X-Impultienda-Timestamp': timestamp,
      'X-Impultienda-Signature': signature,
    },
  });
  expect(response.status()).toBe(200);
}
