# Revisión de seguridad — 8 de noviembre de 2026

## 2026-11-09 — Cloudflare migration update (current)

The backend moved from Supabase (Postgres, RLS, Edge functions) and Fly.io (nginx) to a Cloudflare Worker (`apps/api`) with D1 and Better Auth, serving the static web build from the same origin. **Everything below this section was written against the Supabase/Fly architecture and is historical.** Findings tied to Supabase (RLS policies, `getUser(token)`, migrations 001-011, the PGlite SQL tests, Edge-function JWT gateway config, nginx limits) and the publication order ("apply migration 010 before the Edge functions", Supabase Auth allowlists, counter cleanup RPCs) are **superseded by the migration** and no longer describe the deployed system. Application-level findings (SEC-001 to SEC-009, SEC-013 to SEC-015) must be re-verified against the Worker code before being called closed; the rate-limit, request-size and ticket-cap controls were re-implemented in `apps/api/src`.

### SEC-016 — Public default auth secret in the deployed Worker (high, fixed in code; secret set remotely)

- **Finding:** with `BETTER_AUTH_SECRET` unset, the deployed Worker fell back to Better Auth's built-in default secret. That value is public, so an attacker could forge session cookies for any user.
- **Fix:** `createAuth` (`apps/api/src/auth.ts`) throws when the secret is missing or shorter than 32 characters, and the API answers 503 (fail closed) instead of serving auth with a weak secret. A random 48-byte secret was generated and set with `wrangler secret put`.
- **Tests:** `apps/api/src/__tests__/api.test.ts` (15 tests) cover the fail-closed path. Run with `npm run test:security`.
- **Limit:** local tests prove the code refuses a missing or short secret. They do not prove the remote secret is set or strong; confirm with `wrangler secret list` (names only) and the live smoke checks (`/api/auth/get-session` answers null, not 503).

### SEC-017 — Missing hashed asset returned SPA HTML with 200 (low, fixed)

- **Finding:** a request for a missing `/assets/*.js` fell through to the SPA fallback and returned `index.html` with status 200, which breaks stale-client recovery and caches HTML under a script URL.
- **Fix:** `/assets/*` is now `run_worker_first`; a missing hashed asset returns 404 instead of HTML. `/api/*` also runs the Worker first.
- **Evidence:** covered by API tests; live smoke on https://republica-en-llamas.ilandaniele.workers.dev was run for `/`, `/api/leaderboard`, `/api/profile` (401), `/api/auth/get-session` (null) and `/api/nope` (404). That is a point-in-time smoke test, not a full pentest.

### 2026-11-11 hardening (local verification only)

Full phase log: `docs/security/hardening-2026-11-11.md`.

- **SEC-018 (medium, fixed):** `/api/*` responses lacked HSTS, CSP, X-Frame-Options and Referrer-Policy. `withSecurityHeaders` in `apps/api/src/http.ts` adds them; CSP is enforced in `_headers`.
- **SEC-019 (medium, fixed):** PATCH `/api/profile` had no rate limit and accepted any Unicode username. Now 5/min per user and `^[\p{L}\p{N}_.-]{3,24}$` after NFC.
- **SEC-020 (low, fixed):** public GETs had no rate limit; now limited per IP (`CF-Connecting-IP`).
- **SEC-021 (low, fixed):** run tickets never expired; submit now rejects tickets older than 24h.
- **SEC-022 (medium, fixed):** `/api/auth/*` bodies had no size cap. `withLimitedBody` (`apps/api/src/http.ts`) counts bytes on the stream, so chunked requests without `content-length` are also capped (test included).
- **SEC-023 (low, fixed 2026-11-24):** usernames are NFKC-normalized, mixed Latin/non-Latin names are rejected, and `profiles.username_key` (lowercase) has a unique index (migration `0002_username_key.sql`).
- **SEC-024 (low, mitigated in UI):** Claude Security F2, sign-up revealed whether an email exists. The web app now shows a neutral message (`translateAuthError`, test in `apps/web/src/lib/__tests__/auth.test.ts`). Residual risk: the Better Auth API still returns a distinct error for an existing email; full fix needs email verification.
- **SEC-025 (accepted, dev only):** `npm audit` reports critical `tar<=7.5.20` via `expo@51 > @expo/cli > tar@6.2.1`. Only the mobile dev CLI uses it to extract templates; it never ships in web or the Worker. An override to tar 7 breaks `@expo/cli` (default import of `tar`). Fix: upgrade Expo when mobile work resumes.
- Accepted: leaderboard returns opaque `user_id`; requests without `Origin` are allowed for non-browser clients unless they carry a cookie (F8, 2026-11-24). IPv6 rate-limit keys use the full address, not the /64 prefix.

### 2026-11-24 — Historical findings re-verified against the Worker (code review, local tests)

| ID | Verdict | Evidence |
|---|---|---|
| SEC-001 | closed | `routes/runs.ts` `assertRunAccess` checks D1 entitlements before replay; `api.test.ts` "requires purchased access for premium modes" |
| SEC-002 | closed | exact `METHOD path` routing (`index.ts`), Origin check, streamed body cap and 415 on encodings (`http.ts`), per-IP and per-user limits (`rateLimit.ts`). No app-level wall-clock timeout; Workers CPU cap plus 10 s Stripe/email timeouts |
| SEC-003 | closed | `Object.hasOwn(PRICE_BY_ENTITLEMENT, …)`; new test rejects `__proto__`, `constructor`, `toString` (`payments.test.ts`) |
| SEC-004 | closed | events live in `game_runs.final_state`, one INSERT; unique `ticket_id` and `(user_id, seed, decisions_hash)` |
| SEC-005 | closed | `username.ts` (3–24, NFKC, no mixed scripts), DB length checks; no Worker route writes `avatar_url` |
| SEC-006 | closed | Better Auth HttpOnly cookies (bearer storage N/A); cache cleared on identity change (`AuthProvider.test.tsx`) |
| SEC-007 | closed | `lib/checkout.ts` exact Stripe host/path; `checkout.test.ts` |
| SEC-008 | closed | generic 500/503 in `http.ts`; purchase toast waits for server entitlements (`purchaseStatus.test.tsx`) |
| SEC-009 | fixed 2026-11-24 | `.gitignore` now ignores `.dev.vars*` (per-environment wrangler secrets such as `.dev.vars.production`), keeps `.dev.vars.example` |
| SEC-013 | closed | neutral `jugador_<hex>` username on sign-up; leaderboard never reads email |
| SEC-014 | closed | `tickets.ts` claim resets `created_at`, takes only last-day tickets up to the remaining cap |
| SEC-015 | closed | atomic daily cap INSERT…SELECT (3, or 30 with `full_access`); 429 at cap |

Limit: this is a code and local-test review. It does not prove remote D1 has migrations 0001–0002 applied or that `ALLOWED_ORIGINS` is set in production.

### 2026-12-21 — Conquest online: paid scenario starts and private presidency (code review, local tests)

- Scenario starts in online rooms need `HISTORICAL_SCENARIOS[id].entitlementRequired` (`canPlayScenario`). The Worker (`routes/conquestRooms.ts` `withEntitlements`) reads the session user's rows from D1 (`userEntitlements`, `user_entitlements` filtered by `user_id`, covered by the `unique (user_id, entitlement)` index; no new migration) when the host picks a scenario (403 `scenario_locked`) and on every `start`, where it attaches them to the command; the Durable Object re-checks them against the room's scenario before creating the match. `parseRoomCommand('start')` drops any body fields, so clients cannot send entitlements; `start` and `lobby` are not accepted over the socket. Unknown ids are 400. Tests: `conquestRooms.test.ts` ("checks the host entitlement from D1…", "refuses a scenario start once the host lost the entitlement").
- The president seat's classic `GameState` (seed, run id derived from it) is server-only: `redactMatchFor` sends the owner a seedless copy and every other seat `presidency: null` plus `nations` (approval, inflation, start turn). The owner's current card is computed server-side (`presidentialCard` in the view). Residual: an owner who logs the classic cards they draw over many turns could try to brute-force the 31-bit classic seed offline; it only helps predict their own cards.
- New command `presidential` (HTTP `POST /:code/presidential` and socket), parsed from known fields only (`parsePresidentialDecision`), rate-limited like other room commands, 422 `presidential:no_presidency` for any seat that does not hold the presidency.

### 2026-12-22 — Conquest cloud save and ranking (code review, local tests)

- New tables `conquest_saves`, `conquest_tickets`, `conquest_runs` (migration `0009_conquest_cloud.sql`). Every row hangs from `"user"` with `on delete cascade`; expired tickets are removed by the daily cleanup. All reads and writes of private rows filter by the session user id; guests get 403.
- **Save (`routes/conquestSaves.ts`):** one row per account, 64 KB cap (route, code and table check), 40 requests/min per user, payload rebuilt by the engine's `parseConquestSave`. Writes and deletes name the revision the client last saw; a stale one gets 409, so one device cannot silently overwrite another. The save is never trusted for scoring.
- **Ranking (`routes/conquestRuns.ts`):** the seed comes from a server ticket (30 days, 20 per day per user), the client sends only setup and moves, and the Worker replays them with the engine. A move the rules refuse, an unfinished game or a paid scenario without the entitlement is rejected. `ticket_id` and `(user_id, seed, moves_hash)` are unique, so a game counts once. The public board returns username, score and game facts, never moves or seed.
- Residual: the seed is known to the player, who can search offline for a strong line of play, as in the classic mode. A replay takes 2 ms (p50) to 9 ms warm and about 23 ms cold in local node; Workers Free allows a nominal 10 ms per request, so watch `exceededCpu` on `/api/conquest/submit`.
- Tests: `conquestCloud.test.ts`, `conquestCloud.integration.ts` (real D1), `conquestReplay.test.ts`.

### 2026-12-22 — Classic cloud save (code review, local tests)

- New table `classic_saves` (migration `0010_classic_cloud.sql`), one row per account, 32 KB cap, `on delete cascade`. `apps/api/src/cloudSave.ts` serves both saves with the same rules: session user id in every query, guests 403, 40 requests/min per user, payload rebuilt by the engine, 409 on a stale revision. The save is never read for scoring.
- Signing out removes the classic run from the browser, and a run synced by another account is dropped when a different one signs in. Residual: the solo Conquest game still stays in the browser after signing out.

### Current status and open items

- CSP enforced since 2026-11-11 (`apps/web/public/_headers`); confirmed on the deployed origin 2026-11-24 (`curl -I`). Session cookies are managed by Better Auth.
- `tar` advisory under the Expo toolchain (SEC-010) is unchanged. Mobile type-check was not run.
- Not verified remotely: Google OAuth and Stripe dashboard configuration (redirect `<url>/api/auth/callback/google`, webhook `<url>/api/stripe-webhook`), the `EMAIL` binding for password reset, and rate-limit behavior behind the real edge. Local tests do not prove any of these.
- Owner tasks: set the remaining Worker secrets, add GitHub secrets `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID`, decommission the Fly app and the Supabase project.

---

# Histórico — Revisión de seguridad del 8 de noviembre de 2026 (Supabase/Fly)

Se descomprimió el ZIP solicitado, se leyeron sus 14 guías y `Seguridad.docx`, y se ejecutaron revisiones por fases con tres subagentes. Se corrigieron controles de autorización, solicitudes, sesiones, checkout, recuperación, RLS y persistencia. **924 pruebas locales aprobaron**, junto con lint, build, tipos de motor/UI/web y comprobación Deno de cinco funciones. **STRIX no se ejecutó.**

No se aplicaron migraciones, despliegues, compras ni escrituras remotas. Las correcciones de servidor requieren publicación coordinada. Quedan riesgos y configuración pendientes; este informe no certifica producción.

## Alcance y guías ejecutadas

Los archivos originales quedaron en `C:\Users\Ilan\Desktop\Desarrollo\Security\Security Agents with prompts to pass\`. La extracción verificó rutas y no sobrescribió archivos distintos. Son instrucciones de revisión, no 14 ejecutables ni resultados prefabricados.

| Grupo de revisión | Guías aplicadas | Evidencia |
| --- | --- | --- |
| Backend, datos y autorización | security-auditor, security-engineer, database-administrator, penetration-tester | [Informe backend](docs/security/backend-audit.md) |
| Frontend, arquitectura e infraestructura | code-reviewer, architect-reviewer, accessibility-tester, sre-engineer | [Informe frontend](docs/security/frontend-audit.md) |
| Pruebas, rendimiento y diagnóstico | configure-load-tests, load-testing-reference, debugger, error-detective, performance-engineer, qa-expert | [Informe de pruebas](docs/security/testing-audit.md) |

Hubo una segunda lectura adversarial independiente de backend y frontend. Se reprodujo una lectura de cuerpo sin plazo máximo y se corrigió con deadline y prueba de cancelación. Se revisaron los cambios finales; no se inventaron rutas, métricas ni una certificación WCAG/SOC2. Los ejemplos de seguros/agentes IA de las guías se adaptaron al juego.

Se aplicaron las referencias React/JavaScript de `security-best-practices` y [VibeSec](https://github.com/BehiSecc/VibeSec-Skill/blob/main/SKILL.md). La copia de VibeSec leída está fuera del repo, en la carpeta `review-resources` junto al ZIP. No se ejecutó código de ese repositorio: su contenido es una guía aplicada a la auditoría.

## Fases y correcciones

### Fase 1 — Entrada y autorización de API

1. **SEC-001, alta, corregida en código:** `submit-run` no verificaba las compras de Express/históricos al aceptar esos modos. Ahora contrasta todos los accesos requeridos con datos del servidor antes del replay. Ver `supabase/functions/submit-run/index.ts:72` y B-01 del informe backend. No se demostró una compra gratuita; el fallo afectaba aceptación de partidas de modos pagos.
2. **SEC-002, media, corregida en código:** solicitudes sin límites suficientes de método, tamaño, duración y frecuencia. Los cuatro endpoints de usuario admiten POST/OPTIONS, CORS exacto, cuerpos limitados por bytes reales y plazo de 15 segundos. Se rechazan encodings no soportados. Se agregaron límites duraderos por usuario; el control IP exige una cabecera saneada por el gateway. Ver `supabase/functions/_shared/http.ts:51`, `requestPolicy.ts:27`, `rateLimit.ts:24`. No se presenta como un DoS remoto demostrado.
3. **SEC-003, baja, corregida en código:** la selección de precio usaba propiedades heredadas de un objeto. `Object.hasOwn` rechaza `__proto__`/`constructor`; precios y usuario pertenecen al servidor. Stripe sigue exigiendo firma para el webhook, y checkout rechaza invitados. Ver B-05 y tests de handlers.

Autenticación se valida con Supabase `getUser(token)`, no con el body ni con decodificación local confiada. `supabase/config.toml` declara JWT en los cuatro endpoints de usuario; solo el webhook lo omite y exige la firma Stripe.

### Fase 2 — Datos y RLS

4. **SEC-004, media, corregida en código:** partida y eventos se guardaban por separado. `save_validated_run` los guarda en una transacción, comprueba dueño/semilla, bloquea el ticket y devuelve el registro almacenado al reintentar. El puntaje se calcula mediante replay en servidor. Ver B-04.
5. **SEC-005, baja, corregida en código:** las escrituras directas de perfiles podían eludir límites del formulario. La migración añade límites de longitud de username/avatar y adapta `username_available`; restricciones NOT VALID evitan bloquear la migración por datos anteriores, pero protegen escrituras nuevas. Ver B-06.

Se comprobaron políticas RLS entre dos identidades, rechazo de escrituras de puntajes/entitlements desde cliente y ejecución de RPC solo por service-role. La nueva tabla de contadores tiene RLS y permisos revocados al cliente. Se agregó limpieza administrativa de buckets antiguos, con índice y lotes acotados; programarla sigue siendo una tarea operativa.

PGlite ejecuta SQL real con fixtures de roles y `auth.uid`; no reproduce Supabase Auth, gateway, Storage ni su infraestructura. Se probaron migraciones 001 y 003–010. La 002, relativa a Storage público de imágenes, se revisó como código y no se ejecutó en esos fixtures.

### Fase 3 — Frontend y sesiones

6. **SEC-006, media, corregida:** Recordarme ahora decide entre almacenamiento persistente y de pestaña, sin fallback persistente silencioso. Se corrigió la carrera de bootstrap que podía restaurar la UI de un usuario después de salir y se limpia caché privada al cambiar identidad. Ver FE-01/02.
7. **SEC-007, media condicional, corregida como defensa:** checkout valida HTTPS, dominio Stripe exacto, ausencia de credenciales/puertos extra y ruta esperada. No se confirmó que un atacante pudiera controlar la respuesta del servidor; se cerró el destino sin validar. Ver `apps/web/src/lib/checkout.ts:4` y FE-03.
8. **SEC-008, baja, corregida:** errores desconocidos se presentan de forma genérica; el parámetro URL de regreso del pago no demuestra compra. El éxito requiere entitlement confirmado por servidor. Ver FE-04/07.

Se completó `/reset-password` con evento de recuperación del SDK, sesión, confirmación de contraseña y revocación global posterior. Un flag URL no habilita el formulario. Caducidad y uso único del enlace se deben comprobar en Supabase publicado. Ver FE-05.

nginx limita métodos y cuerpos del servidor estático, oculta versión y completa cabeceras en sus locations. No se instaló Helmet porque no hay Express. Estos límites no se trasladan automáticamente al dominio de Supabase.

### Fase 4 — Secretos, dependencias y pruebas

9. **SEC-009, baja, corregida como prevención:** `.gitignore:7` ahora cubre variantes `.env.*` y `.dockerignore:7` impide incluirlas en el contexto de build. Los ejemplos siguen versionados; las claves públicas de Supabase no se confunden con service-role, passwords ni secretos de Stripe.

Gitleaks 8.30.1, obtenido del release oficial y verificado con su checksum publicado, revisó el árbol actual y el historial de **163 commits**. Salida final 0 en ambos. Se descartaron únicamente identificadores de traducción, IDs públicos `price_*` y el JWT deliberadamente inválido de modo offline, con allowlists estrechas en `.gitleaks.toml`. Un control positivo sintético confirmó que la configuración aún detecta un secreto de prueba. Esto no garantiza ausencia de secretos en binarios o sistemas externos; no se publicaron valores de credenciales.

Se actualizaron transitivas compatibles de shell-quote, ws, lodash, picomatch, yaml y fflate, sin forzar majors. Se añadió PGlite 0.5.15 solo como dependencia de desarrollo para repetir pruebas SQL en CI. Los tests de seguridad generan primero un bundle nuevo del motor, evitando depender de un archivo ignorado previo.

## Riesgos abiertos y límites

10. **SEC-010, crítica según el scanner de dependencias, abierta:** la última auditoría global JSON reportó 71 avisos: 4 bajos, 34 moderados, 32 altos y uno crítico en `tar`. Llega por herramientas como `@expo/cli`/`cacache`; no se confirmó un flujo desde peticiones del juego al extractor vulnerable. npm propone un cambio mayor de Expo para su resolución. No se forzó esa migración ni se declara saneado el repo completo. El reporte acotado con `--workspace=apps/web --omit=dev` quedó en cinco avisos, sin críticos; también incluye dependencias del grafo compartido, no necesariamente del bundle.
11. **SEC-011, media como endurecimiento pendiente:** CSP sigue report-only y por tanto no bloquea XSS. Debe probarse en staging antes de enforcement. Los tokens bearer del SDK siguen accesibles al JavaScript del mismo origen; no se simuló HttpOnly en una SPA.
12. **SEC-012, operativa, abierta:** aplicar migración 010 antes de funciones, configurar orígenes/IP confiable, límites de Auth, limpieza de contadores y recuperación publicada. Los nuevos limitadores fallan cerrado con 503 si sus RPC aún no existen. No desplegar solo frontend/funciones suponiendo que la DB ya cambió.

CSRF se evaluó según el esquema real: bearer explícito, no una cookie de sesión propia enviada automáticamente. CORS no reemplaza autorización. No se añadió un double-submit-cookie sin un backend que use esa cookie. Si se migra a sesiones HttpOnly, hay que diseñar sus controles CSRF junto con esa migración.

No se modificaron DNS, certificados, puertos de VPS o SSH: el despliegue visible es Fly.io con nginx y HTTPS forzado en su proxy. No se reimplementó hashing de contraseñas: lo gestiona Supabase Auth. Su política de contraseñas, TTL, recuperación, revocación y rate limits requieren verificación en el entorno real. No se encontraron endpoints de aplicación que devuelvan passwords o secretos; las consultas revisadas usan columnas explícitas y límites.

No se ejecutó navegador ni contenedor nginx —el daemon Docker no estaba disponible—, pentest externo, carga sobre DB publicada ni soak extendido de dos horas. Los tres errores previos de tipos de móvil siguen fuera de las modificaciones. No se hicieron commits ni despliegues.

## Verificación final

| Comprobación | Resultado |
| --- | --- |
| Motor / web | 252 + 626 = 878 pruebas aprobadas |
| Seguridad backend / SQL / harness | 30 + 7 + 9 = 46 aprobadas; cero omitidas en esta máquina |
| Total unitarias e integración | **924 aprobadas** |
| Lint / build global / tipos motor, UI y web | Aprobados |
| Deno check, cinco funciones | Aprobado |
| Contenido | 1.543 tarjetas y 324 ilustraciones verificadas |
| Gitleaks actual / historial | Aprobados tras clasificación de falsos positivos públicos |
| Carga local final | Seis perfiles aprobados, **1.354 solicitudes**, checks 100%, sin fallos HTTP |

Smoke/load/peak/stress/spike/soak usan targets existentes y resúmenes JSON/HTML reales. La última ejecución por perfil tuvo 25/102/261/485/303/178 solicitudes y p95 entre 1,195 y 1,699 ms. Son mediciones de Node estático en loopback; no de nginx, Supabase, jugadores simultáneos ni del juego renderizado. Los perfiles cortos validan el harness, no horas de resistencia ni el punto de ruptura de producción. Resultados locales en `scripts/security/results/`; instrucciones en [README de pruebas](scripts/security/README.md).

```sh
npm test
npm run test:security
npm run lint
npm run build
npm run verify:content
npm run test:load
```

En CI sin k6, sus tres guard-tests se omiten explícitamente; los demás tests de seguridad y SQL siguen corriendo. La carga real requiere k6 instalado.

## Claude Security y comandos solicitados

`/security-review` nativo se ejecutó dos veces mediante Claude CLI con lectura solamente; la última revisión no confirmó vulnerabilidades medias/altas con su umbral de confianza. No ejecutó tests y usó un solo pase, por lo que no se equipara a un panel independiente ni a una auditoría completa. El resumen automático generaliza algunos controles: **el webhook usa firma Stripe y lectura de cuerpo propio, no bearer de usuario**. Evidencias: [revisión intermedia](docs/security/claude-review-interim.md), [revisión final](docs/security/claude-review-final.md).

El usuario aceptó explícitamente el coste y el escaneo completo con esfuerzo medio. El plugin oficial `claude-security` se ejecutó mediante Claude CLI con Workflow, renderer y redactor. El primer intento se detuvo por los alias rotos de Python de Windows; un launcher temporal, solo para el proceso, permitió usar el Python real existente sin modificar PATH global ni instalar otro intérprete.

Resultado oficial: [CLAUDE-SECURITY-RESULTS.md](CLAUDE-SECURITY-20261108-065217/CLAUDE-SECURITY-RESULTS.md), junto con JSONL, SARIF y sello de revisión `2664bccc7212-dirty`. El renderer registra **`verification.status: verified`**, 32 de 32 investigadores retornados, 18 votos, una ronda de panel y cuatro hallazgos bajos confirmados. El redactor terminó sin advertencias de credenciales sin limpiar. No se editaron fuentes de aplicación ni el índice Git durante el escaneo; no se generaron ni aplicaron parches.

Hallazgos nuevos, corregidos en código por `supabase/migrations/011_ticket_caps_and_private_usernames.sql` y las funciones `start-run`/`claim-run-ticket` (cubiertos por `npm run test:security`; pendiente aplicar en remoto):

- **SEC-013 / F1, baja:** el fallback de username para OAuth deriva de la parte local del email y puede hacerla pública mediante el ranking (`009_anonymous_guests.sql:18`).
- **SEC-014 / F2–F3, baja:** tickets antiguos de invitados pueden reclamarse sin consumir correctamente el cupo diario del destinatario porque conservan `created_at`. F2 y F3 son dos ubicaciones de la misma causa, no dos problemas independientes.
- **SEC-015 / F4, baja:** el cupo gratuito de tres partidas depende de localStorage; el servidor solo aplica un límite general de 30 tickets. El cliente puede eludir ese control de producto.

Corrección: usernames neutros `jugador_<hex>` con backfill de los derivados del email; el ticket reclamado reinicia `created_at` y cuenta contra el cupo del destino; tickets de invitado de más de un día no se reclaman; el servidor aplica 3 tickets diarios sin `full_access` y 30 con él. El contador de localStorage queda solo como indicación de UI.

Cobertura oficial: 325 archivos seguidos por Git, 10 componentes y un barrido adicional. `completeness_check_outcome: checked` significa que los directorios principales fueron contabilizados, no que cada línea se leyó. Dentro de componentes: 111 archivos leídos, 167 bajo exclusiones declaradas. Se apartaron `art` (inputs gráficos, perfiles Chromium/modelos), `.claude` (configuración local) y `docs` (documentación). Tests, contenido gráfico/eventos/i18n y salidas generadas se examinaron parcialmente o solo por búsquedas. No se aplicó la lente de memoria insegura a nueve grupos por su lenguaje. Los archivos nuevos sin seguimiento se leyeron en parte, pero no entran en el conteo ni en la garantía de cobertura del ledger. No se leyeron `.env` ni almacenes de credenciales.

Fue análisis estático: el plugin no ejecutó tests, exploits ni llamadas a backends. Sus cuatro hallazgos bajos no eliminan SEC-010 (`tar`) ni los demás riesgos de la auditoría previa. La aceptación y el resultado completan el paso antes pendiente; [preflight anterior](docs/security/claude-security-preflight.md) se conserva como antecedente.

STRIX se excluyó por instrucción expresa del usuario, incluidos pentests o instalaciones mediante ese proyecto.

## Próxima fase de publicación

1. Revisar el diff y la migración local. Aplicar primero 010 a un entorno de prueba, con respaldo y estado de migraciones comprobados.
2. Configurar `WEB_URL`, orígenes exactos y una cabecera IP que el gateway realmente sobrescriba; revisar límites de Auth. No usar `X-Forwarded-For` arbitrario como identidad.
3. Desplegar funciones con bundle del motor de la misma versión; verificar gateway JWT y firma de webhook en staging.
4. Agregar URL exacta `/reset-password` a la allowlist de Supabase. Probar email, vencimiento, reutilización del enlace y sesiones posteriores al cambio.
5. Programar limpieza administrativa de contadores y revisar constraints legacy antes de validarlas sobre todos los datos.
6. Probar navegador, cabeceras/CSP, dos cuentas reales de prueba, compras en modo test, 429 y persistencia/replay. Resolver dependencia `tar` junto con una actualización probada de la plataforma que la necesita.

Estas acciones remotas no se realizaron en esta revisión.

## Fuentes

- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [validación getUser](https://supabase.com/docs/reference/javascript/auth-getuser) y [límites de Auth](https://supabase.com/docs/guides/auth/rate-limits).
- [OWASP: prevención CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- [k6: resúmenes reales con handleSummary](https://grafana.com/docs/k6/latest/results-output/end-of-test/custom-summary/).
- [VibeSec-Skill](https://github.com/BehiSecc/VibeSec-Skill/blob/main/SKILL.md), [plugin oficial Claude Security](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-security).
