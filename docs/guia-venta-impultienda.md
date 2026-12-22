# Guía: vender República en Llamas con Impultienda

Estado al 22/12/2026. Tienda: https://republica-en-llamas.impultienda.ar

## Ya está hecho

- **Producto:** `República en Llamas — Acceso Total`, USD 5,99 sin precio tachado. La tienda es multidivisa: el comprador argentino ve AR$ 9.690 y cada comprador ve su moneda local. La liquidación es en USD.
- **Cobros:** MercadoPago conectado (Argentina, ARS) e Impul Pay activo (tarjeta en más de 80 monedas, no cobra en Argentina). Stripe no aplica: pide cuenta de Estados Unidos.
- **Entrega:** el producto entrega como "link externo" la página de canje: https://republica-en-llamas.ilandaniele.workers.dev/api/store/claim. El mail de compra de Impultienda trae el número de orden; con ese número y el email, la página muestra el código.
- **Landing:** HTML propio (Contenido > HTML propio), sin urgencia ni prueba social falsas. Se borraron los bonos y upsells que generó la IA.
- **Checkout:** sin la barra "X personas están comprando"; garantía en 10 días (botón de arrepentimiento).
- **Webhook:** endpoint de la tienda República en Llamas a `https://republica-en-llamas.ilandaniele.workers.dev/api/webhooks/impultienda`, eventos Pago confirmado, Reembolso y Contracargo. Secreto `IMPULTIENDA_WEBHOOK_SECRET` cargado; el evento de prueba responde 200 `{"ok":true,"test":true}`. No rotes el secreto: las órdenes viejas dejarían de poder pedir su código.
- **Prueba punta a punta (18/12/2026):** evento firmado de venta simulada desde Impultienda (Probar > "Enviar como venta real", producto real, email ficticio, orden `#999999`): el webhook respondió `{"ok":true,"issued":true}`, la página de canje mostró el código y una cuenta ficticia nueva lo canjeó (`full_access`); el segundo canje fue rechazado. Los cupones de Impultienda llegan como máximo al 90%, así que una compra gratis no es posible.
- **Canje probado en producción:** una cuenta de prueba ficticia canjeó la **última fila** de `full-access-1.csv` (ya gastada) y obtuvo `full_access`; el segundo canje fue rechazado.

## Te falta a vos

1. **Plan.** La prueba del Plan Max se cobra sola al terminar (43 días desde el 10/12/2026). Cancelala antes si no la querés.
2. **Devoluciones.** La landing promete 10 días de arrepentimiento y tiene un botón que lleva a https://republica-en-llamas.ilandaniele.workers.dev/api/store/withdraw. Cuando alguien lo usa, GitHub te avisa con un issue (revisa una vez por día). Para ver los pedidos: `npm run store:withdrawals --workspace=apps/api`. Reembolsá desde Impultienda; el código y el acceso se revocan solos.

Los 499 códigos restantes del CSV quedan como reserva para entregas a mano (sorteos, soporte). El CSV está en `C:\Users\Ilan\Documents\republica-en-llamas-codes-backup\`; no lo subas a ningún lado.

---

# Prompts para Codex

Abrí Codex en la carpeta del proyecto (`C:\Users\Ilan\Desktop\Proyectos\republica-en-llamas`) y pegá cada prompt tal cual.

## Prompt A: generar las 22 imágenes

```text
Read art/GPT-PROMPTS-PENDIENTES.md. It has numbered sections "## N. `<id>`", each followed by a ```text block with an image prompt.

Generate one image for each of these ids, using its prompt text exactly as written:
event_cri_legis_002, event_cri_legis_003, event_cri_impeach_001, event_cri_impeach_002, event_cri_impeach_003, event_cri_debt_004, event_cri_debt_005, event_cri_debt_006, event_cri_debt_007, event_cri_debt_008, event_cri_debt_009, event_cri_debt_010, event_cri_debt_011, event_cri_hyper_004, event_cri_hyper_005, event_cri_hyper_006, event_cri_hyper_007, event_cri_hyper_008, event_cri_hyper_009, event_cri_hyper_010, event_cri_hyper_011, event_guerra_003

Rules:
- Landscape 1536x1024 PNG. Keep the main subject in the center third, because the importer center-crops to 16:9.
- No text, letters, numbers, logos or watermarks in the image. If one appears, regenerate that image.
- Save each file as art/raw/<id>.png, using the exact id.
- Do not modify, create or delete any other file in the repo. Do not run git commands. Do not run scripts/pixel-art.py.
- When done, create pixel_art_argentina_lote_02.zip in my Downloads folder containing the folder art/raw/ with only these 22 PNGs.
- Finish with a table: id, saved (yes/no), and one line describing what the image shows.
```

## Prompt B: revisar las imágenes antes de mandármelas

```text
Review the 22 PNGs listed in art/GPT-PROMPTS-PENDIENTES.md sections 9 to 30, which are saved in art/raw/.
For each image, check:
1. The file exists and is a real PNG, landscape, around 1536x1024.
2. It contains no visible text, letters, numbers or logos.
3. It matches its prompt: the right scene, a 16-bit pixel-art look, and the main subject in the center.
4. It is not a near-duplicate of another image in the batch.
Do not edit any file. Report a table: id, pass/fail, and the reason if it fails. For each failure, suggest a one-line fix to add to its prompt so I can regenerate it.
```

## Prompt C: texto de venta para Impultienda

```text
Write the Spanish (Argentina, voseo) product description for an online store listing. The product: "República en Llamas — Acceso Total", a one-time activation code for a satirical Argentine political-survival card game that runs in the browser (web app, no install).
Read docs/que-es-republica-en-llamas.md and docs/instructivo-republica-en-llamas.md if present to get accurate features: modes, historical scenarios, presidents, crisis cards.
Output:
1. A hook title of 60 characters or less.
2. A short description of 2 lines.
3. A long description with 5-7 bullets of what Acceso Total unlocks, using only features that exist in those docs. Do not invent any.
4. A "Cómo canjear" block: create an account, go to Perfil, then Canjear código; the code is single use.
5. A 3-question FAQ: Does it work on mobile? Can I use it without an account? Is it a subscription? Answer from the docs, and say "no lo sé" if the docs do not say.
Do not modify any file.
```
