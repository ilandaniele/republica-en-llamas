# Guía: vender República en Llamas con Impultienda

Estado al 10/12/2026: el canje de códigos ya está en producción. Hay 500 códigos de **Acceso Total** (`full_access`, lote `full-access-1`) cargados y sin usar. El archivo con los códigos está solo en tu máquina: `codes/full-access-1.csv`.

---

## Paso 1. Backup del CSV (5 minutos, hacelo primero)

1. Abrí la carpeta `C:\Users\Ilan\Desktop\Proyectos\republica-en-llamas\codes\`.
2. Copiá `full-access-1.csv` a un lugar privado y seguro: tu Google Drive personal en una carpeta no compartida, o un gestor de contraseñas que acepte adjuntos.
3. No lo mandes por WhatsApp ni por mail, y no lo subas a GitHub. Cada línea es un Acceso Total gratis.

Si el archivo se pierde, esos 500 códigos no se recuperan: la base guarda solo el hash. Habría que generar un lote nuevo.

## Paso 2. Crear el producto en Impultienda (15 minutos)

No tengo acceso a tu panel. Los nombres exactos de los menús pueden variar; buscá lo equivalente.

1. Entrá al panel de Impultienda, a **Productos**, y creá un **Nuevo producto**.
2. Tipo: **digital / descargable / código o licencia**. Tiene que ser una opción que entregue **un código distinto por venta**, no un mismo archivo para todos.
3. Completá:
   - **Nombre:** `República en Llamas — Acceso Total`.
   - **Precio:** el que definas. Como referencia, en la app el Acceso Total vale USD 5,99; para Argentina el doc de producto sugiere el equivalente a USD 2-3 en pesos.
   - **Descripción:** usá el texto del Prompt C de abajo.
   - **Imagen:** `apps/web/public/illustrations/scenario_cepo_2011.webp`, o una captura del juego.
4. **No subas el CSV.** El juego genera el código solo: cuando Impultienda confirma el pago, avisa al juego por webhook y el juego crea un código único para esa orden.
5. **Webhook** (Configuración > Webhooks > Agregar endpoint):
   - URL: `https://republica-en-llamas.ilandaniele.workers.dev/api/webhooks/impultienda`
   - Eventos: **Pago confirmado**, **Reembolso**, **Contracargo**.
   - Copiá el *secreto de firma* y cargalo en el Worker (no lo pegues en ningún chat):
     `cd apps/api` y después `npx wrangler secret put IMPULTIENDA_WEBHOOK_SECRET`.
   - No cambies ese secreto después: si lo rotás, las órdenes viejas ya no pueden pedir su código.
6. **Mensaje post-compra / contenido del producto:**

   > ¡Gracias por tu compra! Pedí tu código en https://republica-en-llamas.ilandaniele.workers.dev/api/store/claim con el email de la compra y el número de orden.
   > Después entrá al juego, iniciá sesión, andá a **Perfil** > **Canjear código**, pegalo y tocá **Canjear**.

7. Si hay reembolso o contracargo, el juego revoca el código y el acceso automáticamente.

Los 500 códigos del CSV quedan como reserva para entregas a mano (sorteos, soporte).

## Paso 3. Probar el circuito completo (10 minutos)

1. Abrí el juego e iniciá sesión con una cuenta de prueba, no la tuya principal.
2. Andá a **Perfil**, luego a **Canjear código**, y pegá **un** código del CSV, por ejemplo el último.
3. Tiene que aparecer "¡Listo! Ya tenés el contenido desbloqueado" y los packs se desbloquean.
4. Probá ese mismo código de nuevo: tiene que decir "Código inválido, ya usado…".
5. Anotá en tu CSV que ese código ya está gastado.
6. Ideal: hacé una compra real chica (o con cupón al 100%) y pedí el código en la página de reclamo.

## Paso 4. Generar las 22 imágenes que faltan (Codex o ChatGPT)

Faltan estas cartas de crisis:

`event_cri_legis_002`, `event_cri_legis_003`, `event_cri_impeach_001`, `event_cri_impeach_002`, `event_cri_impeach_003`, `event_cri_debt_004` a `event_cri_debt_011`, `event_cri_hyper_004` a `event_cri_hyper_011`, `event_guerra_003`.

Los prompts de cada imagen están en `art/GPT-PROMPTS-PENDIENTES.md`, del #9 al #30. Usá el Prompt A en Codex y después el Prompt B para revisar. Pasame el zip igual que el lote 01.

## Paso 5. Avisarme

Pasame tres cosas: el link del producto, el zip de imágenes, y si Impultienda tiene webhooks. Con eso:

- agrego el botón Comprar;
- importo y publico las imágenes;
- si querés, automatizo la entrega de códigos.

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
