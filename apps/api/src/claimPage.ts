import { orderForm, storePage } from './storePage.js';

const FORM = orderForm('/api/store/claim', 'Ver mi código');
const page = (body: string, status: number) => storePage('Tu código de República en Llamas', body, status);

export function formPage(): Response {
  return page(
    `<p>Poné el email con el que compraste y el número de orden que figura en el mail de compra.</p>${FORM}`,
    200,
  );
}

export function codePage(code: string, gameUrl: string): Response {
  return page(
    `<h2>Acceso Total</h2><p class="code">${code}</p>
<p>Abrí <a href="${gameUrl}">el juego</a>, entrá a Perfil y tocá «Canjear código». Necesitás una cuenta registrada; el código se usa una sola vez.</p>`,
    200,
  );
}

export function notFoundPage(): Response {
  return page(
    `<p class="note">No encontramos un código para ese email y número de orden. Si el pago se acaba de confirmar, esperá un minuto y probá de nuevo.</p>${FORM}`,
    404,
  );
}

export function invalidPage(): Response {
  return page(`<p class="note">Revisá el email y el número de orden.</p>${FORM}`, 400);
}
