const HTML_HEADERS: Record<string, string> = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy':
    "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

const STYLE = `body{font-family:system-ui,sans-serif;background:#1a0f0d;color:#f4ead8;margin:0;padding:24px}
main{max-width:420px;margin:0 auto;background:#2a1714;border:1px solid #5c2a22;border-radius:16px;padding:24px}
h1{font-size:1.4rem;margin-top:0}label{display:block;margin:12px 0 4px;font-weight:600}
input{width:100%;box-sizing:border-box;padding:10px;font-size:1rem;border:1px solid #5c2a22;border-radius:8px;background:#1a0f0d;color:inherit}
button{margin-top:16px;width:100%;padding:12px;font-size:1rem;border:0;border-radius:8px;background:#b3261e;color:#fff;cursor:pointer}
.code{font-family:ui-monospace,monospace;font-size:1.3rem;letter-spacing:2px;background:#1a0f0d;padding:12px;border-radius:8px;text-align:center;user-select:all}
.note{color:#d9b8a8;font-size:.9rem}a{color:#ff8a65}`;

const FORM = `<form method="POST" action="/api/store/claim">
<label for="email">Email de la compra</label><input id="email" name="email" type="email" required autocomplete="email">
<label for="order_number">Número de orden</label><input id="order_number" name="order_number" required inputmode="numeric" placeholder="#1042">
<button type="submit">Ver mi código</button></form>`;

function page(body: string, status: number): Response {
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tu código de República en Llamas</title><style>${STYLE}</style></head><body><main><h1>Tu código de República en Llamas</h1>${body}</main></body></html>`;
  return new Response(html, { status, headers: HTML_HEADERS });
}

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
