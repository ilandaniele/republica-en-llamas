import { orderForm, storePage } from './storePage.js';

/** Calendar days after the purchase in which the buyer can ask for the money back. */
export const WITHDRAWAL_DAYS = 10;

const FORM = orderForm('/api/store/withdraw', 'Pedir la devolución');
const page = (body: string, status: number) => storePage('Botón de arrepentimiento', body, status);

export function withdrawalFormPage(): Response {
  return page(
    `<p>Podés arrepentirte de la compra de República en Llamas hasta ${WITHDRAWAL_DAYS} días corridos después de hacerla, sin dar explicaciones y sin costo.</p>
<p>Poné el email con el que compraste y el número de orden que figura en el mail de compra.</p>${FORM}`,
    200,
  );
}

export function withdrawalRequestedPage(requestNumber: string): Response {
  return page(
    `<h2>Recibimos tu pedido</h2><p>Tu número de trámite es:</p><p class="code">${requestNumber}</p>
<p>Guardalo. Te devolvemos lo que pagaste por el mismo medio de pago. Cuando se reembolse, el código se anula y el Acceso Total deja de estar disponible.</p>`,
    200,
  );
}

export function alreadyRefundedPage(): Response {
  return page('<p class="note">Esa compra ya fue reembolsada.</p>', 200);
}

export function withdrawalExpiredPage(): Response {
  return page(
    `<p class="note">Pasaron más de ${WITHDRAWAL_DAYS} días corridos desde esa compra, así que ya no se puede pedir la devolución.</p>`,
    409,
  );
}

export function withdrawalNotFoundPage(): Response {
  return page(
    `<p class="note">No encontramos una compra con ese email y número de orden. Si acabás de pagar, esperá un minuto y probá de nuevo.</p>${FORM}`,
    404,
  );
}

export function withdrawalInvalidPage(): Response {
  return page(`<p class="note">Revisá el email y el número de orden.</p>${FORM}`, 400);
}
