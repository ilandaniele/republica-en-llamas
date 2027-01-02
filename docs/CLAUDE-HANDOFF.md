# Continuación con Claude — 8 de noviembre de 2026

Leer primero `CLAUDE.md`, después este archivo y `security_best_practices_report.md`.

## 2027-01-01 — Energía, seguridad sin custodia y clic derecho directo (rama `feat/energy-and-direct-orders`, sin publicar)

- **Energía (engine):** `conquest/world/energy.ts` tiene los números. Trabajar, militar, hacer campaña o marchar cansan; dormir y la acción nueva `rest` la devuelven. Si no alcanza, la orden devuelve `needs_energy`. Una partida vieja arranca descansada.
- **Seguridad y custodia (engine):** el número sigue siendo `player.security`. `guards.ts` dice si hay custodia: la contratada (`world.hasGuards`) o la del cargo (gobernador y presidente). Las cartas que cansan restan energía, no seguridad.
- **Clic derecho (web):** `world/map/useSendPiece.ts` manda la pieza elegida en el acto, o al personaje si no hay ninguna. Solo pregunta antes de atacar o si no se puede ir. Con el dedo se sigue confirmando.
- **Reglas del ranking:** `STORY_RULES` pasó a 12.
- **Laboratorio:** `npm run lab -- energy` mide que la energía obligue a elegir sin trabar el juego.
- **Descartado con medición:** dibujar solo el pasto que ve la cámara. En la RTX, a ras del suelo, 31,2 ms antes y 32,5 ms después, con 2 % menos de triángulos. Los edificios ya se recortan así en `crowdPlan.ts`.
- **Sin probar:** un teléfono real.

## 2027-01-01 — Auditoría completa y laboratorio ([PR 258](https://github.com/ilandaniele/republica-en-llamas/pull/258), en producción)

- **Informe:** [docs/audits/AUDIT-2027-01-01.md](audits/AUDIT-2027-01-01.md): qué se arregló, qué se borró y qué falta decidir.
- **Laboratorio:** [docs/laboratorio.md](laboratorio.md). `npm run lab -- all` (motor) y `npm run lab:map` (mapa). Correrlo después de tocar reglas, movimiento, batallas o el mapa. El juego no puede importar nada de `lab/`.
- **Invitado que entra a su cuenta:** conserva su lugar en la sala en línea. `auth.ts` anota el paso en `guest_links` (migración 0020, se limpia a los 7 días) y `ConquestRoom.loadFor` entrega el lugar. El navegador nunca manda el id del invitado.
- **Contraseña:** 12 caracteres al registrarse y al recuperarla (`apps/api/src/password.ts`, `apps/web/src/lib/passwordRules.ts`). Las cortas que ya existen siguen entrando.
- **Código de recuperación:** pedirlo exige la contraseña (`ownerProof.ts`, `ProofField.tsx`), igual que borrar la cuenta.
- **Guardado:** una pestaña sigue a la otra por el evento `storage` (`followTab`, `followStored`). `decideSync` nunca manda una copia vieja sobre una más nueva.
- **Movimiento reducido:** un aviso que hay que leer fija `--time-to-read` y usa `--notice-enters` en sus fotogramas.
- **Sin probar:** un teléfono real.

## 2027-01-01 — Vida en un país vecino, cartas que gastan acciones y mapa más lindo ([PR 258](https://github.com/ilandaniele/republica-en-llamas/pull/258), en producción)

- **Vida afuera (engine):** `conquest/world/abroad/` (`state.ts`, `acts.ts`, `turn.ts`) y 16 cartas en `cards/moments/abroad.ts`. La partida guarda `world.abroad[país]`. Las ciudades vecinas salen de `FOREIGN_CITIES` (`grid.ts`) y `nationAt` dice en qué país está una celda. Textos en `i18n/conquestAbroad.ts`; pantallas en `features/conquest/world/abroad/`. Explicación en `docs/mundo-vivo.md`.
- **Acciones:** contestar una carta gasta una acción; «No hacer nada» es gratis y las cartas obligatorias no gastan. El tutorial lo explica y cada paso señala lo que describe.
- **Reglas del ranking:** cambió `STORY_RULES` (11). Si se toca una regla, hay que actualizar `RULES_FINGERPRINT` en `storyRecord.test.ts`.
- **Tutorial:** se esconde mientras hay un panel abierto (`useTarget.ts`); en el teléfono tapaba las pestañas de acciones.
- **Dibujos:** las cartas se ven enteras en cada tamaño y el diario tiene fotos de prensa propias, hechas con la cuota gratis de Cloudflare.
- **Mapa 3D:** `groundDetail.ts` dibuja parcelas con surcos donde la máscara `terrain-cover.webp` marca campo (`farmland`), quita las manchas grandes de la foto satelital (`unstained`), ilumina la nieve según la ladera (`snowLight`) y pinta los lagos (`lakeAt`). El barro del Río de la Plata sigue su cauce (`Estuary` en `seaShader.ts`). Los recorridos son flechas (`world/routeMaterial.ts`). La costa ya no lleva línea de límite y los nombres no tapan la figura del jugador (`clearAbove`).
- **Costo:** placa Intel, 2560×1356, dos pares alternados, versión de producción. Milisegundos de placa por cuadro dibujado, antes y ahora: inicio 15,0 y 14,6, cerca 12,3 y 12,1, lejos 12,3 y 11,5. La diferencia está dentro del ruido: no cuesta más que lo publicado.
- **Sin probar:** un teléfono real.

## 2026-12-31 — Mapa 3D más rápido y con aire más limpio ([PR 257](https://github.com/ilandaniele/republica-en-llamas/pull/257), en producción)

- **Suelo (`relief.ts`, `groundDetail.ts`):** cada textura se lee solo donde se ve. El grano de la roca usa tres lecturas livianas en vez de tres completas.
- **Aire (`graphics/atmosphereShaders.ts`):** 8 pasos en vez de 14, y la niebla se calcula hasta `FOG_REACH`. Los Andes nevados y el horizonte ya no quedan tapados por una franja blanca.
- **Pantalla:** `GlowPass` reemplaza a `UnrealBloomPass`, y `FilmPass` junta aire, brillo, color y salida en una sola pasada. Los destinos usan R11F_G11F_B10F (`LIGHT_COLOR`).
- **Cuidado:** ninguna pasada propia puede tener `needsSwap` en true. Solo un destino tiene profundidad y, si se alternan, el terreno desaparece en cuadros salteados. Hay una prueba.
- **Reflejo del agua:** las casas bajas van en la capa `UNMIRRORED`. Pasó de 1,54 a 0,91 millones de triángulos por redibujado.
- **Costo:** placa Intel, 2560×1356, tres pares alternados contra lo publicado, versión de producción. Cuadros por segundo, antes y ahora: inicio 69 y 75, cerca 108 y 152, lejos 83 y 103.
- **Descartado:** cambiar los edificios por imágenes planas (impostores). Costaban 3,5 ms por cuadro y solo 1,4 dependían de los triángulos; de cerca se verían peor.
- **Sin probar:** un teléfono real. En tamaño teléfono, que no usa estos efectos de pantalla, la imagen no cambia.

## 2026-12-31 — Ciudades y unidades que se eligen, y un personaje que camina ([PR 256](https://github.com/ilandaniele/republica-en-llamas/pull/256), en producción)

- **Toques:** `nearestTarget` (`world/mapWorld.ts`) elige la pieza o ciudad más cercana al toque, en 3D y en 2D. En 3D el área de una pieza es su figura en pantalla (`useWorldTaps.ts`) y la de una ciudad, sus manzanas (`townSpots.ts`). Antes eran 26 px fijos y de cerca fallaba.
- **Quién gobierna (engine):** `politics/officials.ts` da gobernador (`governorOf`) e intendente (`mayorOf`). Son personas inventadas, fijas por semilla, lugar y partido; cambian cuando cambia el partido. Si el cargo es del jugador, aparece el jugador. La Ciudad de Buenos Aires no tiene intendente. No se guardan en la partida.
- **Tarjetas:** `world/map/TownCard.tsx` (ciudad) y `LandCard.tsx` (provincia, en el teléfono). `politics/Officials.tsx` también está en `ProvincePanel`.
- **Caminata:** `map3d/world/gait.ts` mueve piernas y brazos en la placa de video, sin huesos ni modelos nuevos. El personaje va más lento que las tropas (`march.ts`), la cámara lo acompaña (`look.follow`) y, si hay una carta abierta, espera a que se cierre.
- **Modelos más livianos:** la versión de lejos de los árboles de ciudad pasó de 44 a unos 23 triángulos, y `ledge` (`mapkit/common.py`) dibuja balcones y cornisas sin sus costados. Cambian 43 modelos y a la vista son iguales.
- **Costo:** placa Intel, 2560×1356, tres pares alternados contra lo que había antes de las ciudades nuevas (`0f893433`). Cuadros por segundo, antes y ahora: inicio 69 y 74, cerca 116 y 105, lejos 84 y 86. Triángulos por cuadro, en miles: 2008 y 1757, 1657 y 1612, 2110 y 1859. Quedan 25 a 47 dibujados más por cuadro, uno por cada tipo de edificio a la vista; por eso de cerca rinde algo menos.
- **Sin probar:** un teléfono real.

## 2026-12-31 — Ciudades distintas entre sí, seis estadios y modelos más realistas ([PR 255](https://github.com/ilandaniele/republica-en-llamas/pull/255), en producción)

- **Estilo de cada ciudad:** `map3d/townStyles.ts` dice rumbo, forma, barrios, fachadas, estadio y lugares propios. `KNOWN` tiene las ciudades conocidas; el resto sale de su región y su nombre, siempre igual.
- **Trazado:** `townLayout.ts` hace crecer la ciudad sobre una grilla girada y `townPlan.ts` elige qué va en cada manzana. Un estadio ocupa cuatro. Dos ciudades vecinas no se pisan: cada una queda de su lado de la mitad del camino (`isOwnSide`).
- **Modelos (Blender):** 34 nuevos en `mapkit/stadiums.py`, `districts.py`, `civic.py` e `icons.py`. Para agregar uno: función en su `MODELS`, nombre en `models.ts` y, si es alto o plano, en `farModels.ts`.
- **Lugares del mapa:** las ciudades dejan libre el sitio de bases, puertos y universidades (`leavesPlaces`). Los caminos se pintan antes que los edificios (`drawOrder.ts`), así nunca les pasan por encima.
- **Costo:** la versión de lejos deja afuera contrafrentes, troncos y losas. En placa Intel, comparado con lo publicado en medidas alternadas, los cuadros por segundo y los tirones quedan empatados dentro del ruido. El paquete del mapa pasó de unos 2,1 a 3,2 MB.
- **Sin probar:** un teléfono real.

## 2026-12-31 — Retratos de personajes con el estilo de los presidentes ([PR 253](https://github.com/ilandaniele/republica-en-llamas/pull/253), en producción)

- **Retratos:** los 16 `personaje_*` (civiles y «Alguien importante») están dibujados de nuevo para que hagan juego con los presidentes: caras realistas, píxel fino, 32 colores y el mismo fondo azul. El estilo vive en `PORTRAIT` y `pixelate_portrait` de `art/local-model/generate.py`; las descripciones, en `scenes-people.txt`.
- **Pantalla de inicio:** el botón «Empezar» queda siempre a mano sin mezclarse con el texto que pasa por debajo, y el mapa de la provincia es un poco más bajo.
- **Limpieza:** se quitaron 15 componentes que ya nadie usaba (`PlazaStrollers`, los dibujos SVG viejos de `components/illustrations/` y cinco retratos SVG).

## 2026-12-30 — Varias partidas por cuenta, pantalla más limpia, personas y ciudades nuevas ([PR 251](https://github.com/ilandaniele/republica-en-llamas/pull/251), en producción)

- **Partidas:** migración `0019_conquest_games.sql`, hasta `MAX_SAVED_GAMES` por cuenta. `cloud/GamesDialog.tsx` las lista con su cara. Se abre desde la portada y desde Opciones.
- **Elegir y ordenar:** `world/map/PlayPanel.tsx` (izquierda) muestra pieza, provincia o descanso. Botón derecho: `GoalPrompt`. Teléfono: `GoalOrder`. Se fue `PieceBar`.
- **Estado del país:** se fue la ventana "El país". Cada ícono de arriba (`help/HudFigures.tsx`) abre su explicación al pasar el mouse o al tocarlo; el detalle sale de `world/CountryDetails.tsx`.
- **Reclutar:** botones de provincia y fotos en vez de lista desplegable (`world/forces/Recruitment.tsx`). Fichas y fotos en `apps/web/public/units/`, hechas con el modelo local (`art/local-model/units.py`).
- **Enemigos:** solo en el mapa, con anillo rojo que late (`FlatWorld`, `PieceMarks`).
- **Mover el mapa:** `map/useSteering.ts`, WASD, flechas y mouse contra el borde. No actúa si hay un campo enfocado o una ventana abierta.
- **Personas:** `art/blender/human_models.py` + `mapkit/humans.py` reemplazan a `heroes.py`. Usan MPFB 2.0.18 y los paquetes CC0 `makehuman_system_assets` y `suits01`, fuera
  del repo (`~/.cache/mpfb`). Ver `art/README.md`. Al acercarse, la figura se achica más que los edificios (`FIGURE_FACTOR`).
- **Ciudades:** paleta más clara, vidrio celeste y afueras con jardines y calles (`suburb` en `mapkit/blocks.py`). El pasto llega hasta las casas (`CLEARED` en `groundMarks.ts`).
- **Caras:** `character/faces.ts` decide el retrato de cada personaje para el panel y para «Tus partidas». Los presidentes históricos sin retrato usan una escena de su época.
- **Sin probar:** un teléfono real.

## 2026-12-29 — Carrera política por pasos y plan rehecho ([PR 250](https://github.com/ilandaniele/republica-en-llamas/pull/250), en producción)

- **Escalera:** partido, presidencia de la sección, concejal, intendente, gobernador y después diputado, senador o presidente. `player.reached` recuerda lo ganado y
  `openOffices` (engine) dice a qué cargos se puede ir. El Senado es un cargo propio.
- **Sección (`politics/section.ts`):** cuesta 5 de plata, 35 a 95 % de chance, suma 15 % de votos del partido. Sin ella no hay candidaturas (`needs_section`).
- **Partidas viejas:** `withSenators` completa el Senado al cargar. No hay migración de base.
- **Reglas:** `CONQUEST_RULES` 5 y `STORY_RULES` 10. Cambió el puntaje online: diputado vale 5.
- **Pantalla (`features/conquest/politics/`):** `CareerTrack`, `SectionAction` y `OfficeChoice`, primeras en la pestaña Política.
- **Cartas:** cuatro nuevas (dos de la sección, dos de senador), con tres ilustraciones del modelo local.
- **Ritmo medido:** 60 partidas con un robot sensato. Mediana: sección en el turno 2, concejal 4, intendente 8, gobernador 12, senador 16, presidente 20.
- **Plan:** `docs/plan-desarrollo.md` se escribió de nuevo por temas y con lo que falta en orden. La tabla de 30 fases quedó en el historial de git.
- **Sin probar:** un teléfono real y una partida online con personas.

## 2026-12-29 — Mapa más lindo y arranque más rápido ([PR 250](https://github.com/ilandaniele/republica-en-llamas/pull/250), en producción)

- **Cielo y suelo:** nubes con volumen que no tapan el país, neblina del color del cielo y praderas más ricas. Sin costo en cuadros por segundo.
- **Paquete del mapa:** `bundling/mapPack.ts` junta modelos y terreno ya armado en un archivo comprimido al compilar. Con 4G y teléfono simulado el mapa aparece en unos 7,7 s; antes, 13,4 s.
  Al cambiar un modelo o `terrainMesh.ts` no hay que hacer nada: se rehace en cada compilación.
- **Textos en dos partes:** `i18n/front.ts` para portada y cuentas, el resto con cada pantalla del juego (`withGameTexts` en `routes.ts`).
- **Medidas y detalles:** `docs/graficos.md`, "Arranque del mapa 3D" y "Cielo, nubes y color".
- **Sin probar:** un teléfono real.

## 2026-12-29 — IA prendida ([PR 249](https://github.com/ilandaniele/republica-en-llamas/pull/249), en producción)

- **Qué:** `"ai": { "binding": "AI" }` en `apps/api/wrangler.jsonc`. Modelo `@cf/google/gemma-4-26b-a4b-it`. Para apagarla alcanza con sacar esa línea y desplegar.
- **Costo medido:** unas 8 neuronas por respuesta libre y 5 por consejo. Con el tope de 300 por día son unas 2.400 de las 10.000 gratis.
- **Cuelgues:** alrededor de una de cada veinte llamadas no contesta. `askModel` corta a los 9 segundos y prueba una vez más. Es una sola consulta para quien juega.
- **Reglas del árbitro (`ai/answer.ts`):** las ganancias necesitan un precio (si no, `boundOwnEffect` las anula). Una trampa conserva sus pérdidas y ninguna ganancia (`harmOfOwnEffect`).
- **Pantalla:** la guía también está en escritorio (`PieceBar`). Con el resultado a la vista se esconden las otras opciones de la carta.
- **Textos:** lista de compra, términos y privacidad cuentan qué hace la IA, sus límites y qué se manda.
- **Probado:** 20 casos reales por ronda (normales, tramposos, violentos, en inglés) y una partida local con cuenta de prueba, en celular y escritorio.

## 2026-12-29 — Partidas largas de punta a punta ([PR 243](https://github.com/ilandaniele/republica-en-llamas/pull/243), en producción)

- **Probado:** ocho partidas de 25 turnos con un robot (civil, dos presidentes, general, jefe de cartel, intendente y gobernador), en celular de 390 y 360 px, apaisado y
  escritorio. Todas llegaron al turno 26, votaron y no dieron errores de consola. La memoria quedó estable en siete minutos de presidente. Fue sin servidor: la cuenta y el
  acceso completo estaban simulados.
- **Corregido:** `Modal` contesta Escape y Tab aunque el foco haya quedado fuera de la ventana (pasaba al deshabilitarse el botón recién tocado).
- **Corregido:** el cartel de destino del mapa 3D ocupa hasta 11rem y pasa a otro renglón; antes se cortaba bajo los botones.
- **Para el que escriba otro robot:** los días de elección el botón abre el cuarto oscuro, y las leyes del Congreso usan la misma clase `conquest-ballot`.

## 2026-12-29 — Pantalla más gráfica, tutorial jugable y ayuda con IA apagada ([PR 242](https://github.com/ilandaniele/republica-en-llamas/pull/242), en producción)

- **Acciones:** `world/actions/` reemplaza a `HeroActions`, `ActsHere` y `MoveSelf`. `actionGroups.ts` dice qué grupos tiene cada personaje; `ActionDeck` los muestra con
  solapas de íconos. En celular se abre como cajón (`ActionsDrawer`).
- **Números:** `world/hudFigures.ts` separa los del país (arriba) y los tuyos (abajo); `help/HudFigures.tsx` los dibuja. "Renombre" ahora es "Fama" en los textos; en el
  motor sigue siendo `renown`.
- **Opciones:** `options/OptionsPanel.tsx` junta tutorial, ayuda, sonido, idioma y la partida. Si falla el guardado en la cuenta, el aviso sale sobre el mapa.
- **Partida nueva:** "Partida nueva" abre el armado aunque haya una en curso (`state.fresh`). La anterior se borra recién al tocar "Reemplazar y empezar" (`ReplaceNotice`).
- **Tutorial:** `guide/`, cinco pasos. Se guarda como visto en el navegador.
- **Unidades y diplomacia:** `world/forces/` y `world/nations/`: fichas con vida, reclutar en la misma pantalla y barra de íconos.
- **IA:** `apps/api/src/ai/`, `routes/ai.ts`, migración `0018_ai_usage.sql`, `web/conquest/ai/`. El servidor revisa `full_access`, cuenta las llamadas (6 por minuto, 30 por día
  por persona, 300 por día en total) y limita los puntos con `boundOwnEffect`. La jugada `own_answer` se vuelve a limitar en el motor, pero una partida que la usa no entra al ranking: el servidor no puede comprobar los puntos que dio el modelo.
  Prendida en la rama `feat/turn-on-ai`: ver la sección de arriba.
- **Sin probar:** un teléfono real.

## 2026-12-28 — Viajes a la vista, menú según quién sos y una sola lista de acciones ([PR 241](https://github.com/ilandaniele/republica-en-llamas/pull/241), en producción)

- **Viajes:** `PlannedRoute.stops` dice dónde termina cada día. `MapWorld.trips` los dibuja en 2D y 3D hasta llegar. `TripBlock` los muestra en la tarjeta. Orden nueva y gratis: `{ type: 'stay' }`.
- **Menú:** `engine/world/areas.ts` (`hasSayIn`) decide qué cajones y solapas se ven; `web/world/panels.ts` arma el menú. `suits` en `ACTS` hace lo mismo con las
  acciones del lugar (`actsOffered`). Es solo lo que se muestra: `actError` no cambió, así que `STORY_RULES` sigue en 9.
- **Acciones:** `world/map/HeroActions.tsx` reúne trabajo, lugar, partido y plata. `NextSteps.tsx` cuenta en "Vos" lo que falta abrir.
- **Figura:** `art/blender/mapkit/heroes.py` arma los tres personajes (civil, presidente, rebelde) con las personas de `keyart/cast`. Escala en `pieceLooks.ts`.
- **Pruebas:** `areas.test.ts` en el motor y cuatro casos en `livingWorld.test.tsx`. Probado con doce personajes, y de 360 a 1920 px de ancho.
- **Sin probar:** un teléfono real.

## 2026-12-28 — El mapa ocupa la pantalla (ideas de Realpolitiks 4) ([PR 240](https://github.com/ilandaniele/republica-en-llamas/pull/240), en producción)

- **Escritorio:** el mapa llena la ventana y los paneles flotan encima (`world/shell.css`): menú arriba, tarjeta de la pieza a la izquierda desde
  1280 px (abajo entre 1024 y 1279), columna derecha. `map3d/ViewCentre.tsx` encuadra la cámara en la parte libre (`.conquest-map-free`).
- **Colores del mapa:** `map/mapLens.ts` + `LensPicker`: quién gobierna, tu apoyo, malestar e inseguridad, en 2D y 3D (`uLens` en `relief.ts`). La
  referencia nombra cada color; en celular queda pegada al mapa mientras el filtro está puesto.
- **Tendencias:** `Trend` compara con `conquestStore.lastTurn`, que vive solo en la página: tras recargar vuelven a verse al terminar un turno.
- **Avisos:** el de una orden ya no tapa "Terminar turno" en celular; el de meta no tapa el botón de sonido ni los números.
- **Pruebas:** `mapLens.test.tsx`, `Trend.test.tsx` y un caso en `e2e/living-world.spec.ts` que falla si el menú, las herramientas o la tarjeta se pisan.
- **Sin probar:** un teléfono real.

## 2026-12-28 — Campañas más parejas y recuperación tras publicar ([PR 239](https://github.com/ilandaniele/republica-en-llamas/pull/239), en producción)

- **Metas:** liderar en 3 y 4 provincias (antes 4 y 6) para gobernador, diputado e intendente; 4 (antes 6) en el capítulo 3 de los presidentes; 60 de
  aprobación (antes 65) en "El legado". **`STORY_RULES` pasó a 9.**
- **Medido** con un robot que mira la encuesta antes de postularse, tres partidas por personaje y hasta 140 turnos: terminan las siete campañas, casi siempre
  entre los turnos 20 y 60. Las que no terminan perdieron la presidencia y no la recuperaron.
- **Después de publicar**, durante cerca de un minuto, parte de los servidores de Cloudflare sigue con la versión anterior y contesta 404 a los archivos
  nuevos (lo documentan como "version skew"). `public/release.js` se carga antes que el juego y vuelve a cargar la página cada 1,5 s, hasta 10 veces en
  dos minutos. `lib/staleBuild.ts` lo usa cuando lo que falta es una pantalla. Mientras tanto se ve "Llegó una versión nueva". Prueba: `e2e/stale-build.spec.ts`.

## 2026-12-28 — Campañas con metas ([PR 237](https://github.com/ilandaniele/republica-en-llamas/pull/237))

- **Motor:** `conquest/world/campaign/`. `chapters.ts` dice qué pide cada capítulo y qué campaña sigue cada personaje; `measures.ts` mide cada
  meta. Una meta se cumple una vez y no se pierde. Una meta nueva necesita su medida, su texto y su pista en `i18n/conquestCampaign.ts`
  (prefijo `conquest.saga`; `conquest.campaign` es de las elecciones). **`STORY_RULES` pasó a 8.**
- **Pantalla:** `features/conquest/campaign/`. Columna derecha en escritorio, barra sobre el mapa en celular, aviso por meta y ventana por
  capítulo. Las medallas quedan en el navegador (`republica-campaign-medals`), no en la cuenta.
- **Salas online:** el socket lleva el id de sesión; cada 10 s de mensajes se comprueba en D1 y, si la sesión se cerró, se corta con `signed_out`.
- **Vistas de la sala:** `onlineStore` descarta la que sea más vieja que la mostrada (`room.now`). Antes, la respuesta de Empezar partida podía pisar
  lo que ya había avisado el socket, y quien enviaba rápido quedaba trabado hasta que vencía el turno.
- **Stripe:** antes de entregar se consulta el checkout con su cobro; si ya se reembolsó, no se entrega.
- **Pantalla angosta:** el botón de sonido se oculta con una ventana abierta; el estado del personaje va en su propio renglón.
- **Prueba:** `e2e/online-room.spec.ts` juega una sala de a dos hasta las posiciones finales. En navegador: 32 presidentes, 16 personajes y todos los
  puntos de partida (3 turnos cada uno), y cinco partidas de 25 a 30 turnos, sin errores. Robots que persiguen las metas terminaron las campañas de gente, familia,
  organizaciones armadas, fortuna, uniforme y presidentes; la de gobernador, diputado e intendente se ajustó después (ver arriba).
- **Sin probar:** un teléfono real.

## 2026-12-28 — Pantalla de juego que se explica sola ([PR 236](https://github.com/ilandaniele/republica-en-llamas/pull/236), en producción)

- **Números sobre el mapa:** `help/HudFigures.tsx` + `world/hudFigures.tsx`. Tocar uno dice qué es, para qué sirve y cómo cambia. El "?" abre
  la ayuda completa (`help/HelpPanel.tsx`, panel `help` de `worldStore`). Un número nuevo va en `HUD_ITEMS` y en `i18n/conquestHelp.ts`.
- **"Tu turno"** (`TurnSteps.tsx`): responder cartas, usar acciones, terminar. El contador de cartas (`turnDeal.ts`) ya cuenta las del mundo vivo.
- **Efectos:** `effectMarks` + `EffectChips` en cartas, botones y avisos; verde conviene, rosado perjudica. No volver a unirlos con " · ".
- **Colores:** dorado = acción principal (`data-tone="primary"`), rojo = atacar o terminar el turno (`data-tone="end"`).
- **Escritorio:** pantalla fija (`world/shell.css`); solo se desliza la columna derecha. En el celular los números quedan arriba.
- **Nombres:** la "Seguridad" personal ahora es "Custodia", para no confundirla con "Inseguridad".
- **Motor:** una carta descansa `EVENT_REST` (9) turnos antes de repetirse. **`STORY_RULES` pasó a 7.**
- **Errores corregidos en las partidas cortas y la cuenta:** "atrás" ya no vuelve a ofrecer presidente con la partida empezada; el debate y el
  escrutinio siguen a la dirección; cambiar el nombre o borrar la cuenta limpia la tabla de líderes guardada; el nombre inválido explica la regla.
- **Prueba:** 140 partidas simuladas (75.085 pasos) sin errores y partidas de 25 turnos en navegador, escritorio y celular.

## 2026-12-28 — Sin pausas al mover el mapa 3D ([PR 234](https://github.com/ilandaniele/republica-en-llamas/pull/234), en producción)

- **`crowdPlan.ts`:** `updateSites` devuelve `false` mientras lo dibujado alcance; dibuja un margen (`MARGIN`) para no reescribir todo en cada cuadro.
- **`ScreenEffects.tsx`:** sólo `renderTarget2` del compositor tiene suavizado y profundidad. Si se agrega un pase que intercambia imágenes, la escena puede
  caer en la otra: tiene que haber un número par de intercambios. Medidas en `docs/graficos.md`.

## 2026-12-27 — El mapa muestra todo el mundo ([PR 233](https://github.com/ilandaniele/republica-en-llamas/pull/233), en producción)

- **Alejar o tocar el globo** muestra el mundo entero en 2D y 3D. Tocar un país abre su ficha (`visitNation`); tocar la Argentina vuelve a casa.
- **Datos:** `assets/world-map.json`, hecho por `scripts/build-world-map.mjs` (origen en `art/geography/README.md`). Se baja aparte (`useAtlas`), 63 KB comprimido.
- **Código:** `components/country-map/atlas/` (2D y lógica común) y `map3d/atlas/` (3D). `FAR_ZOOM` y `WORLD_FROM` deciden cuándo pasa a vista mundial: ahí no se dibujan piezas, ciudades ni ríos, y los toques eligen países.
- **Arranque del mapa 3D:** ya no congela la página varios segundos. `map3d/prepare.ts` arma el terreno en porciones cortas y `map/loadMap3D.ts` lo adelanta desde la pantalla de elegir personaje. Medidas en `docs/graficos.md`.
- **Dibujo del mapa 3D:** todo lo construido es un solo `Crowd` (`map3d/Buildings.tsx`); no crear uno por provincia. Lo que está fuera de cámara o detrás de una montaña no se dibuja (`crowdPlan.ts`, `occlusion.ts`). Un tercio menos de llamadas de dibujo.
- **Ilustraciones:** las 150 que salían de recortes (se veían con el píxel agrandado) están dibujadas de nuevo, gratis, con un modelo local a 480×270 (`personaje_*`, 100×120). Cómo rehacer una: `art/README.md`, "Local model".
- **Carta del turno:** muestra la imagen entera (antes perdía hasta el 37 % del alto). En pantallas bajas y anchas (hasta 940 px de alto) la imagen va a la izquierda y las respuestas a la derecha; en el celular con tres respuestas, 2:1.

## 2026-12-27 — Un solo juego, plata, cárcel, bandas y mapa más rápido ([PR 232](https://github.com/ilandaniele/republica-en-llamas/pull/232), en producción)

- **Dirección:** `/jugar`; `/conquista` redirige. No volver a mostrar "Conquista" ni "modo" en la interfaz.
- **Motor:** `world/money.ts` (costo de vida y deuda), `world/jail.ts` y `jailActs.ts`, `world/turf.ts` y `grip.ts` (bandas). Las cartas salen según
  plata, trabajo, cargo y fama. **`STORY_RULES` pasó a 6:** las partidas empezadas antes siguen, pero quedan fuera del ranking.
- **Pantalla:** la carta es una ventana centrada con tu trabajo; arriba del mapa hay seis números y el resto está en Gobierno, "El país".
- **Tu personaje** se elige y se mueve desde el mapa o con el botón. Las piezas de una misma ciudad se ponen una al lado de la otra.
- **3D:** de 2 a 3 veces más cuadros por segundo; medidas y técnicas en `docs/graficos.md`. Las ciudades ya no pisan los ríos.
- **Ilustraciones:** las 150 de Blender (`mundo_*`, `era_*`, `start_*`, `personaje_*`, `event_hist_duhalde/salida_*` y 6 `scenario_*`) pasaron a pixel art con recortes (reemplazadas después por las del modelo local). `art/blender/keyart/cards/` queda como historia: no volver a correr `cards_finish.py`, las pisaría.

## 2026-12-27 — Más puntos de partida ([PR 231](https://github.com/ilandaniele/republica-en-llamas/pull/231))

- **Épocas nuevas:** `yrigoyen_1930`, `peron_1946`, `frondizi_1958`, `peron_1973`, `duhalde_2002` y `cambiemos_2015`. Entran en el entitlement
  `mode_historical`, como las otras. Un partido marcado `isOpen` es de la época y se puede integrar; `openParties` dice cuáles existen.
- **Situaciones de hoy:** opción `situation` (`world/beginningsData.ts`), gratis, no se combina con épocas ni con noticias reales.
  Viaja en `StorySetup.situation`; el servidor la valida con `parseStorySetup`. Sin migración.
- **Años:** `existsBy(state, año)` en `conquest/scenarios.ts`. Hoy todo existe. `nationsNow`, `isInvented` e `isTradeOfTheTime` salen de ahí.
- **Cartas por año:** `conquest/decadeCards.ts`, 36 cartas `era_*`, tres por ventana.
- **Asaltos:** desde el turno 5 (`FIRST_ROBBERY_TURN`).
- **`STORY_RULES` pasó a 5:** las partidas empezadas con las reglas viejas siguen, pero quedan fuera del ranking.
- **Equilibrio:** ventaja de los rivales online por época en `multiplayer/incumbent.ts`, ajustada con `simulate-online-president.ts`.
  "El país partido" es la más difícil: un bot que no pelea pierde 6 de cada 10 partidas antes del turno 60.
- **Ilustraciones:** 32 de Blender (`art/blender/keyart/cards/`). Las 24 cartas de época desde 1984 y las 12 `hist_*` de 1930 a 1973 reusan escenas.
- **Playwright local:** `e2e/server.ts` reusa `apps/web/dist` si existe. Compilar antes, o usar `E2E_REBUILD=1`, o se prueba una versión vieja.
- **Límite:** nombres de unidades, armas y fronteras son los de hoy también en las épocas viejas.

## 2026-12-26 — Noticias reales en el diario ([PR 228](https://github.com/ilandaniele/republica-en-llamas/pull/228))

- **Es una variante, no el modo normal:** se elige en "Punto de partida" (`ScenarioPicker`, opción `news`). Sin elegirla el mundo es inventado y
  `POST /api/conquest/start` va con `news: false`. Si el servidor todavía no leyó noticias, la opción sale deshabilitada.
- **Qué es:** la partida empieza con los temas de las noticias del día. Los dos más nombrados ya están en marcha; el resto brota antes que
  los inventados. Explicado en `docs/mundo-vivo.md`.
- **Fuente:** archivos crudos de GDELT (`data.gdeltproject.org/gdeltv2/*.gkg.csv.zip`), gratis, sin clave. Uso comercial permitido con cita y
  enlace: están al pie del diario, no sacarlos. La API DOC de GDELT no sirve: responde 429.
- **Servidor:** `apps/api/src/news/`. El cron de las 04:00 UTC lee un archivo por hora de las últimas 24, de a uno, y guarda en `world_news`
  (migración `0017`) solo tipo de tema y países: ni titulares ni textos. Con cero temas queda el día anterior; pasados 3 días no se usa.
- **Clasificador** (`news/topics.ts`): título, temas de GDELT y países, con al menos 4 medios. Un tema solo de Estados Unidos necesita 12
  (dos de cada tres medios leídos son de ahí). Los golpes de Estado quedan afuera: un título no distingue uno de hoy del juicio por uno viejo.
- **Ranking:** la copia que vale es la del ticket (`conquest_tickets.today`), nunca la que manda el cliente. `POST /api/conquest/start` la da solo si
  el cuerpo trae `news: true`, para no romper a quien tenga la web anterior en caché. **`STORY_RULES` sigue en 4:** sin noticias se juega igual.
- **Consulta pública:** `GET /api/conquest/news`, para invitados y para saber si hay noticias. Empezar no espera a las noticias. Las épocas históricas no las usan.
- **Medido:** 24 archivos, entre 11.000 y 27.000 artículos, 1 a 3 s de procesador en la PC y 23 s de reloj desde un Worker de prueba en Cloudflare.
- **Después de publicar:** el diario tiene noticias reales recién tras el primer cron. Mirar los registros `news_read`, `news_file_failed` y `news_failed`.

## 2026-12-26 — Gráficos realistas ([PR 227](https://github.com/ilandaniele/republica-en-llamas/pull/227))

- **Qué es:** todas las técnicas pedidas para el mapa 3D, explicadas una por una en `docs/graficos.md`. Sin dependencias nuevas.
- **Dos calidades:** `graphics/quality.ts`. La alta se baja sola si el equipo no llega (`QualityGuard`).
- **Un reloj:** todo lo que se mueve con el aire o el agua lee `SKY.uTime` (`graphics/sky.ts`); lo avanza `SkyClock`.
- **Sombras:** se redibujan 5 veces por segundo o al mover la cámara un tramo, no en cada cuadro (`Sun.tsx`).
- **Árboles:** `grove`, `firs` y `tuft` salen de `foliage_models.py` y llevan textura. Los viejos `pine` y `broadleaf` están en
  `art/blender/keyart/models/` porque las ilustraciones los usan.
- **Medido** en Intel integrada, ventana de 1440×900: 50 a 60 cuadros por segundo. Armar el terreno: 0,46 s (antes de `RingBands`, 1 s).
- **Android:** un canvas usado como textura llegaba negro (banderas); se pinta en memoria con `textureContext` (`map3d/resources.ts`).
- **Probado:** web 1565, engine 1485, API 287, navegador 50 y Chrome de Android en emulador. Falta un teléfono físico.
- **Ilustraciones:** las 30 cartas del cartel y del mundo ya tienen la suya.
- **Publicación:** sin migraciones. CI no corre Playwright ni integración: correrlos a mano antes de mergear.

## 2026-12-26 — Cartel, ejércitos y diario ([PR 227](https://github.com/ilandaniele/republica-en-llamas/pull/227))

- **Qué es:** organizaciones armadas con zonas (`world/group.ts`), nombres y armas reales (`world/arsenal*.ts`), focos internacionales
  (`world/flashpoints.ts`) y diario (`features/conquest/world/paper/`). Todo explicado en `docs/mundo-vivo.md`.
- **`STORY_RULES` sigue en 4:** todavía no se publicó; solo cambió el resumen de `storyRecord.test.ts`.
- **Zonas en el mapa:** `isNamed` hace que las vecinas compartan un solo cartel; colores en `ZONE_RING` (`map/warMarks.ts`).
- **Datos del arsenal:** revisar los de países chicos antes de darlos por ciertos.
- **Noticias reales:** hechas después, en el [PR 228](https://github.com/ilandaniele/republica-en-llamas/pull/228) (arriba).

## 2026-12-26 — Decisiones que pesan (rama `feat/meaningful-choices`)

- **`STORY_RULES = 4`:** una partida sin límite de turnos empezada antes del deploy no entra en el ranking.
- **Cartas clásicas:** ninguna respuesta es peor que otra en todo (se retocaron unas 194). `__tests__/meaningfulChoices.test.ts` falla si vuelve a pasar.
- **Continuaciones:** `events/memory.ts` busca qué se contestó antes (`recollect`). Un personaje conforme o enojado suma o resta 3 de imagen y 2 de estabilidad; con `requiredChoice.heavierAfter`, haber ido a fondo multiplica por 1,25. En la web lo muestra `components/event-card/CardMemory.tsx`.
- **Mazo:** toda continuación pesa ×8 (`previousCardId`) y las cartas de personajes ×4. Antes sus cadenas salían en 1 de cada 100 partidas; ahora en 1 de cada 4 o 5.
- **Congreso:** `BARGAIN = 0.15` en `world/congress.ts`: el gobierno de la computadora negocia su agenda. Aprueba 64 % (antes 49 %).
- **Mapa y globo 3D:** si el teléfono retira la placa de video, `map3d/ContextGuard.tsx` espera 3 segundos y pasa a la vista sin 3D. Antes quedaba un cuadro gris.
- **Un solo juego:** la portada pregunta "¿Quién querés ser?" (`features/home/homeModes.ts`) y entra a `/jugar` con ese grupo elegido. Las partidas de solo cartas quedan plegadas abajo. Los textos ya no dicen "Conquista" ni "modo"; el código y la ruta conservan el nombre.
- **Dificultad:** medida con 40 partidas por caso, sin cambios apreciables. Los límites de `conquestMatchParity` y `conquestUprising` se ampliaron porque la muestra es chica: con más partidas los porcentajes no se movieron.
- **Probado en Chrome de Android** (emulador): clásico por toque, mapa 3D con arrastre y pellizco, paneles, teclado y una sala online contra una PC (13 turnos, sin desfase).
- **Sin probar:** en un teléfono físico y con personas reales.

## 2026-12-25 — Revisión completa del juego (rama `fix/full-review`)

- **`STORY_RULES = 3`:** una partida sin límite de turnos empezada antes del deploy no entra en el ranking.
- **El modo clásico no tiene versión de reglas:** una partida en curso durante el deploy se vuelve a jugar con las reglas nuevas al mandarla, y puede no coincidir.
- **Migración `0016_store_indexes.sql`:** solo índices. Va antes del Worker, como siempre.
- **Mundo vivo:** fortuna con costo (`world/wealth.ts`), potencias más duras, una gestión diplomática por turno y país, misil siempre avisado, clandestinidad con descanso entre escondites, presidencia que sigue después del turno 50 clásico. Pruebas: `__tests__/world/balance.test.ts`.
- **Clásico:** Fácil ya no pierde por deflación, el Congreso no pisa las cartas de auxilio, el alivio de inflación sale si hace falta, el decreto no cobra dos veces. Pruebas: `__tests__/classicFairness.test.ts`.
- **Salas online:** las órdenes llevan `turn`; si ese turno ya cerró, 409 `turn_passed`. Una falla de red ya no hace perder la sala. Quitar una orden del plan quita las que dependían de ella (`online/planEdit.ts`).
- **Cerrar sesión:** `lib/cloudSave/accountSaves.ts` es el registro donde una feature se anota (`app/accountSaves.ts`); sube lo último y vacía el navegador. Si lo último no pudo subir, la partida queda. `useLogout` avisa cuando falla.
- **Tienda:** un reembolso que llega antes que la aprobación deja la orden anulada. **Recuperar contraseña:** todo en un solo `batch`.
- **Mapa 3D:** un modelo que no baja queda vacío y no apaga los demás.
- **Probado jugando** con robots sobre el servidor local completo: online de a dos (16 turnos, siempre en el mismo turno), mundo vivo (31 turnos en inglés, 17 y 23 en celular), clásico, diario, épocas y carrera hasta el final.
- **Sin probar:** en un teléfono real y con personas reales.

## 2026-12-25 — Era nuclear

- **Motor:** `conquest/world/atom/` (`state`, `powers`, `brink`, `programme`, `orders`, `strike`, `fallout`, `acts`, `turn`, `validate`). El estado vive en `world.atom`; los guardados anteriores lo reciben vacío. Cartas en `world/cards/atom/` y `cards/moments/atomic.ts`; textos en `i18n/conquestAtom*.ts`. Reglas y números en `docs/mundo-vivo.md`.
- **`STORY_RULES = 2`:** cambiaron las reglas, así que una partida empezada antes del deploy no entra en el ranking.
- **Equilibrio:** Enriquecimiento pide solo Minería de uranio, y Diseño de ojivas pide además Electrónica. Con el árbol anterior la bomba llegaba después del turno 70 y nadie la conseguía. Perder la presidencia ya no borra el programa: `neglect` le saca 10 puntos por turno.
- **Web:** panel en `features/conquest/world/atom/`, cuarta pestaña de Gobierno. `useWorldMap.ts` arma `ruins`, `incoming`, `fallout` y `winter`. En 3D: `map3d/aftermath.ts`, `Daylight.tsx` y `world/{Ruins,Mushroom,Incoming}.tsx`; el modelo `crater.glb` sale de `mapkit/siege.py`.
- **Ilustraciones:** 28 escenas nuevas en `keyart/cards/{sirens,laboratory,ashes}.py`.
- **Celular:** las cuatro pestañas de Gobierno pasan a dos filas en pantallas angostas. `.world-panel` usa `overflow: clip` para que enfocar un botón no desplace el panel.
- **Pruebas:** `src/__tests__/world/atom.test.ts` y `world/__tests__/nuclearAge.test.tsx`.
- **Sin probar:** en un teléfono real.

## 2026-12-24 — Ranking del modo sin límite de turnos

- **Registro:** `conquest/world/record.ts` (`StoryRecord`, `replayStory`) y `world/moves.ts` (jugadas empaquetadas, unos 7 bytes cada una). Vive en `ConquestSave.record`, junto al `ConquestRecord` clásico; se distinguen por `story: true`. Tope de 30.000 caracteres (`MAX_STORY_LOG`): al llenarse queda `full: true` y la partida sigue.
- **`STORY_RULES`:** subirlo con cualquier cambio de números, cartas, dados, mapa o del orden de `PACKED_FIELDS`. `world/storyRecord.test.ts` compara una huella de 7 partidas y falla si las reglas cambiaron: subir la versión y pegar la huella nueva.
- **Servidor:** `POST /api/conquest/stories` y `GET /api/conquest/stories?group=` (`routes/conquestStories.ts`), tabla `conquest_stories` (migración `0015`). La semilla sale de `conquest_tickets`; la vigencia pasó de 30 a 90 días.
- **`StoryReferee`** (Durable Object sin estado, binding `STORY_REFEREES`, tag `v2-story-referees`) repite la partida: ahí el límite documentado es 30 s de procesador por pedido, contra 10 ms del Worker gratis. Si se corta, responde 503 y se puede reintentar.
- **No hace falta que la partida haya terminado:** los puntos nunca bajan (hay prueba), así que cortar el registro solo perjudica a quien lo manda.
- **Medido en Node:** unos 2 ms por turno; 300 turnos, medio segundo y 15 KB.
- **Web:** `requestConquestTicket` al empezar con cuenta (máximo 5 s; sin ticket se juega fuera del ranking). Solapas nuevas en la tabla: `mode=conquest&group=` y `mode=forty`.
- **Sin probar en producción:** nadie mandó todavía una partida real; hace falta una cuenta.

## 2026-12-24 — Un solo modo sin límite de turnos, inseguridad y las 41 ilustraciones rehechas

- **Un solo modo de un jugador** ("Tu historia", `/jugar`; `/conquista` redirige), siempre con `world: true`. Se elige personaje en `features/conquest/character/`; la lista está en `conquest/characters.ts` (`ConquestOptions.character`). Los presidentes de época usan `scenarioId` + `startAs: 'president'`.
- **Sin último turno:** `turnLimit` es opcional y el mundo vivo no lo tiene. Termina con la muerte, el exilio o `{ type: 'retire' }`. `parseConquestSave` le saca el límite a las partidas viejas del mundo vivo sin terminar.
- **Elecciones cada 6 turnos** en el mundo vivo (`WORLD_ELECTION_EVERY`). La crónica guarda 120 noticias y las elecciones ganadas (`trimChronicle`).
- **Consecuencia aceptada:** la Conquista clásica no se puede empezar desde la web. Su código, sus guardados, `submitConquest` y `CONQUEST_RULES = 4` siguen para las partidas en curso.
- **Inseguridad y asaltos:** `conquest/crime.ts`, `world/robbery.ts`, `world/cards/moments/safety.ts`. Reglas y números en `docs/mundo-vivo.md`.
- **Celular:** el botón "Empezar" queda pegado abajo mientras se mira el elenco. `Modal` ya no se desplaza al enfocar el primer botón: antes la carta presidencial abría con la ilustración tapada.
- **Ilustraciones:** las 41 `mundo_*` rehechas con `keyart/cast/`, más `mundo_robbery`, `mundo_crime_alarm`, `mundo_crime_wave` y 14 retratos `personaje_*` (`cards/faces.py`, 400×480). `cards_render.py` y `cards_finish.py` toman el tamaño de `grid_of(nombre)`.
- `keyart/cast/`: personas con cara, gesto, pelo, manos, ropa y equipo. `figure(x, y, giro, Look(...), "pose")`; poses en `poses.py`, equipo en `gear.py`. Lámina de prueba: `blender -b --factory-startup --python art/blender/cast_sheet.py -- <png>`.
- `keyart/ink.py` guarda `<nombre>.npz` junto al PNG; `cards_finish.py` lo usa para la línea oscura y la lluvia. Con una segunda carpeta (`cards_finish.py <renders> <vista previa>`) no escribe en el juego.
- **Pruebas:** `src/__tests__/world/characters.test.ts` y `crime.test.ts`; `ConquestScreen.test.tsx`.
- **Sin probar:** en un teléfono real.

## 2026-12-24 — Ilustraciones propias del mundo vivo

- 41 escenas `mundo_*` en `apps/web/public/illustrations/`, hechas en Blender y pasadas a pixel art (480×270 celdas, 64 colores). Ninguna carta del mundo vivo comparte imagen con otra de tema distinto; `livingWorld.test.tsx` lista las parejas permitidas.
- Escenas en `art/blender/keyart/cards/` (una función por imagen, en el `SCENES` de cada módulo). Para rehacerlas, en una carpeta vacía:
  1. `blender -b --factory-startup --python art/blender/cards_render.py -- <carpeta> 1 128 [nombres]` (unos 5 s por escena con placa de video).
  2. `python art/blender/cards_finish.py <carpeta>`: escribe el WebP y lo anota en `image-manifest.json`.
  3. Asignar la escena en `worldCardScenes.ts`.
- `cards_finish.py` convierte todos los PNG de la carpeta: no mezclar con otras capturas.

## 2026-12-24 — Mundo vivo: historias y 72 cartas (fase 22)

- **Historias:** una respuesta con `leadsTo: { card, turns }` abre un `OpenStory` en `world.stories` (`world/stories.ts`). `dealTurnCards` la cuenta en su turno (`hearNews`) y `meetSomeone`, si el personaje vuelve al lugar. Las cartas finales están en `cards/stories.ts` y llevan un texto `.story` con el nombre del asunto.
- **Momentos:** `cards/moments/` tiene un archivo por tema. `arise(state)` dice si la carta tiene sentido, dónde y con qué peso; `dealMoment` sortea una si la mesa está vacía. `isOnce` la limita a una vez por partida (queda en `world.dealt`).
- **Efectos declarados:** `ties`, `tension`, `science`, `sends` y `chance` se declaran en la opción. `answerWorldCard` los aplica y `WorldCardDialog` los muestra. No volver a esconderlos en `apply`.
- **Guardado:** `stories` es opcional; las partidas anteriores cargan igual. `CONQUEST_RULES` sigue en 4.
- **Biografía:** `beganAsPresident(state)` reemplaza la cuenta con `presidency.since`, que se perdía al dejar el cargo.
- **Medido con 75 partidas de bots:** civil de 0,48 a 0,88 cartas por turno, presidente de 0,71 a 1,04 y crisis de 0,76 a 1,07.
- **Mapa:** `MapWorld.matters`, dibujado en `map3d/world/Matters.tsx` y `FlatWorld.tsx`.
- **Pruebas:** `src/__tests__/world/stories.test.ts` y `livingWorld.test.tsx` (toda carta tiene escena).

## 2026-12-23 — Mundo vivo (fases 14 a 21)

- **Leer `docs/mundo-vivo.md`** antes de tocarlo. Motor en `packages/game-engine/src/conquest/world/`; todo cuelga de `ConquestState.world`, que las partidas viejas, online y de ranking no tienen. `CONQUEST_RULES` sigue en 4.
- **Órdenes:** `applyWorldAction` / `worldActionError`. Se graban con `recordStoryMove`. Con cartas en `world.cards` no se puede ordenar ni terminar el turno.
- **Web:** `features/conquest/world/` (paneles `self`, `forces`, `science`, `nations`, `government`; barra de la pieza en `map/`; `worldStore.ts` guarda solo lo elegido en pantalla y se limpia al cambiar de partida). El mapa recibe un `MapWorld` ya resuelto (`components/country-map/world/mapWorld.ts`) y no conoce la feature.
- **Mapa 3D:** `map3d/world/`. La zona alcanzable se pinta en el relieve con `uReach`; los nombres de lugares del 2D salen solo si entran (`visibleNames`).
- **Guardado:** `world/validate.ts` revisa cada campo. Un tipo de noticia nuevo no compila hasta sumarlo ahí, en los textos y en `texts.test.ts`. Las partidas pesan hasta unos 30 KB (el límite en la nube es 64 KB).
- **Mapamundi:** `public/textures/earth.webp` sale de Blue Marble (NASA GIBS), la misma fuente que el relieve.
- **Pruebas:** `src/__tests__/world/`, `features/conquest/world/__tests__/` y `e2e/living-world.spec.ts`.
- **Sin probar:** en un teléfono real.
- **Revisión independiente (15 puntos, todos corregidos):** islas sin salida (`isLanding`), columnas que marchan al turno siguiente, guerras que la computadora termina (`endWars`), ciudades ocupadas que vuelven con la paz, tope de unidades sin cobrar, cartas y votos inválidos en partidas guardadas, religiones que suman 100. Pruebas en `src/__tests__/world/safeguards.test.ts`.
- **Regla vieja que sigue:** si un ejército extranjero toma la Capital, el presidente sigue en el cargo; solo los rebeldes lo voltean (`checkUprising`).

## 2026-12-23 — Ciudadano de a pie, maqueta de la Casa Rosada y tu fila online

- **Maqueta animada: el dueño decidió conservarla.** `PlazaView` muestra la foto o la maqueta (`CasaRosadaScene`, carga aparte) con un botón; la elección queda en `plazaModel`. Las imágenes `cr_*` se siguen usando.
- **Ciudadano de a pie** (`startAs: 'voter'`): reglas en `conquest/voter.ts`, pantalla en `features/conquest/voter/`. `ConquestState.household` solo existe en estas partidas, así que las demás se repiten igual y `CONQUEST_RULES` sigue en 4. Equilibrio: `npx tsx packages/game-engine/scripts/simulate-voter.ts 200`.
- **Sin ranking:** la web no pide ticket para este modo y `submitConquest` responde 400. La tabla `conquest_runs` solo admite `civilian` y `president`; para sumarlo hace falta una migración.
- **Tabla online:** `OnlineBoard` marca tu fila comparando tu nombre público, que es único. El servidor sigue sin publicar identificadores.
- **Ventanas:** comprar y cerrar sesión usan los botones y tamaños de `DESIGN.md`.
- **Plan del juego:** `docs/plan-desarrollo.md` está al día, con lo que depende del dueño al final.

## 2026-12-23 — Nuevo diseño visual

- **Leer `DESIGN.md`** antes de tocar una pantalla: colores, tipografía (Archivo), escenas, componentes y reglas para celular y escritorio.
- **Escenas en Blender:** `apps/web/public/scenes/` (código en `art/blender/keyart/`). `SceneBackdrop` las pone de fondo; `PlazaView` y `PlazaBackdrop` muestran la plaza según el ánimo del país (`getPlazaPicture`).
- **Pantallas rehechas:** inicio, partida, resumen de turno (`turnRecap.css`), crisis (`crisisScreen.css`), Congreso, escrutinio, final, imagen para compartir (`shareImage.css`), cuentas, perfil, ranking, historial, tienda y entrada a Conquista.
- **Iconos:** `components/Icon.tsx` reemplaza los emoji. Los nombres accesibles usan las claves `icon.*`.
- **Textos:** los títulos en mayúsculas pasaron a mayúscula inicial, también en los eventos del motor.
- **Sin probar:** en un teléfono real; todo se miró con tamaños emulados (360, 390, 820, 1024 y 1440 px).

## 2026-12-22 — Menú de inicio, HUD, fin de partida, prensa, Congreso y juego sin conexión

- **Inicio:** `features/home/` es un menú (`ModeMenu` + `ModePanel`). `ContinueRuns` muestra una partida por modo con `useResumableRuns()` y `resumeRun(modo)`.
- **Partida:** cabecera compacta en `game/screen/GameHeader.tsx` + `gameHud.css`. El límite de turnos sale siempre de `lastTurnOfRun` (40, 47 si perdiste la elección, 15 en Crisis Express); no escribir el número a mano. En el celular la barra de indicadores queda pegada arriba de todo.
- **Fin de partida:** `ResultPanel` (puntaje, récord y botones) va primero; `gameOver.css` reemplaza los estilos en línea. El aviso de récord nuevo no salía nunca porque se comparaba después de guardarlo.
- **Historial y ranking:** comparten `components/ScreenHeader.tsx`. El historial tiene error con reintento y una pantalla para quien no inició sesión.
- **Botones compartidos** en `styles/theme.css`: `.play-button` (con `data-tone="secondary"`) y `.quiet-button`.
- **Arte de las cartas:** `event-scenes/topicArt.ts` elige la escena por el tema de la carta. La carta propia de un presidente muestra su tema; su `_followup`, al presidente.
- **Prensa:** reglas en `press.ts` y `media.ts`; se graba como decisión `press` y el servidor la repite. `MAX_RANKED_RUN_DECISIONS` pasó de 58 a 73.
- **Guardado por modo:** migración `0012_run_saves.sql`. El Worker pasa cada fila de `classic_saves` a su lugar la primera vez que su dueño la lee; las viejas quedan por si hay que volver atrás. Una pestaña abierta durante el despliegue puede necesitar recarga para volver a guardar.
- **Equilibrio (rama `feat/balance-gaps`):** cada legislador comprado trae a su bloque (`LEGISLATOR_BLOC`, `swingBloc` en `congressSession.ts`; el clásico no cambia) y `CONQUEST_RULES` pasó a 4: las partidas en curso se siguen jugando pero no entran al ranking. Online, `matchLeaders` desempata por renombre y apoyo en la provincia propia.
- **Congreso en Conquista de un jugador:** DNU, compra de legisladores y consulta popular van dentro de la decisión presidencial. Las partidas viejas dan el mismo resultado y `CONQUEST_RULES` siguió en 3 con ese cambio.
- **Sin conexión:** `apps/web/offline/worker.js` + `plugin.ts` generan `/sw.js`. Guarda código, tipografías, retratos y texturas en la primera visita; el resto del arte, a medida que se ve.
- **Pendiente:** el decreto cuenta doble en el puntaje, igual que en el clásico. El voto ya emitido se guarda (`useClosedSession.ts`): recargar no permite repetirlo.

- **Conquista online:** salas públicas (migración `0013_conquest_public_rooms.sql`), presidente histórico, bots que se sublevan, sacar jugadores del lobby y ranking (migración `0014_conquest_online_results.sql`, `GET /api/conquest/online-leaderboard`). El resultado lo escribe el Durable Object al terminar y reintenta cada minuto si D1 falla. Las migraciones van antes que el Worker.
- **Balance del presidente online:** constantes en `multiplayer/incumbent.ts`; se mide con `npx tsx packages/game-engine/scripts/simulate-online-president.ts 200`.
- **Límite de pedidos por IP:** las sesiones de invitado pasaron de 10 a 100 por hora y por IP (`GUESTS_PER_IP_AND_HOUR` en `auth.ts`), con permiso del usuario. Better Auth no reinicia la cuenta hasta que pasa una ventana entera sin pedidos de esa IP. Con muchas personas detrás de la misma IP (redes móviles), `get-session` (100 en 10 s, sin cambios) y las sesiones de invitado todavía pueden responder 429 aunque nadie abuse. La web ya reintenta sola la sesión cada 11 s (`AuthProvider.tsx`); cambiar los límites es configuración de login y necesita permiso.
- **Pruebas de navegador:** al cambiar textos o botones de inicio, cuenta o partida, actualizar `apps/web/e2e/support/`. Correrlas dos veces seguidas ya no debería chocar con el límite de sesiones de invitado (100 por hora).

## 2026-12-22 — Botón de arrepentimiento

- Página `GET/POST /api/store/withdraw` (`routes/withdrawal.ts`, `withdrawalPage.ts`): email y número de orden; responde con un número de trámite `ARR-XXXXXXXX`. Pedirlo otra vez devuelve el mismo. Vale 10 días corridos sin contar el de la compra. Tabla `store_withdrawals` (migración 0011).
- **El reembolso lo hace una persona** desde Impultienda. El código sigue sirviendo hasta que llega el aviso de reembolso, que lo anula y da el pedido por cerrado.
- Aviso: `.github/workflows/withdrawals.yml` mira una vez por día `/api/store/withdrawals-pending` (solo dice sí o no) y abre o cierra un issue sin datos del comprador. GitHub apaga los flujos programados de un repo público tras 60 días sin actividad. Ver los pedidos: `npm run store:withdrawals --workspace=apps/api`.
- Se llega desde la tienda (HTML propio de Impultienda) y desde los términos del juego.

## 2026-12-22 — El mapa en el modo presidente y las cartas al lado del mapa en Conquista

- **Presidente clásico con mapa:** `presidentMap(game, cardId?)` (`conquest/presidentMap/`) dibuja la partida clásica como un `ConquestState` de solo lectura. No se guarda ni se juega: sale de la partida cada vez. Cada provincia lleva el color de quien ganaría hoy; `cardPlaces.ts` dice en qué provincia pasa cada carta.
- Panel en `apps/web/src/components/country-map/president/`. `usePresidentMap` espera a que se cierre el resumen del turno, muestra qué cambió y recién después marca la carta siguiente. También sale en la pantalla final.
- **Mapa compartido:** `features/conquest/map`, `map3d`, `palette.ts` y `MapLegend.tsx` pasaron a `components/country-map/`, porque una feature no puede importar otra. Las entradas viejas de este archivo nombran las rutas anteriores.
- **Cartas de Conquista:** desde 1024 px la carta va en la columna lateral (`CardFrame`, prop `docked`) y no tapa el mapa; en pantallas chicas sigue siendo un diálogo. `SettledCards` deja a la vista las ya respondidas. En línea siguen como diálogo que abre cada jugador.
- **Carta en el turno 1:** `ConquestOptions.openingCard`. Va en `ConquestSetupRecord` solo cuando es `true`, así las partidas anteriores se repiten igual y `CONQUEST_RULES` sigue en 3.

## 2026-12-22 — App móvil en Expo SDK 58 y TypeScript 6 en todo el repo

- `apps/mobile`: Expo 51 a 58, React Native 0.74 a 0.88, React 19.3.0 (exacto, lo pide el SDK), Reanimated 4 con `react-native-worklets`. Reemplaza los PR #121, #122 y #123 de Dependabot.
- Se fueron el reemplazo local de `expo-linking` y las excepciones de `metro.config.js`: ahora van las versiones propias del SDK. `splash` y los ids de AdMob pasaron a `plugins` en `app.json`.
- TypeScript 6 ya no incluye solo los `@types`: `apps/mobile/tsconfig.json` declara `"types": ["node"]`.
- Verificado: tipos, pruebas, paquetes de JavaScript de Android e iOS, `expo prebuild` de Android y `expo-doctor` 20/20. **No verificado:** compilar e instalar la app nativa (faltan NDK, SDK 37 y Gradle 9 en esta PC). Es el paso previo a publicar en una tienda.
- `expo-doctor` dentro de `.claude/worktrees/` marca duplicados falsos porque ve los `node_modules` de la carpeta principal; correrlo en un clon aparte.

## 2026-12-22 — Compra probada de punta a punta y datos de la cuenta que no llegaban

- **Falla corregida:** al abrir una pantalla con la sesión iniciada, `AuthProvider` borraba las consultas privadas que esa pantalla acababa de pedir. El perfil quedaba en «Cargando historial...» y quien había comprado Acceso Total veía los escenarios bloqueados. Ahora solo borra los datos de otra cuenta.
- `e2e/purchase.spec.ts`: evento de pago firmado como el de Impultienda, página de canje, código en el perfil, escenarios desbloqueados, reembolso y vuelta a bloquear. Usa un secreto al azar por corrida (`E2E_STORE_SECRET`). No cubre el cobro en MercadoPago ni la entrega del aviso desde la tienda real.

## 2026-12-22 — Mapa 3D: modelos nuevos, ciudades con suelo y nada flotando

- Modelos: `art/blender/map_models.py` + `mapkit/` (42 GLB, ~2,0 MB; antes 31, 2,1 MB). Cada GLB trae `extras.core` = índices de la versión liviana (`lightGeometry` en `models.ts`). `keep` pasó a `statehouse`; `infantry` se borró. Generar: `blender -b --factory-startup --python art/blender/map_models.py -- <salida> [modelo ...]`; lámina: `model_sheet.py`.
- Suelo: `ground.ts` (`groundAt`) da la altura y la normal de los triángulos que se dibujan. **Nada que se apoye en el mapa debe usar `terrainY`**: la malla corta las lomas y el objeto flota. `Instances` recalcula la altura cuando cambia el zoom; `provinceLift.ts` sube lo que no es hijo del bloque de la provincia; `nearestGround` trae a tierra firme lo que cae en el mar.
- Ciudades: `townPlan.ts` / `townLayout.ts` (grilla), `townGround.ts` (nivela el terreno), `groundMarks.ts` + `countryMarks.ts` (máscara de 1 texel por unidad de mapa con suelo urbano, rutas y patios; se pinta en `groundDetail.ts`, sin descarga). Sombras al pie: `shadow.ts`.
- Tests: `map3dGround.test.ts` compara cada objeto con un rayo contra la malla dibujada; `map3dTowns.test.ts` revisa que cada GLB apoye en y = 0.
- Los GLB no llevan versión en la URL: producción los sirve con `max-age=0, must-revalidate` y ETag.

## 2026-12-22 — Conquista: noticias nacionales con las cartas clásicas

- `conquest/newsCards.ts`: 27 cartas clásicas (`news_<id clásico>`) salen a quien no es presidente, con dos respuestas propias y en la provincia de la noticia. Las que nombran cosas recientes no salen en épocas anteriores a 2015. También en línea.
- Título y texto se copian de la carta clásica en `i18n/conquestNewsCards.ts`; la imagen, con `selectScene`.
- Suben `CONQUEST_RULES` a 3: las partidas empezadas antes siguen, pero no entran al ranking.
- Medido en 300 partidas: un fundador gana 29 % de sus candidaturas presidenciales (26 % sin noticias). Con las noticias, ningún partido pasa de 44 % de las presidencias en ninguna época (200 partidas por época, `simulate-politics.ts`).
- El escudo del partido viaja en `SyncedSave` por el motor común de guardado; `adopt` lo toma cuando la partida es la misma en los dos lados.

## 2026-12-22 — Clásico y carrera guardados en la cuenta

- D1: migración `0010_classic_cloud.sql` (`classic_saves`, una fila por cuenta, 32 KB, cascade). Clásico y carrera comparten la partida en curso (`useGameStore`), por eso hay una sola fila. API `GET/PUT/DELETE /api/classic/save`; `apps/api/src/cloudSave.ts` arma los handlers de Conquista y del clásico.
- El guardado es configuración + decisiones (`parseClassicSave` en el motor); el estado se rearma jugándolas de nuevo. El ranking no lo lee: `submit-run` no cambió.
- Web: motor de sincronización común en `apps/web/src/lib/cloudSave/` (`createCloudSync`, `decideSync`, `syncMark`, `saveApi`). Conquista lo usa desde `features/conquest/cloud/`; el clásico desde `stores/classicCloud.ts`. Diálogo y estado en `components/classic-cloud/`. Para empezar una partida desde la UI usar `startRun` / `routeAfterSignIn` (`stores/startRun.ts`), que esperan la partida de la cuenta.
- `signOut` guarda lo pendiente (espera 5 s como mucho), cierra la sesión y recién ahí limpia el navegador. El orden importa: limpiar con la sincronización conectada borra la copia de la cuenta.
- Analítica: `purchase_completed` sale al canjear un código en el perfil, con `entitlement` y `platform: 'code'`.
- Conquista también descarta la partida de otra cuenta al iniciar sesión en el mismo navegador; la que empieza un invitado pasa a quien inicie sesión después (`cloud/cloudSync.ts`).
- Tests: `classicSave`, `classicCloud` (API, integración con D1 real y web), `RunConflictDialog`, `redeemAnalytics` y `e2e/cloud-save.spec.ts` (dos navegadores). Despliegue: la migración va antes que el Worker (CI ya lo hace).

## 2026-12-22 — Conquista: cartas ilustradas desde el primer turno

- Toda carta de evento de Conquista (civil o presidente, solitario u online) se ve como las clásicas: categoría, ilustración y respuestas de color. `features/conquest/cardScenes.ts` elige la escena; `cardScenes.test.ts` falla si se agrega una carta sin escena.
- `IllustratedCard.tsx` es el armazón compartido con las leyes del presidente, que antes eran solo texto.

## 2026-12-22 — Conquista de un jugador: balance de épocas y faltantes

- **Reglas versión 2** (`CONQUEST_RULES` en `conquest/replay.ts`, guardada en `ConquestRecord.rules`). Todo cambio de números, cartas o reglas que altere una repetición tiene que subirla. El servidor responde 422 `Outdated rules` y la web muestra `cloud/OutdatedNotice.tsx`.
- **Balance** (`politics/mood.ts`, `scenarios.ts`): `TERM_WEAR` 4, voto económico (`economicVote`: estrés heredado menos actual × 0,4, tope ±6) y votos iniciales nuevos por época. Los números están en `docs/funcionalidad-actual.md` §9. El bot `sensible` ahora mira la economía: comparar con cifras viejas exige usar el mismo bot.
- **Acciones nuevas:** `economic_measure` con `raise_taxes` / `lower_taxes`, `leave_party` (`politics/leave.ts`), las especiales de laburante y delincuente, y `presidential_decision` con `concession` o `veto` (`conquest/lawSession.ts`; solo en solitario: el parser online las descarta).
- **Turnos 36 a 40 de una presidencia:** `conquest/nationalCards.ts` reemplaza campaña, debates y elección clásicos por una carta común. También vale online, igual que los votos por época y las cartas de oficio nuevas.
- **Emblema:** `parseEmblem` vive en el motor y lo usan web y API. Viaja dentro de `save.emblem`, sin migración. `mayTravel` en el almacenamiento local evita subir imágenes elegidas cuando se prometía no hacerlo; las páginas de privacidad se actualizaron.

## 2026-12-22 — Mapa: 3D de entrada y ciudades en 2D

- `loadMapViewMode`: sin elección guardada arranca en 3D si hay WebGL 2 sin render por software y sin ahorro de datos; si no, 2D. La elección guardada manda.
- 2D: `map/MapCities.tsx` + `map/cityLabels.ts` nombran capitales y ciudades (24 al inicio en teléfono, más al acercar; una capital le gana el lugar a una ciudad). Coordenadas de capitales en `map/capitals.ts`, compartidas con el 3D.
- Probado en un emulador Android 16 con Chrome 133 (GPU del equipo, no mide la potencia de un teléfono real): solitario, pellizco, 3D y una partida online en producción con dos personas y dos bots; al irse una persona, un bot siguió con su lugar.

## 2026-12-22 — Borrar la cuenta desde el perfil

- `DELETE /api/account` (`apps/api/src/routes/account.ts`): cuenta con contraseña → `proof` es la contraseña; cuenta de Google → `proof` es su email. Máximo 5 intentos por minuto. Borra la fila de `user`; el resto cae por `on delete cascade`. El test `deleteAccount.test.ts` falla si una tabla nueva con cascada no se agrega a la lista cubierta.
- `redeem_codes.redeemed_by` queda en `null`, así que el código se puede canjear de nuevo salvo que esté anulado. `store_orders` no se toca (pedido y hash del email).
- Web: `DeleteAccountPanel.tsx`; e2e en `auth.spec.ts`. Sin migración.

## 2026-12-22 — Conquista online: paridad con el modo de un jugador

- Motor (`conquest/multiplayer/`): el asiento juega las reglas solo sobre su `seatView` (`playSeat`); lo nacional corre **una vez por ronda** desde el asiento presidente o desde nadie (`playNation`, `nation.ts`). `ConquestMatch` suma `politics`, `siege`, `electionsFrom`; `ConquestSeat` suma `life`, `cells`, `politics`. `MATCH_ACTION_TYPES` tiene todas las acciones solo menos afiliarse y fundar. `projectConquestPlan` devuelve el estado después del plan, sin dados.
- Salas viejas: `migrateConquestMatch` se aplica al cargar el Durable Object (con test). Sin migración de D1 ni tag nuevo de DO.
- Privacidad (`privacy.ts`): de los rivales, `funds`/`heat`/`security`/`supplies` en 0 y sin vida, células, voto, partido ni cartas; las líneas privadas de la crónica solo le llegan a su dueño.
- API: `trade` en el lobby y comando `vote` (`POST /:code/vote` y socket).
- Web: `conquestPlay.ts` es el contexto que usan los botones y el mapa para dar órdenes; solo aplica al momento, online suma al plan (`useOnlineTurn.ts`). Los paneles son los del modo de un jugador.
- Balance: `npx tsx packages/game-engine/scripts/simulate-online-war.ts 600`. Con 20 turnos los bots casi nunca se levantan (≤ 0,01 por partida); en salas de guerra sin eventos el estilo agresivo gana 59 %, cerca del límite de 60 % del test. Pendiente: medir con personas.
- **Cartas de evento encendidas por defecto** en cada sala nueva (`apps/api/src/conquest/room.ts`); antes el anfitrión tenía que marcarlas y casi nadie las veía. Las salas ya creadas conservan su opción.
- **Sesión pisada por un invitado:** `ensureSession` (`apps/web/src/lib/runTicket.ts`) creaba una sesión anónima cuando `get-session` devolvía 429, encima de la cuenta iniciada, y el guardado empezaba a dar 403. Ahora un error de esa consulta no crea invitado.
- `npm run test:e2e --workspace=apps/web` completo puede fallar en `cloud-save.spec.ts` por el límite de pedidos de `get-session` (44 pruebas desde una sola dirección); sola, la prueba pasa. `e2e/server.ts` reusa `apps/web/dist`: usar `E2E_REBUILD=1` después de cambiar código.

## 2026-12-21 — Conquista: oficios (camino de vida además de la carrera política)

- Motor: `ConquestPath` (`none`, `worker`, `business`, `military`, `police`, `spy`, `criminal`) y en `ConquestPlayer` `path`, `rank` (0-5) y `heat` (0-100). Lógica en `packages/game-engine/src/conquest/paths.ts`. Las partidas guardadas antes de este cambio cargan con `withCareerDefaults` (el store web y `seatView` online).
- Acciones nuevas (1 acción cada una): `choose_path` (reinicia el rango), `work` (laburante +8 fondos; empresario −20 y +1 rango, con dividendos de rango×4 por turno; militar +2 fondos, +1 renombre; policía +2 fondos, +2 renombre, 50 % de ascenso; espía: primero el curso de la SIDE −15, después +4 y 40 %; delincuente +18, +2 renombre, +15 calor, 40 %), `invest` (empresario rango ≥ 1, −25 fondos, malestar −8, +2 al partido propio, +1 de confianza de mercados si sos presidente) y `spy_on` (espía rango ≥ 1, el partido del gobernador pierde 3, +5 calor). `invest`/`spy_on` exigen el alcance de `reachableProvinces`.
- Guerra: militar/policía con rango ≥ 2 comanda las tropas de su provincia (rango ≥ 4: también las vecinas en manos del Estado); el límite de tropas por movimiento es rango − 1, y gana el mayor entre cargo y rango. Un civil con partido y renombre ≥ 40 puede entrenar tropas en su provincia si la tienen rebeldes o la resistencia.
- El calor baja 3 por turno (`payOffice`). Cartas nuevas: `arrest` (peso 4 con calor ≥ 60), `promotion` (militar/policía rango ≥ 1) y `big_deal` (empresario rango ≥ 2). `ConquestEventChoice` suma `heat` y `rank`.
- Web: `PathPanel.tsx` en la barra de acciones (oficio, rango, calor, trabajar, elegir o cambiar de oficio); `invest`/`spy_on` y el entrenamiento rebelde en `ProvincePanel.tsx`. Online no tiene estas acciones (las acciones online siguen limitadas por `MATCH_ACTION_TYPES`).
- Tests: `conquestPaths.test.ts` (25) y 3 en `ConquestScreen.test.tsx`. Verificado: lint 0, type-check web + engine + api, engine 606 tests, web 1006, api 163, build web OK.

## 2026-12-21 — Conquista: balance de arranques por escenario

- Simulación determinista `packages/game-engine/src/conquest/simulation.ts` + script `npx tsx packages/game-engine/scripts/simulate-scenarios.ts [seeds]` (tabla por escenario). Bots: `passive` (responde carta de conquista con la opción 1 y la clásica con la primera / ley a votación) y `sensible` (militar donde más rinde, recaudar con fondos < 15, custodia con seguridad < 40; cartas de conquista por puntaje; carta clásica con lookahead de un turno a la aprobación). Mide si el presidente histórico sigue en el cargo tras la 1ª elección (turno 4) y, como civil (16 turnos), si llega a intendente / diputado.
- Ajustes: voto nacional de los 14 escenarios recalibrado (paridad electoral, no datos reales; p. ej. 2003 PJ 29 / UCR 26, 1989 UCR 56 / PJ 27); gobernador histórico +4 (antes +16, `SCENARIO_GOVERNOR_BONUS`) y, si queda detrás, se encuentra a mitad de camino con el líder (antes subía por todo el hueco); presidente de escenario con renombre 90 (arrastra todo el voto del partido); 1989 Alfonsín aliado con `provinciales`; swing electoral por cargo `ELECTION_SWING` (presidente ±10, resto ±6 como antes).
- Antes → después (200 seeds, % que retiene; pasivo / sensato): 1975 95/100 → 42/66 · 1982 100/100 → 33/86 · 1983 95/100 → 33/84 · 1989 0/0 → 32/50 · 1991 99/100 → 46/81 · 2001 0/0 → 36/46 · 2003 100/100 → 47/83 · 2008 100/100 → 46/79 · 2011 100/100 → 43/84 · 2018 9/53 → 36/70 · 2020 100/100 → 43/76 · 2022 100/100 → 43/80 · 2023 0/0 → 38/69 · 2024 0/5 → 36/68. Civil sensato: 100 % llega a intendente y 72-93 % a diputado en todos.
- 1982 sensato queda en 86 % (la Junta gobierna todas las provincias, el voto nacional casi no mueve el resultado). Las crisis 1989/2001 quedan en la mitad baja pero no son las más bajas en pasivo.
- Test `conquestScenarioBalance.test.ts` (24 seeds presidente, 8 civil; límites amplios, ~1,7 s). Verificado: lint 0, type-check engine + web, engine 558 tests, web 988.

## 2026-12-21 — Conquista online: presidencia con cartas clásicas y escenarios históricos

- Engine `conquest/multiplayer/presidency.ts`: `ConquestSeat.presidency` (mismo `ConquestPresidency` del solo; `seatView`/`absorbView` lo llevan y traen, así se reusan `syncPresidency`, `drawPresidentialCard`, `resolvePresidentialDecision`, `runNationalTurn`). Ronda: respuestas de evento, luego cartas presidenciales (respuesta válida del asiento; si no, IA para asientos `ai` o default), planes, turno nacional de cada presidente (antes del pago, como en el solo: aprobación mueve apoyo, bono +4, destitución `ousted` con razón en la crónica, `assassinated` mata), guerra, elecciones, y al final abrir/cerrar gobiernos y sacar la próxima carta. Default por timeout: opción 1 de la carta o «Mandar al Congreso». IA de reemplazo (`planPresidentialDecisionAi`): leyes al Congreso, si no la opción que deja aprobación + paz social más alta (simulada con `resolveTurn`). La respuesta no bloquea la ronda (igual que los eventos). `resolveConquestRound(match, plans, choices, decisions)`.
- Privacidad (`privacy.ts` `redactMatchFor`, usado por `apps/api/src/conquest/view.ts`): el dueño recibe su gobierno sin `seed` ni `id`; los demás `presidency: null` y `room.nations[seat] = { approval, inflation, since }`. La carta actual la calcula el servidor (`room.presidentialCard`, objeto `EventCard`), porque el cliente no puede derivarla sin seed. Sigue `seed: 0` del match.
- Escenarios online: `ConquestMatchOptions.scenarioId` (pinta la época con `createConquestGame`, `match.scenarioId`, `seatView` lo pasa así el HUD muestra el año y `scenarioEventBias` aplica). **Regla: online todos arrancan como civiles** (no hay un solo presidente histórico para varios jugadores; la presidencia se gana en elecciones). Slots dibujados por la época (1982: Junta sobre `libertarios`, `scenarioDrawnParties`) no se pueden elegir: al elegir el escenario se mueve a los miembros a un partido libre, el lobby devuelve 409 `party_unavailable` y `createConquestMatch` lo rechaza. Combinable con modo guerra y eventos.
- API: lobby `scenarioId` (id conocido o `null`, solo anfitrión, des-marca listos); el Worker consulta `userEntitlements` en D1 del usuario de la sesión al elegir (403 `scenario_locked`) y en cada `start` (los adjunta al comando; el DO re-chequea con `canPlayScenario`, nuevo en `entitlements.ts`). Sin migración: la consulta usa el índice `unique (user_id, entitlement)`. Comando `presidential` (`POST /:code/presidential` y socket), 422 `presidential:no_presidency|bad_decision`, 409 si ya cerró turno.
- Web: `RoomRules` con selector de época (reusa `ScenarioPicker` sin radios civil/presidente; bloqueados con `useEntitlements`), invitados lo ven en texto; partidos dibujados ocultos en el lobby. Partida: `PresidencyStrip` para el presidente, `OnlinePresidency` (panel + `PresidentialCardModal` con timer y «Decidir después», se abre tras contestar el evento), aprobación pública de otros presidentes en `SeatList`, crónica `ousted`. `PresidentialCardModal` ahora recibe `onDecide` (solo y online). i18n es+en `conquest.online.*`.
- Verificado: lint 0 errores, type-check engine/web/api, engine 543 (`conquestMultiplayerPresidency.test.ts`), web 993, api 163, `test:security` 15, build web, `wrangler deploy --dry-run`. No probado en navegador ni con `wrangler dev` (solo jsdom/tests de reducer y rutas). Sin nuevas DO ni migraciones; deploy normal.
- Pendiente: simulación de balance con presidencias online; si una carrera llega a debate/elección clásica (turno 36-40) la carta de debate se arma en servidor y se envía como objeto (sin probar, sin UI dedicada).

## 2026-12-20 — Conquista: presidencia con cartas clásicas y mazo de base

- Engine `conquest/presidency.ts`: al ser presidente (`syncPresidency`, tras las elecciones) `ConquestState.presidency = { game, cardId, since }` con un `GameState` clásico (`initGame('normal', seed)` sembrado desde el RNG de conquista); se borra al dejar el cargo. Cada turno se saca una carta clásica (`drawNextCard`, misma data y pipeline `resolveTurn`/`endTurn`). Acción `presidential_decision` (`{ choice }` o leyes `{ congress: 'vote' | 'withdraw' }`, Congreso con decisiones por defecto; no gasta acciones). `endConquestTurn` exige carta respondida, avanza el turno nacional y: aprobación mueve el apoyo del partido en todas las provincias (`(aprobación−50)/12`, ±3), aprobación ≥ 55 suma +4 a `turnPoints`; game over clásico = destitución (`log kind 'ousted'` con la razón, civil, −6 apoyo, −10 renombre); `assassinated` clásico mata al jugador; `term_complete` solo cierra el gobierno.
- Mazo de base: 8 cartas nuevas (`student_march`, `union_assembly`, `club_board`, `radio_interview`, `soup_kitchen`, `viral_clip`, `council_gossip`, `folk_festival`, `GRASSROOTS_CARD_IDS`) con peso 1,4 (civil) a 0,15 (presidente); i18n es/en. También salen online (mismo `drawConquestEvent`). Cambia las tiradas de partidas guardadas.
- Web: `EventCardComponent` + `CardParticles` movidos a `components/event-card/` (el consejo de gabinete pasa como prop `advice` desde `CardArea`). `features/conquest/presidency/`: `PresidencyStrip` (aprobación, inflación, paz social, mercados, reservas, bancas, efecto por turno) y `PresidentialCardModal` (carta clásica; leyes con Mandar al Congreso / Retirar). Fin de turno deshabilitado con carta pendiente; crónica muestra la destitución con el titular `gameover.<razón>.headline`.
- Online: aplicado el 2026-12-21 (ver arriba).
- Verificado: lint 0 errores, type-check engine + web, engine 465 tests (`conquestPresidency.test.ts`), web 981 (`PresidencyScreen.test.tsx`). Probado en navegador (vite dev del worktree) en desktop y 375 px: tira, carta, confirmación, bono +4. Pendiente: escenas `cri_*`/`law_*` sin swap de presidente pueden mostrar arte con presidentes reales; carreras presidenciales muy largas podrían llegar a debate/elección clásica (turno 36-40) sin UI dedicada.

## 2026-12-20 — Conquista: arrancar en un escenario histórico y como presidente

- Engine `conquest/scenarios.ts`: `CONQUEST_SCENARIOS` (una entrada por cada `ScenarioId`, 14): presidente de la época (nombre, partido, aliados), voto nacional por partido (partidos que no existían en 0; libertarios débiles antes de 2021, PRO 0 antes de 2003), gobernador por provincia, unrest extra y `eventBias` por carta. Datos aproximados y plausibles, no electorales. 1982: la Junta Militar se dibuja sobre el slot `libertarios` (`customParties`); un civil no puede afiliarse a un slot dibujado (`joinError` en `rules.ts`).
- `ConquestOptions.scenarioId` / `startAs: 'civilian' | 'president'`; `ConquestState.scenarioId` (opcional, saves viejos OK). `createConquestGame` pinta soporte de la época (+16 al gobernador histórico, que siempre lidera la provincia) y rechaza ids desconocidos. Con `president`: nombre histórico, su partido, `office: 'presidente'`, home CABA, `SCENARIO_PRESIDENT_START` (fondos 60, renombre 75, seguridad 70); mismas reglas de cargo (`top_office`, reelección cada 4 turnos, comanda todas las provincias en guerra). Sin escenario la partida es idéntica a antes (misma secuencia de RNG).
- `conquestYear(state)` (cada turno = medio año) y `scenarioEventBias(state, cardId)` (multiplicador, 1 por defecto). **Pendiente del agente de eventos:** multiplicar `card.weight(state)` por `scenarioEventBias` en `drawConquestEvent` (`events.ts`, no tocado aquí).
- Web: `ScenarioPicker.tsx` en `ConquestSetup` (select "Carrera libre — hoy" + escenarios por año, bloqueados con `hasEntitlement(entitlementRequired)` como el modo clásico; botón deshabilitado si está bloqueado), radios civil/presidente; como presidente se ocultan nombre y provincia. HUD muestra «1991 · La Convertibilidad». i18n es+en `conquest.setup.*`, `conquest.hud.era`.
- Balance (100 seeds, presidente pasivo hasta la 1ª elección): retiene 0 % en 1989, 2001, 2023, 2024; 14 % 2018; 86 % 1983; ~100 % en eras PJ. Refleja la historia pero las eras PJ son fáciles; ajustar si hace falta.
- Online: aplicado el 2026-12-21 (ver arriba), siempre como civiles.
- Verificado: lint 0, type-check engine+web, engine 520 tests (nuevo `conquestScenarios.test.ts`: 14 escenarios × civil/presidente, determinismo, 12 turnos con guerra), web 980, build web. Visto en navegador a 375 px (setup, bloqueados, radios); flujo presidente sólo por test (sin cuenta con entitlements).

## 2026-12-20 — Conquest map: realistic terrain (2D and 3D)

- Shared terrain model in `features/conquest/map/`: `geography.ts` (same projection as `scripts/build-conquest-map.mjs`; hand-traced low-detail neighbours Chile/Bolivia/Paraguay/Brasil/Uruguay/Perú, 11 rivers, place labels es/en), `elevation.ts` (procedural stylised relief: Andes crest table + sierras/plateaus + ridged noise; not survey data), `terrain.ts` (2-unit raster built once per session, ~70-150 ms: land mask by scanline, elevation with the Andes crest on the map's Chilean border, hillshade, coast distance; `sampleElevation`, `landAt`). No binary assets.
- 2D (`MapTerrain.tsx`, `terrainImages.ts`): sea floor (shelf + coastline glow) and neighbours under the provinces; translucent hillshade/snow, rivers and labels over them (pointer-events none); home/selection outlines redrawn on top. Images are blob PNGs from `OffscreenCanvas` after first paint (skipped in jsdom), fade in (none under reduced motion).
- 3D: provinces are terrain patches (`terrainMesh.ts` + bucketed Bowyer-Watson `delaunay.ts`, cliffs to -0.08) instead of population-height prisms; `provinceHeights` now returns ground height at each anchor. `relief.ts` patches standard materials with the hillshade/snow DataTexture. `Sea.tsx` shader (shelf, surf, swell at 20 fps; static with reduced motion), `Landscape.tsx` (neighbour landmass, draped borders and rivers, drei `Html` labels). drei `Grid` removed.
- Bundle (gzip): `ConquestMap3D` 259.9 → 262.0 kB, shared `conquest` chunk 25.0 → 30.5 kB, `conquest.css` 3.44 → 3.77 kB.
- Verified: lint, web type-check, web tests 983 (new `mapTerrain.test.ts`, updated `map3dGeometry.test.ts`), build; Playwright screenshots desktop 1366×900 and 375×812 (2D/3D, country and focus), no console errors besides the dev-only drei unmount warning. Real phone performance of the 3D mount (geometry ~0.2 s on desktop) untested.

## 2026-12-19 — Production verification of Conquest online and 3D (owner-approved)

- Production (`republica-en-llamas.ilandaniele.workers.dev`), with owner permission to create guest accounts: scripted 2-player online match with war mode on; leaving player handed to AI (`ai:true`), armies kept, match advanced to turn 5, seed hidden (0).
- Full scripted war + events check on production (19 checks) passed: host-only rules, bad party name 400, armies at home, PvP battle logged, private event cards, socket answers, default answer, live socket pushes.
- AI takeover also checked in a browser against local `wrangler dev` ("IA" badge, chronicle line). Leave logs `left`; `ai_takeover` is only for 2 missed rounds.
- 3D map checked on production at 375×812 with touch emulation (built-in browser): loads, drag rotates/pans, zoom works, no console errors. Also checked on the local Android emulator (Pixel AVD `focus_test`, Android 16, Chrome) against production: real touch events via Chrome DevTools (`Input.dispatchTouchEvent`) pinch-zoom and one-finger rotate the 3D map without scrolling the page (pinch zoom is quite sensitive); the map starts unobstructed; an online room created and played from the phone (second player scripted, left and was shown as "IA", turn advanced). A physical device is still untested. Synthetic two-finger touch pinch on the 3D canvas zooms; the 3D container has `touch-action: none`. On screens below 1024 px a new solo game no longer opens the province sheet over the map (`conquestStore.start`).
- Anonymous sign-in is limited to 10 per hour per IP (`auth.ts` customRules); scripted tests hit it quickly.

## 2026-12-19 — Conquista: mapa 3D sin amontonar, IA de reemplazo online, balance de guerra por simulación

- Base: rama `feat/conquest-online-war` (guerra online), fast-forward sobre `main`.
- Mapa 3D (`map3d/`): las tropas y el número de CABA van en un disco sobre el Río de la Plata con línea guía (`troopAnchor` en `geometry.ts`, `CapitalMarker`); Obelisco más chico. Etiquetas de tropas con colisión en pantalla (`labelLayout.ts` puro + `useTroopLabels.ts`): prioridad seleccionada > hover > provincias del jugador > más tropas, ocultas si se pisan, salen de pantalla o quedan detrás de la cámara; con zoom aparecen todas; fade 160 ms (sin fade con reduced motion). Click en el disco selecciona CABA. Tests `__tests__/map3dLabels.test.ts`. Capturas locales (no versionadas): `map3d-country.jpg`, `map3d-caba.jpg` en el scratchpad de la sesión. Pendiente: a zoom país el disco mide ~10 px (usar selector o zoom).
- IA de reemplazo (`conquest/multiplayer/ai.ts`, `round.ts`): quien abandona (`leaveConquestMatch`) o falta `MATCH_AFK_ROUNDS` rondas queda con `seat.ai = true`; la política `caretaker` (determinista, sin dados: seguridad, defensa contra rebeldes/extranjeros, entrenar donde hay presión, militar, recaudar) juega su partido y ejércitos y contesta sus cartas (`planEventChoiceAi`). Puntos congelados, nunca se postula; conserva el cargo hasta la próxima elección (también en salas sin guerra). Si el ausente (no el que abandonó) vuelve a mandar plan, recupera el asiento (`ai_return`). La partida termina antes solo si no queda ningún jugador humano en la sala (`isSeatPlayed`). Sin cambios de API/DO: `leave` y el auto-pase por timer ya llaman al engine. Web: estado «IA» en jugadores y posiciones finales, crónica `ai_takeover`/`ai_return` (i18n es+en).
- Balance guerra online: simulación determinista `conquest/multiplayer/simulation.ts` (bots `aggressive`, `builder`, `politician`, `passive`; 2-6 asientos, 20 turnos), script `npx tsx packages/game-engine/scripts/simulate-online-war.ts [partidas]` y test `conquestMultiplayerAi.test.ts` (150 partidas por modo, ningún estilo > 60%, pasivo 0%). Cambios de reglas (solo online con guerra): un ejército puede atacar y tomar una provincia estatal sin dueño que no comanda (guarnición local, +`MATCH_GARRISON_BONUS` = 1 a la defensa); cada elección suma `MATCH_HOLD_POINTS` = 3 por provincia conquistada (sin contar la propia). Constantes del modo solo sin tocar.
- Números (600 partidas, eventos on / off), victorias por estilo en partidas donde juega: antes aggressive 31/15 %, builder 25/15 %, politician 91/98 %, passive 0/0 %; después 50/47 %, 28/36 %, 52/48 %, 0/0 %. Siempre 20 rondas, 100 % dentro del límite, eliminados 0,6 % / 0 %, rebeldes/extranjeros nunca ganan (capital hostil al final 0,5 %), ventaja por asiento 0,89-1,17 (sin sesgo claro; el orden de acción ya se sortea por ronda).
- Verificado: lint 0 errores, type-check engine/web/api, engine 456, web 977, api 154, `test:security`, build web, `wrangler deploy --dry-run`. No probado en navegador el flujo online con IA.
- Pendiente: con bots los rebeldes casi no aparecen online (solo por cartas de líderes); evaluar si se quieren más amenazas compartidas. Balance con jugadores reales.

## 2026-12-18 — Art fixes with local tools (crops + Blender pipeline)

- Generic fallback scenes no longer show a real president: `int_imf`, `pol_scandal`, `eco_dollar_blue`, `pol_veto`, `int_war`, `int_conflicto_iran`, `guerra_nuke_threat`, `crisis_impeachment`, `arg_fmi_negocio` are crops of their own art (`art/blender/recompose.py`, reads sources from git `5aab812`, 1920×1080 kept). `event_malvinas_004` is cropped to the war-room table (no sinking ship). `int_conflicto_iran` smoke source moved to match.
- `cr_graves` (diorama, magnicidio / nuclear outcomes) is now a candle vigil rendered in Blender (`art/blender/render_pixel.py vigil --like cr_graves`); SVG fallback renamed `VigilFallback`. File name and size unchanged.
- `scripts/pixel_core.py`: quantize at full size, then most-frequent colour per cell (no BOX averaging); `scripts/pixel-art.py` uses it. Blender kit uses two-tone toon materials in STYLE-GUIDE colours plus 1-px outline.
- Contact sheet: `art/raw/art-fixes-2026-12-contact-sheet.png`. A Blender Malvinas memorial scene was rejected (flat, worse than the crop).
- Dedicated event scenes audited one by one (all 203 non-president 1920×1080 illustrations). 23 more crops via `recompose.py`, same names and size: Milei removed from `event_arg_009`, `con_001`, `con_002`, `con_005`, `con_006`, `scn_003`, `scn_005`, `eco_002`, `eco_003`, `eco_004`, `eco_006`, `geo_001`, `geo_003` (also Putin), `geo_004` (also Zelensky, Putin), `int_002`, `int_006`, `int_007`, `life_mkt_001`, `life_pop_001`, `life_res_001` (also Xi), `soc_005`; `event_malvinas_003` drops Galtieri and landing troops (jets and smoke only); `event_hist_mal_001` drops the armed landing (flag on the island hill). CFK stays in `con_001`/`con_005` (cards are about her). Contact sheet: `art/raw/art-fixes-2026-12-presidents-contact-sheet.png`.
- Not changed on purpose: `hist_*` scenes (scenario-gated, era presidents belong there, incl. `hist_lla_*`, `hist_iran_001`); `con_003` (CFK card). Scenes never displayed are left as-is: every `cri_*`, `law_*`, `session_law_*` card and `pol_003`, `pol_004`, `pol_007`, `int_001`, `int_004`, `int_005`, `arg_006`, `arg_007`, `new_006`, `geo_007`, `geo_008`, `malvinas_001` are swapped for the player's `president_<id>_<context>` scene (`presidentScenes.ts`), and `char_*` cards render the character portrait instead of the scene. If those swaps are ever removed, crop them too.
- `char_gobernadora` is correct as is: the `gobernadora` character is Axel Kicillof (`gameLoop.ts`, `char_gob_*` titles "KICILLOF …") and the portrait is only shown on those cards. Only the id and the stale comment in `events/characters.ts` ("Laura Peñaloza") are misleading. `eco_chain_002`/`soc_chain_003` mention a "Gobernadora Vidal" but have no `characterId`, so no portrait.

## 2026-12-18 — Inflation no longer a one-way ratchet

- `inflation.ts`: expectations act in both directions (no `gap > 0` guard). A choice whose scaled `inflationDelta + deficitDelta` is negative sets `disinflationAnchorTurns = 3` (optional `GameState` field); while anchored, fundamentals pull at half strength and upward expectations are off. Decremented in `applyInflation`.
- `fiscal.ts` (`applyDeficitDrift`): deficit above 30 shrinks 5% of the excess per turn, after inflation in `advanceTurn`.
- `gameLoop.ts`: inflation/deficit deltas scale by the difficulty multiplier in both directions on hard/crisis; easy still only softens rises.
- `shocks.ts`: disinflationary shocks `record_harvest`, `oil_price_drop`, `dollar_inflows` (es/en i18n + `shockLabel.ts`).
- `inflationSimulation.test.ts`: 5 seeds, 20 turns. Normal orthodox 12 → 6.8 (was 10.3), populist 12 → 30.3 (was 43.7); hard orthodox 22 → 13.0 vs populist 42.3 (was 17.9 vs 67.9); 1989 stays ≥ 80 for 4 turns. Rule changes alter replays of older saved runs.

## 2026-12-18 — Presidential security and attacks (expansion plan, phase 1 item 7)

- `packages/game-engine/src/security.ts`: `political.presidentialSecurity` (0-100, optional for old saves; read it with `presidentialSecurityOf`). Starts 75/65/55/45 by difficulty and decays each turn in `advanceTurn` when popularity < 30, crime > 50 or stability < 40. `ChoiceEffect.securityDelta` (negative deltas scale with difficulty).
- Cards in `events/presidentialSecurity.ts`, text in `i18n/security.ts`. New `EventCard` fields: `repeatable` (drawn again after the 6-turn cooldown), `maxSecurity`, `isAttack`. `sec_custodia` (security < 70) and `sec_gabinete_plan` (< 60) raise security for budget, popularity or credibility. `sec_threat_warning` appears when security < 25.
- Four fictional attacks (`sec_atentado_plaza|planta|cumbre|caravana`, minTurn 8). Weight × `attackWeightMultiplier` (low security, high crime). After the choice, `resolveAttack` uses security plus seeded jitter of ±5: 50 or more foils the attack, under 12 kills the president (`assassinated`), and anything between wounds the president. Death needs the warning card first; otherwise the result is wounded. Replays stay deterministic.
- Web: meter in `PoliticalSection` (`meter.presidentialSecurity`), attack headline in the turn transition, `assassinated` copy in `gameOverCopy.ts` and `getOutcomeMood.ts`. `trackGameOver` already sends the reason.

## 2026-12-18 — Art audit, style guide, free-tool regeneration attempt

- `art/STYLE-GUIDE.md`: audit findings plus one visual direction (palette, pixel density, outlines, framing per type, satire tone, no text, no literal tragedies) and prompt templates.
- `art/REGEN-PROMPTS-2026-12.md`: ready prompts with seeds for 10 scenarios, 18 portraits and the 40 most frequent scenes (by summed card weight).
- Free generators failed: anonymous Pollinations serves only `sana` (watermark, 1 image every 45 s, FLUX needs a key) and the FLUX.1-schnell HF Space ran out of anonymous quota after 3 images, all worse than current art. 0 images replaced; manifest unchanged. Details: `art/raw/GENERATION-REPORT-2026-12.md`.
- Pending (owner): approve a generator, then fix `int_imf`, `pol_scandal`, `eco_dollar_blue` (show Milei for every president) and `event_malvinas_004` first.

## 2026-12-18 — Realistic Congress (plan-expansion Fase 1, items 1-4)

- Engine `legislature.ts`: two chambers (Diputados 257/quorum 129, Senado 72/quorum 37). Bloc seats (oficialismo, independientes, oposición dialoguista, oposición dura) are derived proportionally from the existing 538-scale `CongressState` shares, so scenario/difficulty balance and every `governmentSeatsDelta` card keep working. `TOTAL_SEATS` is now only that share scale; majorities no longer use it.
- Per bloc: seeded absences that rise with low popularity/stability and open crises (oficialismo most), loyalty/defections (unpopular or `controversial` laws, weak president), soft opposition votes yes when you are popular. If the other blocs cannot reach quorum, the blocking bloc walks out (hard opposition on executive bills, oficialismo on opposition bills) and the session falls. Abstentions count as present and as no. Legacy `calculateVote` and its tests removed (logic folded in).
- Law cards: optional `law` profile (`majority` simple/absolute/twoThirds, `topic` penal/tributaria/electoral forbids DNU, `controversial`, `initiative`, `origin` chamber). Executive laws gain a shared 4th choice (withdraw, `LAW_CHOICE.withdrawn`). New: `law_009` (constitutional reform, two thirds), `opp_law_001`/`opp_law_002` (opposition bills: `OPPOSITION_LAW_CHOICE` enacted/vetoed/rejected).
- `CongressDecisions` adds `withdraw?` and `response?` (`promulgate`/`veto`/`consulta`); `resolveCongressSession(state, card, decisions)` now takes the card. Veto override needs two thirds of present in both chambers (seeded). Consulta popular after a defeat: stability cost, win chance from popularity; a win stores `congress.consultaBonus` and the law is forced next turn with +15 votes; a loss costs popularity. Old replays without the new fields still validate (defaults: push, promulgate).
- i18n in `packages/game-engine/src/i18n/congress.ts` (es + en): `event.<id>.explain` for every law, new cards, `congress.*` UI strings and `effect.*` labels. Web: briefing (Qué cambia + pass/fail preview + chamber composition), withdraw/DNU-forbidden, per-chamber hemicycle (257 and 72 dots) with tabs, results table (presentes, ausentes, sí, no, abstenciones, quórum, umbral), veto/consulta panel.
- Verified: lint 0 errors, type-check web + engine, engine 344 tests, web 929, api 121, `test:security`. Not verified in a browser. SwingPanel and the negotiation action texts are still Spanish-only data (pre-existing).

## 2026-12-18 — Conquest 3D map (optional view)

- Deps (owner approved, apps/web only): `three@^0.187.0`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9`, dev `@types/three@^0.187.0`.
- `features/conquest/map/ConquestMapView.tsx` wraps the map: 2D/3D toggle (`MapViewToggle`), choice saved in `localStorage` key `conquest.mapView.v1` (default 2D everywhere, so phones start in 2D), WebGL 2 probe (`mapViewMode.ts`) disables 3D when missing, `Map3DBoundary` falls back to 2D if the chunk or WebGL context fails. The 3D view is `React.lazy` (`map3d/ConquestMap3D.tsx`), prefetched on hover/focus of the 3D button.
- `map3d/`: provinces extruded from the SVG paths (`geometry.ts`, height by population weight), party colors from `palette.ts` (UCR keeps stripes via a canvas texture), selected province lifts and glows gold, home/player provinces outlined, hover only on fine pointers. War mode: low-poly pawns (instanced, max 6) plus exact troop badge per province, arcs that draw in for recent battles and possible moves (`map/warMarks.ts` shared with the 2D overlay). Obelisco marks CABA. OrbitControls with distance/polar/pan limits, click or picker flies the camera to the province; `prefers-reduced-motion` snaps instead. `frameloop="demand"`, hand-made geometries/materials disposed on unmount. Keyboard path: the province picker (also shown in 3D) and the 2D map.
- Bundle: 3D chunk `ConquestMap3D-*.js` 972 kB (259 kB gzip), not referenced by `index.html`; `ConquestScreen` chunk 80.8 kB. A `vendor-three` codeSplitting group was tried and dropped: rolldown pulled shared deps (`use-sync-external-store`) into it and the main bundle preloaded it.
- Verified: lint, type-check web + engine, engine 398 tests, web 952 (new `ConquestMapView.test.tsx`, `map3dGeometry.test.ts`), build. Checked in a browser (dev and `vite preview`): desktop and 375px, selection fly-to, move arcs, capital marker, 2D default with no three.js request. Real-device touch orbit/pinch not tested.

## 2026-12-18 — Conquista online: modo guerra, cartas de evento y partido propio

- Engine `conquest/multiplayer/`: opciones de sala `warMode` y `events` (solo anfitrión). Guerra (`war.ts`): `match.war.holders` (provincia -> asiento); cada jugador arranca con el ejército de su provincia (provincias distintas, error `same_home`); acciones `train_troops`, `develop_supplies`, `move_troops` en el plan de 2; batallas PvP y contra rebeldes/extranjeros con `resolveBattle`/`hostileTurn` del solo, en orden sembrado; golpe -> resistencia, restauración al recuperar la capital, eliminación sin provincias. La validación de planes corre con seed 0 y sin tirar dados (no filtra resultados). Eventos (`events.ts`): carta por jugador al cierre de ronda (`drawConquestEvent` del solo), respuesta antes del cierre, sin respuesta = opción B si alcanza (si no, A); golpe y atentado usan reglas multijugador. Partido propio: reemplaza el slot IA del jugador (`customParties`), nombre 2-24 chars `[letras números espacio .,'&-]`, color de `PLAYER_PARTY_COLORS`, sin duplicados (NFKC), cuesta 30, bonus del solo (`foundedOwnParty`). Tests `conquestMultiplayerWar.test.ts` (23).
- API `ConquestRoom`: lobby acepta `warMode`, `events` (403 `not_host`; cambiar reglas des-marca listos) y `founded` (409 `party_name_taken`/`color_taken`); comando `event` (socket y `POST .../event`, mismo rate limit `conquest-command`), 409 si ya cerró turno, 422 `event:no_event`; la respuesta se revalida contra el plan guardado. Vista redactada: seed 0, cartas y respuesta de otros jugadores en null. Sin migración D1 ni DO nueva.
- Web `features/conquest/online/`: `RoomRules`, `FoundParty`, `OnlineEvent` (tarjeta + modal con timer, "Decidir después"), `TurnTimer`; órdenes de guerra en `PlanPanel` (reusa `MoveTroops` extraído de `ProvincePanel`); mapa con ejércitos de otros jugadores (borde por color); crónica con batallas/eventos/levantamientos. i18n es+en `conquest.online.*`.
- Verificado: lint 0, type-check engine/web/api, tests engine 445, web 967, api 153, `test:security` 15, build web, `wrangler deploy --dry-run`. E2E local `wrangler dev` 2 jugadores (script HTTP+WebSocket + navegador): lobby, reglas, partido propio, batalla PvP, cartas privadas, respuesta por socket y por default; sin errores de consola.
- Pendiente: balance de guerra online con partidas reales (IA de reemplazo y simulación hechas el 2026-12-19).

## 2026-12-18 — Modo Conquista online (2-6 jugadores, Durable Objects)

- Engine `conquest/multiplayer/`: `createConquestMatch(seed, { seats, turnLimit })` (8-40 turnos, default 20), `conquestPlanError`, `resolveConquestRound(match, plans)`, `isRoundReady`, `leaveConquestMatch`, `seatView` (proyecta un asiento al `ConquestState` solo, así se reusan reglas, acciones, mapa y HUD). Cada jugador tiene un partido IA distinto (elegido en el lobby), carrera, fondos, seguridad y 2 acciones por ronda. Planes simultáneos: se aplican slot por slot en orden sembrado; acciones inválidas al ejecutarse se saltean y se loguean. Elecciones: cada jugador contra los partidos IA y los demás; presidencia/gobernación/intendencia de un solo titular (gana el mayor %), concejal/diputado proporcionales. Atentados si la seguridad < 15 en cargo. Sin plan = pasa; tras 2 rondas ausente deja de bloquear. Gana el mayor puntaje al límite (empates comparten). Modo guerra, eventos y partido propio online: ver sección siguiente (arriba). Tests: `conquestMultiplayer.test.ts`. Tipos compartidos `ConquestRoomView`/`ConquestRoomMessage`.
- API: Durable Object `ConquestRoom` (`apps/api/src/conquest/`, SQLite-backed, clave `room`). Rutas `routes/conquestRooms.ts`: `POST /api/conquest/rooms`, `GET /:code`, `GET /:code/ws`, `POST /:code/{join,leave,lobby,start,actions,end-turn}`. Código de sala de 10 caracteres (50 bits, alfabeto sin ambiguos) = nombre del DO; no hay tabla D1 ni migración. El Worker valida sesión Better Auth (invitados permitidos), Origin (también en el upgrade WS), tamaño (2 KB), esquema, límites por usuario (`conquest-create` 5/min, `conquest-join` 20/min, `conquest-command` 60/min) y por IP (bucket `conquest-rooms`), y pasa al DO solo el user id de la sesión (sobrescribe `X-Conquest-User`). El DO chequea membresía, aplica todo con el engine, oculta seed, user ids y planes ajenos, limita sockets (2/usuario, 16/sala) y mensajes (20/10 s, cierra a 60), responde `ping` sin despertar (auto-response), auto-pasa con alarm al vencer el turno y borra salas en lobby tras 2 h o terminadas tras 1 h. Tests: `conquestRooms.test.ts` (reducer, DO con ctx falso, rutas).
- Web: `/conquista/online` (`features/conquest/online/`, link desde `ConquestSetup`). Entrada (nombre, crear con jugadores/tiempo/turnos, unirse por código o `?code=`), lobby (copiar/compartir invitación, partido y provincia, listo, start del anfitrión), partida (HUD y mapa del modo solo vía `seatView`, plan de 2 acciones validado por el engine, timer con offset de reloj del servidor, jugadores con estado/puntos, crónica, posiciones finales). Socket con reconexión exponencial (máx 15 s), chequeo HTTP cada 3 fallos, reanuda la sala guardada (`conquest.online.room`). i18n `conquest.online.*` en `i18n/conquestOnline.ts`. Tests `online/__tests__/OnlineScreen.test.tsx`.
- Verificado: lint, type-check engine/web/api, engine 422, web 951, api 145, `test:security`, build web, `wrangler deploy --dry-run` (binding `CONQUEST_ROOMS`), y e2e local con `wrangler dev` (crear, unirse por curl, lobby en vivo, start, plan, fin de ronda). No probado en remoto.
- **Deploy (dueño):** requiere `wrangler deploy` (CI en push a main ya lo hace). La migración DO `v1-conquest-rooms` (`new_sqlite_classes`) en `wrangler.jsonc` se aplica sola con ese deploy; es append-only, nunca editar un tag aplicado. No hay migración D1 nueva. Sin secretos nuevos. Costos: DO con SQLite entra en el plan Free de Workers (límites diarios de requests/duración de DO y 5 GB de storage); con hibernación las salas inactivas no cobran duración, pero cada mensaje WS y cada alarm cuenta como request. Revisar el uso en el dashboard tras el lanzamiento; en Paid se factura por request y GB-s.
- Pendiente: chat, reconexión verificada en móviles reales, prueba de carga de salas.

## 2026-12-18 — Modo Conquista v1 (single player, `/conquista`)

- Engine: `packages/game-engine/src/conquest/` (pure, seeded via `stepRng`, replayable). API `createConquestGame(seed, options)`, `applyConquestAction`, `endConquestTurn`; invalid actions return the same state and `conquestActionError` explains why. 24 provinces with support %, unrest, governor, force, troops. Career civil → concejal → intendente → diputado → gobernador → presidente via elections every 4 turns; points only while in office. Security below 15 makes assassination cards lethal (60%). War mode (opt-in): train troops, supplies, move armies, d10 battles, rebels/foreign AI, coups put the player in resistance until the capital is retaken. 30 tests in `conquest.test.ts`.
- Map: `scripts/build-conquest-map.mjs` derives `apps/web/src/assets/argentina-conquest-map.json` (simplified SVG paths) and `conquest/adjacency.ts` from the IGN GeoJSON. Rerun after changing the geometry.
- Web: `apps/web/src/features/conquest/` (store saved to `localStorage` key `conquest.save.v1`, never sent to the leaderboard; SVG map with wheel/drag/pinch zoom and keyboard-focusable provinces, side panel / bottom sheet under 1024px, HUD, action bar, event modal, war overlay, legend, two-step abandon). Route `/conquista` lazy in `routes.ts`, button in `HomeScreen`. i18n keys `conquest.*` in `i18n/conquest.ts`. UI tests in `features/conquest/__tests__/ConquestScreen.test.tsx`.
- Later: multiplayer (Durable Objects), smarter AI, more cards, art.
- Later: 3D map (needs Three.js approval), smarter AI, more cards, art.

## 2026-12-09 — Crisis card art pack and GPT prompts

- `art/crisis-art-pack.json` + `art/CRISIS-ART-PACK.md`: 25 scene specs for crisis cards without hand-made art. `CRISIS_ART` in `dedicatedArt.ts` wires them; each card keeps fallback art until its `event_<id>` is in the manifest (`crisisArt.test.ts`).
- `scripts/pixel-art.py` reads the new pack and now center-crops scenes to the grid aspect (`ImageOps.fit`), so 3:2 GPT images no longer get squashed.
- `art/GPT-PROMPTS-PENDIENTES.md`: 30 ready-to-paste prompts (5 El Cepo + 25 crisis). Pending: user generates images into `art/raw/`, then run the import.

## 2026-12-10 — Impultienda automatic code delivery

- Store: https://republica-en-llamas.impultienda.ar (single product, Acceso Total). Web links to it via `apps/web/src/lib/store.ts` (`RedeemCodeForm`, `PaywallModal`).
- `POST /api/webhooks/impultienda` (`routes/store.ts`, `impultienda.ts`): verifies `X-Impultienda-Signature` (HMAC-SHA256 of `${timestamp}.${body}`, 300 s window). `order.approved` issues one `full_access` code (batch `impultienda`); `order.refunded` / `order.chargeback` revoke it and the entitlement it granted. `TEST-` / `test: true` orders are ignored. Impultienda webhooks are account-wide (Focus Tycoon and Lanzador stores share them), so orders without `GAME_PRODUCT_ID` in `items[].product_id` are ignored.
- The code is derived (`HMAC(IMPULTIENDA_WEBHOOK_SECRET, "order:<id>")`), never stored in clear. **Rotating the secret makes old orders unclaimable** through the claim page (already redeemed codes keep working).
- Buyers get their code at `GET/POST /api/store/claim` (email + order number, 10/min per IP). Migration `0007_store_orders.sql` adds `store_orders` and `redeem_codes.revoked_at`.
- Store configured (2026-12-10): price USD 5.99 in a multi-currency store (Argentine buyers see about AR$ 9.690), custom-HTML landing without fake urgency, AI bonuses/upsells deleted, checkout buyers bar off, guarantee 10 days, product delivery = external link to `/api/store/claim`, webhook endpoint scoped to the store (approved/refunded/chargeback). Production redeem verified with a fictitious test account using the last row of `full-access-1.csv` (now spent); second redeem rejected.
- Setup finished (2026-12-18): webhook secret set (test event returns 200 `{"ok":true,"test":true}`), MercadoPago and Impul Pay connected. Switching to multi-currency read the old price 9900 as USD (checkout showed AR$ 16M); the product price is now 5.99. End-to-end check: signed "real sale" simulation from the Impultienda test panel (order `#999999`, fictitious email) returned `issued`, the claim page showed the code, a fresh fictitious account redeemed it (`full_access`), second redeem rejected. Impultienda coupons cap at 90%. Owner only: cancel the Plan Max trial before it auto-charges if unwanted. Steps in `docs/guia-venta-impultienda.md`.

## 2026-12-10 — First code batch, crisis art complete

- Remote D1: batch `full-access-1` loaded (500 `full_access` codes, all unused). The CSV lives only in local `codes/` (gitignored); losing it means generating a new batch.
- Art: GPT lote 01 (#132: `scenario_cepo_2011`, `event_hist_cepo_001..004`, `event_cri_social_002..003`, `event_cri_legis_001`) and lote 02 (#133: the other 22 crisis cards) imported. Every entry in `art/GPT-PROMPTS-PENDIENTES.md` now has art. The importer re-renders old portraits with the new crop; those changes were reverted both times.
- `docs/guia-venta-impultienda.md`: step-by-step Impultienda setup (product, CSV upload, post-purchase message, redeem test) plus Codex/GPT prompts.
- Pending (user): create the Impultienda product, back up the CSV, test one redeem and pull that code from stock. Then add a "Comprar" link once the store URL exists; webhook delivery only if Impultienda supports it.

## 2026-12-09 — Redeem codes for Impultienda sales

- User chose Impultienda only (no Whop). Built option A from `docs/que-es-republica-en-llamas.md` section 11: one-time codes sold as digital products.
- Migration `0006_redeem_codes.sql` (`code_hash` PK = SHA-256 of normalized code, `batch` index). `POST /api/redeem` (`routes/redeem.ts`): registered account only, rate limit `redeem: 5/min`, one D1 batch claims the code and grants the entitlement; refuses (code stays unused) if the player already owns it or `full_access`. Tests: `redeem.test.ts`.
- Code format `RLL-XXXX-XXXX-XXXX` (32-char alphabet, 60 bits) in `src/redeemCode.ts`. Generator: `npm run codes --workspace=apps/api -- <entitlement> <count> <batch>` writes `codes/<batch>.csv` (upload to Impultienda) and `codes/<batch>.sql` (load with `wrangler d1 execute republica-en-llamas --remote --file codes/<batch>.sql`). `/codes/` is gitignored: codes are secret.
- Web: `RedeemCodeForm` in Profile; invalidates the entitlements query on success.
- Stripe checkout untouched. Pending: Impultienda store URL for a "Comprar" link, product setup in Impultienda, first code batch load and migration deploy: done 2026-12-10.

## 2026-12-09 — Scenario El Cepo (2011-2015)

- New `ScenarioId` `cepo_2011` (`mode_historical`): Cristina Fernández de Kirchner's second term. Config, calendar (Nov 2011, 2 turns/month), arc, shocks `shock_cepo_restriccion` and `shock_cepo_buitres`, per-turn mechanic in `gameLoop.ts` (reserves -1, inflation +0.5), relations override in `world/index.ts`, 4 cards `hist_cepo_001..004` (currency controls, YPF, media law, Griesa ruling), es/en texts.
- Web: `SCENARIO_IMAGES.cepo_2011 = 'eco_reserves'` (existing art), `ERA_ACCENT` blue. Art specs for `scenario_cepo_2011` and the 4 cards added to `art/historical-art-pack.json` and `HISTORICAL-ART-PACK.md` (not generated; paid, ask first). `historicalArt.test.ts` now expects 38 historical cards.
- Docs: product overview lists 14 scenarios.

## 2026-12-08 — Product overview doc

- Added `docs/que-es-republica-en-llamas.md` (Spanish): what the app is, modes, detailed mechanics, monetization, audience, target countries and pre-sale risks. Docs only; no code changes.
- Same day: usage guide moved to its own file `docs/instructivo-republica-en-llamas.md`; product doc keeps post-purchase upsell ideas (§10) and an Impultienda checkout proposal with activation codes or webhook (§11). Proposal only: no `/api/redeem`, codes table or webhook exist yet.

## 2026-12-02 — vitest 5 (web, engine)

- `vitest` and `@vitest/coverage-v8` 5.1.2 in `apps/web` and `packages/game-engine`. `apps/api` stays on vitest 4: `@cloudflare/vitest-pool-workers` 0.23.0 (latest) peers `vitest ^4.1.0`. Move api when the pool supports 5.
- Two vitest majors hoist as: root `vitest` 4 (api), nested 5 in web/engine. Root `@testing-library/jest-dom/vitest` imports root vitest 4, which broke `rejects.toThrow` in web. `apps/web/src/test/setup.ts` now calls `expect.extend(matchers)` with web's own vitest; types in `apps/web/src/test/jestDomMatchers.ts`.
- Verified: lint, type-check x3, tests 334/833/108, `test:coverage`, `test:security`, `verify:content`, build, E2E 28/28.

## 2026-12-02 — Dependabot review

- Merged #111 (15 minor/patch: vite, wrangler, better-auth, eslint, react-query, i18next, posthog-js...) after full local verify incl. E2E 28/28; merged #112 (`@babel/core` patch, mobile). Both deployed; `/api/health` ok.
- Closed #113 (`react-native-safe-area-context` 5) and #114 (`posthog-react-native` 4): Expo SDK 51 pins the old majors; do with an Expo migration.
- Closed #115 (`@vitest/coverage-v8` 5): needs vitest 5, otherwise `npm run test:coverage` fails. CI does not run coverage, so it would have merged green.

## 2026-11-30 — Economic crisis cards

- `events/crisis/economic.ts` exports `ECONOMIC_CRISIS_CARDS`, spread at the end of `CRISIS_CARDS`. 8 `debtCrisis` (`cri_debt_004`..`011`: default, holdouts seize a frigate, debt swap, megacanje fees, cepo, bank run, country risk, provincial bonds) and 8 `hyperinflationSpiral` (`cri_hyper_004`..`011`: daily repricing, quasi-currencies, looting, dollarization bill, new currency, price ceilings, barter clubs, wage indexation). Previously each crisis had 3 cards.
- i18n es/en; `__tests__/economicCrisisCards.test.ts` checks counts, ALL_CARDS inclusion, unique ids, 4 choices and keys. A one-off script confirmed no choice dominates another.
- Verified: lint 0, type-check engine/web/api, tests engine 334 / web 833 / api 108, security 15, verify:content 1640 cards, build. E2E first blocked locally (wrangler runtime crashed on start, also on main, while workerd processes from other sessions were running); rerun on 2026-12-01 on main 8424c8a with none running: 28 passed. CI does not run E2E.

## 2026-11-30 — playtestFlow flake

- `playtestFlow.test.tsx` had many `findBy*`/`waitFor` calls on the Testing Library 1 s default after lazy-route transitions, and the debate test ran on the vitest 5 s default. Under full-suite load they could time out.
- File now calls `configure({ asyncUtilTimeout: 10000 })` and sets `{ timeout: 30000 }` on the `describe`; per-call and per-test timeouts removed.
- Verified: lint 0, web type-check, web suite 833 passed in 5 full runs (2 of them with engine and api suites running in parallel). Original failure could not be reproduced locally, so stability is evidence, not proof.

## 2026-11-29 — Collapsible card lists

- `WorldCardList` uses native `<details>`/`<summary>`, collapsed by default, with unlocked/total count in the summary.
- Verified: lint 0, type-check, tests engine 328 / web 833 / api 108, security, verify:content, build, E2E 28. `playtestFlow.test.tsx` timed out once under full-suite load, passed alone and on rerun.

## 2026-11-29 — War cards in the diplomacy panel

- `events/worldCardStatus.ts` (renamed from `diplomaticCards.ts`): `diplomaticCardStatus` and `warCardStatus` return `WorldCardStatus[]`. War list = `worldWarExtra` cards gated by `war`/`noWar`.
- Web `WorldCardList` (renamed from `DiplomaticCardList`) takes `title` and `statuses`; `DiplomacyBlock` renders diplomatic and war lists.
- Verified: lint 0, type-check, tests engine 328 / web 832 / api 108, security, verify:content, build, E2E 28.

## 2026-11-29 — Diplomatic cards in the diplomacy panel

- Engine `diplomaticCardStatus(world)` (`events/diplomaticCards.ts`): neighbor and war-extra cards gated by `ally:`/`hostile:`/`deal:` with `unlocked` flag.
- Web `DiplomacyBlock` now lists Chile, Uruguay, Paraguay and Bolivia, plus `DiplomaticCardList` (🔒/✓, card title, requirement).
- Verified: lint 0, type-check, tests engine 327 / web 831 / api 108, security, verify:content, build, E2E 28.

## 2026-11-29 — More war and neighbor cards

- New `WorldCondition`: `ally:<country>` (relation >= `ALLY_RELATION` 40) and `hostile:<country>` (<= `HOSTILE_RELATION` -40). `meetsWorldCondition` uses flag and keyed handler maps.
- New `WorldEffect.warProgressDelta` via `shiftWarProgress` (clamped -100..100, no-op without war).
- 13 war cards in `events/worldWarExtra.ts` (`guerra_*`: arms deals, Vatican/UN mediation, bonds, propaganda, blockade, sanctions, spies, UN mission and US coalition). 15 neighbor cards in `events/worldNeighbors.ts` (`vecinos_*`: Mercosur, Hielos Continentales, papeleras, triple frontera, Bolivia, Brazil, Yacyretá, Andean tunnel, Copa América). es/en complete.
- Verified: lint 0, type-check engine/web/api, tests engine 326 / web 830 / api 108, security, verify:content (1624 cards), web build, E2E 28.

## 2026-11-29 — World simulation (pandemic, war, crime, diplomacy, provinces)

- Engine `packages/game-engine/src/world/`: `GameState.world` (optional; old saves rebuilt by `createWorld`). Ticked each turn in `advanceTurn` via `tickWorld` (diplomacy, pandemic, war, crime, provinces), seeded RNG `seed + turn * 31`.
- Pandemic: policies lockdown / targeted / open / chaos change spread, deaths, GDP, deficit, fatigue and crime. Hospital overload raises fatality. Vaccine deal (one per run, any country). One outbreak per run. `pandemia_2020` starts in lockdown and replaces its old `SCENARIO_MECHANICS`.
- War: fronts malvinas / foreign, troops in thousands, progress -100..100, soldier deaths and injuries, deficit and reserve cost. `malvinas_1982` starts the war. `guerra_001_a` starts a foreign mission.
- Crime 0-100 drifts with unemployment, poverty and pandemic chaos; counts deaths and injuries. Provinces (6) have unrest with local pressure; cases per province via `provinceCases`.
- Diplomacy: 13 countries in 3 blocs (west, neighbors, east). Trade deals pay reserves, GDP and confidence each turn and hurt rival blocs. `dominantBloc` for alignment.
- Cards: `ChoiceEffect.world` (`WorldEffect`) and `EventCard.requiredWorld` (`WorldCondition`). 37 cards in `events/worldPandemic.ts`, `worldWar.ts`, `worldDiplomacy.ts`, `worldSecurity.ts`. Law cards must not use `world` effects (`mergeEffects` is numeric only, see `NumericEffectKey`).
- Web: `features/game/variables/world/WorldSection.tsx` (population counters, crime meter, pandemic block, war block, diplomacy block) under Congress in `VariablesPanel`.
- Verification (local): lint 0 errors 0 warnings, type-check engine/web/api, tests engine 324, web 834, api 108, test:security, verify:content, web build, E2E 28. Balance notes in the world tests; tune in `world/constants.ts`.

## 2026-11-28 — Kicillof and Grabois art regenerated

- The 18 images in `art/new-candidates.json` were regenerated with Codex and reimported (same ids, manifest unchanged). Raw PNGs now sit in `art/raw/`, so `pixel-art.py import` no longer reports them as missing. `cr_president_kicillof` lost its black background and is transparent now; both sprites have no magenta pixels.

## 2026-11-27 — Historical art pack (done)

- Idea 8 (dedicated art). Paid generation not approved yet: Higgsfield balance 0.5 credits; quote GPT Image 2 low 0.5/image (~19 for all), medium 1.25, Nano Banana 2 1.5. Codex path (`art/README.md`) costs nothing extra.
- `art/historical-art-pack.json` + `art/HISTORICAL-ART-PACK.md`: 38 prompts, covers `scenario_<scenarioId>` for primavera_1983, crisis_campo_2008, corrida_2018, pandemia_2020 and `event_<hist card id>` for the 34 `hist_*` cards. No real politician names. `scripts/pixel-art.py` loads the pack.
- Web: `event-scenes/dedicatedArt.ts` (`HISTORICAL_ART` built from `ALL_CARDS`, `DEDICATED_ART` = `EVENT_ART` + historical) used by `selectScene`, `scenes.ts`, `RasterSceneEffects`. `scenarioImage(id)` in `scenarioImages.ts` prefers `scenario_<id>` once it is in the manifest. Until import, every card and cover keeps its current art.
- All 38 images imported (31 generated with Codex on 2026-11-27, 7 already in main). Every `hist_*` card and the 4 scenario covers now use dedicated art. `extraScenes.test.tsx` checks covers through `scenarioImage(id)`.

## 2026-11-27 — Sound and haptics

- Branch `feat/sound-haptics`. The `SoundProvider` cues were defined but never called. `useSoundCue(cue, trigger?)` (`hooks/useSounds.ts`) now plays them: card flip on each new card (`GameScreen`), crisis alert when `CrisisScreen` opens, victory or game-over jingle on `GameOverScreen`.
- Each cue also vibrates through `lib/haptics.ts` (`navigator.vibrate`, no-op where unsupported, e.g. iOS Safari). New preference `haptics` (default on) in `preferencesStore`, toggle "Vibración en el celular" in accessibility settings; vibration is independent of the mute button.

## 2026-11-27 — Timed crisis cards

- Branch `feat/timed-crisis-cards`. `isTimedTurn(card, isCrisisExpress, difficulty)` in `lib/crisisExpress.ts`: Crisis Express times every card (unchanged); normal and hard runs now also time `crisis` category cards (easy never). Same 45 s / 90 s with extended time.
- `useCrisisCountdown` takes the card and returns `null` on untimed turns; `GameHeader` shows the timer whenever it is not null, labelled "🔥 CRISIS" outside Express. Running out commits the existing `timeout` decision (worst choice plus penalty), which the server already replays for any mode, so no API change.
- Checked in the browser: normal run, crisis card counts down, political card shows no timer.

## 2026-11-27 — Cabinet advice

- Branch `feat/cabinet-advice`. Engine `cabinetAdvice(card, characters, limit = 2)` (`cabinetAdvice.ts`): each recurring character scores the choices with fixed portfolio weights (ministro: inflation/deficit/markets, sindicalista: popularity, etc.) and backs the best one; only the two advisors with the widest score spread speak. Silent on laws, single-choice cards and choices outside every portfolio.
- Web `features/game/event-card/CabinetAdvice.tsx` reads `gameState.characters` from the store and renders "Tu gabinete opina: 👤 Nombre → A" under the card description. Advice is a hint only; it never changes effects.

## 2026-11-27 — Counterfactual replay

- Branch `feat/counterfactual-replay`. Store action `rewindLastDecision()` replays the finished run without its last decision (`replayRun`), drops the run ticket and sets `isCounterfactual` (persisted and restored on reload, cleared by `startNewGame` and `resetGame`).
- Game over: button "¿Y SI ELEGÍAS OTRA COSA?" when the run has decisions; alternative runs show a note and skip `updatePersonalBest`, and cannot be saved to the ranking (no ticket).
- `GameOverRoute` now sends a running game to `/game` instead of `/` (symmetric with `GameRoute`), which is what moves the player back to the card after the rewind.
- Checked in the browser: simulated run, rewind returns to the last card, a different choice ends in a new game over with the note.

## 2026-11-27 — Newspaper recap

- Branch `feat/newspaper-recap`. Engine `newspaperRecap.ts`: `keyDecisions(history, limit = 3)` picks the turns whose applied effects moved the six main stats the most (sum of absolute deltas), skips unknown cards, missing choices and zero-impact turns, and returns them in turn order with card title and choice text keys.
- Web: `features/game-over/newspaper/NewspaperRecap.tsx` prints "Las decisiones que marcaron el mandato" under the front page on game over. No API or DB change.
- Checked in the browser on a full simulated run (`/gameover`): three translated decisions shown.
- Scenario achievements deployed 2026-11-27 (PR #95, migration 0005 applied by CI).

## 2026-11-27 — Scenario achievements

- Branch `feat/scenario-achievements`. Engine `achievements.ts`: `scenarioAchievements(records)` maps per-scenario run stats to a tier (`locked`, `played`, `won`) plus best score for every `HISTORICAL_SCENARIOS` entry; unknown ids are ignored.
- Migration `0005_scenario_achievements.sql`: partial index `game_runs_user_scenario_idx (user_id, scenario_id)`. No new table: achievements are derived from the user's completed, server-validated runs.
- API: `GET /api/achievements` (session required, one grouped query filtered by the session user id).
- Web: `features/history/useAchievements.ts` (`achievementsQuery`) and `ScenarioAchievements.tsx`, shown at the top of the history screen.
- Deployed 2026-11-27: daily challenge (PR #94, migration 0004 applied by CI, prod `/api/leaderboard?daily=1` 200).

## 2026-11-27 — Daily challenge

- Branch `feat/daily-challenge`. Engine `dailyChallenge.ts`: UTC day key, FNV-1a seed per day, `dailyChallengeConfig` (normal, no scenario, no Crisis Express, no career, any president) and `isDailyChallengeConfig`.
- Migration `0004_daily_challenge.sql`: `daily_date` on `run_tickets` and `game_runs`, partial index `game_runs_daily_score_idx`. Must run on remote D1 before the Worker deploy (CI does it).
- API: `POST /api/start-run?daily=1` issues the day's seed (counts against the normal daily cap) and stores `daily_date`; `submit-run` answers 422 when a daily ticket comes with other rules and stores `daily_date`; `GET /api/leaderboard?daily=1` returns each user's best run of today.
- Web: "Desafío diario" button on home, `startNewGame(difficulty, { daily: true })`, leaderboard filter "Desafío de hoy". Offline/playtest uses the local seed and is not ranked.
- Next ideas, in order: persistent achievements, newspaper recap from decisions, counterfactual replay, cabinet advice, timers on crisis cards, sound/haptics wiring (only `playVoteTick` is used today), dedicated art (paid, ask first).

## 2026-11-26 — Four new historical scenarios, shock labels

- Branch `feat/more-historical-scenarios`. New `ScenarioId`s, all `mode_historical`: `primavera_1983` (Alfonsín 1983), `crisis_campo_2008` (Resolución 125), `corrida_2018` (2018 run on the peso), `pandemia_2020` (lockdown). Each has config, calendar, arc, 2 opening shocks, a per-turn mechanic in `gameLoop.ts`, 3 `hist_*` cards, es/en texts, a raster from `SCENARIO_IMAGES` (existing art reused) and an `ERA_ACCENT`.
- Gaps closed: `libertad_avanza_2023` had no cards of its own (added `hist_lla_001..003`); `conflicto_iran_2024` had 2 (added `hist_iran_001`); Ukraine/Iran shocks had no i18n labels; `apps/web/src/lib/shockLabel.ts` showed raw keys for historical shocks (now uses `i18n.t`).
- Tests: `packages/game-engine/src/__tests__/historicalScenarios.test.ts` checks every scenario for texts, calendar, arc end, seats, 2 translated shocks and at least 3 own cards; `apps/web/src/lib/__tests__/shockLabel.test.ts`.
- Pending idea: dedicated art per new scenario and for `hist_*` cards (paid generation, ask first).

## 2026-11-24 — Deps, SEC re-check, strict style CSP, share card

- Merged #76 (global `afterEach(cleanup)` in web test setup), #77 (i18next 27, react-i18next 18, globals 17, lint-staged 17, commitlint 21, actions v7 pinned by SHA, `npm audit fix`), #78 (SEC-009: `.dev.vars*` ignored; inherited-key entitlement test). Dependabot #42-#47 superseded by #77. #48 (eslint 10) superseded by `chore/eslint-10`: eslint 10.15 + `@eslint/js` 10, with npm `overrides` forcing `eslint-plugin-import` and `eslint-plugin-jsx-a11y` (peer `^9` only) onto eslint 10. Probe showed `import/no-restricted-paths` and jsx-a11y rules fire identically; lint 0 problems. Drop the overrides once those plugins declare eslint 10.
- `npm audit` remainder: Expo/React Native tree (mobile, out of scope; `tar` critical = SEC-025) and `@cloudflare/vitest-pool-workers` nested wrangler/miniflare/undici (dev-only; 0.12+ needs vitest 3). Accepted.
- `security_best_practices_report.md`: SEC-001..009 and SEC-013..015 re-verified against the Worker code and local tests. Remote D1 state and `ALLOWED_ORIGINS` are not proven by these tests.
- F7: `_headers` CSP is now `style-src 'self'` plus `form-action 'self'`. Checked on a local preview with that header: full game, game over, share image, login, register, leaderboard, history, reset-password, home and the Accesibilidad toggles report no violation. The only one is html2canvas cloning the share card (one inline `<style>` it uses for pseudo-elements); the PNG renders the same. PostHog runs with `disable_external_dependency_loading`, so no survey or toolbar styles. If a future library injects `<style>` tags, it breaks under this CSP.
- Share card: stats render with `Math.round` (inflation showed `43.77698455116164`). Test `features/game-over/__tests__/ShareImageCard.test.tsx`.
- Share card footer now prints `window.location.host` (was a non-existent `republica.app`). Owner approved dropping `run_events`: migration `0003_drop_run_events.sql` (old rows gone; `GET /api/runs` still returns a `run_events` field built from `final_state`). Test in `api.test.ts` checks the table no longer exists.
- Accesibilidad panel checked on prod in Chrome: "Reducir animaciones" adds `html.reduce-motion` (animations 15.7 s to 0.01 ms) and survives reload; "Atajos de teclado" on, key `2` picks choice 2, off, key `1` does nothing; "Tiempo extendido" shows 90 s instead of 45 s per Crisis Express turn. Preferences restored afterwards.
- Prod checked after deploy: `curl -I` shows the new CSP; in Chrome, home, leaderboard, mode tabs, president pick and 3 played turns render fully with no CSP violation.
- Flaky: `playtestFlow.test.tsx` "corrupt local administration" timed out on the CI runner (5 s wait for "Continuar la carrera"); raised to 10 s like the other waits. It flaked again: the root cause was `document.querySelectorAll('[aria-pressed]')[3]`, which could hit a global toggle (SoundManager etc.) instead of choice D, so nothing was confirmed. The query is now scoped to the card `section`.
- `ip limiter` tests froze `Date` at a window start: the auth-bucket test flaked on main when its 120 requests crossed the fixed 60 s window boundary.
- Secret scan: CI job `Secret scan` downloads gitleaks 8.30.1 (sha256-checked) and scans full history with `.gitleaks.toml`; `verify` and `secrets` both gate deploy. Allowlist adds `apps/api/src/__tests__|__integration__` (dummy fixture secrets); `.gitleaksignore` holds 3 fingerprints for old Supabase `anon` JWTs (public role, Supabase no longer used). Local Windows runs need `GIT_CONFIG_NOSYSTEM=1` (Git for Windows `astextplain` textconv breaks `git log -p` on a `.docx`).
- GitHub environment `production` now requires the owner as reviewer: every main deploy waits for approval in Actions (admins can bypass).
- lint-staged now also runs eslint and prettier on `apps/api/src`; 4 api files that had drifted were formatted. `*.md` stays out on purpose (`.prettierignore`).

## 2026-11-24 — D1 write budget, Origin on cookie writes, username keys

- Product F4 (D1 writes per run): `submitRun` no longer copies `history` into `run_events`; one `game_runs` insert per run. `GET /api/runs` reads the first 10 events from `json_each(final_state, '$.history')`. The `run_events` table stays (unused); dropping it deletes old rows, so that is the owner's call.
- F8: `assertAllowedOrigin` (`http.ts`) rejects writes that carry a `Cookie` but no `Origin`. Cookieless clients (Stripe webhook) are unchanged. Test in `b1-worker.test.ts`.
- SEC-023: migration `0002_username_key.sql` adds `profiles.username_key` (lowercased NFKC) with a unique index. `apps/api/src/username.ts` normalizes with NFKC and rejects names that mix Latin and non-Latin letters. Prod had 2 profiles, no key conflicts (checked before the migration).
- Verification (local): lint 0, type-check api/web/engine, api 97, integration 27, `test:security` 15.


- All 522 legacy card strings that fell back to Spanish now have English (`packages/game-engine/src/i18n/legacyEvents.ts`, spread into `en`). `npm run verify:content` and `englishCoverage.test.ts` now fail on any missing English card text.
- All planned art is imported: every key in `art/*.json` (event scenes, president scenes, extra scenes, plaza pack, candidates) and every historical scenario image exists in `image-manifest.json`. No pending scene generation.
- Claude Security F1-F4 re-verified against the Worker: F1 Google sign-in gets `neutralUsername()` (`auth.ts`); F2/F3 `transferGuestTickets` resets `created_at` and caps at the remaining daily quota (`tickets.ts`); F4 daily cap (3 free / 30 `full_access`) is enforced server-side in `issueRunTicket`. Treat as closed.
- Dependabot ignores `react-native` (0.x minors break the frozen Expo app); group PR #71 failed only on mobile type-check because of it. Major bumps #42-#48 (eslint 10, lint-staged 17, commitlint 21, globals 17, actions v7) left for the owner.
- 2026-11-25 owner decisions: Workers Free kept for now (email auth ~37 ms CPU vs 10 ms nominal, 0 rejections; watch `exceededCpu`, move to Paid if it appears); Crisis difficulty stays free, historical scenarios keep requiring `full_access`; Fly stopped 2026-11-26; Fly app destroyed and Supabase project deleted 2026-11-26 (owner confirmed). No leftovers remain. Deploy of #85 approved and checked: `/` 200, `/api/health` 200, `/api/runs` 401, home renders with no console errors in Chrome.
- Email reset closed as not applicable on 2026-11-24: the owner has no domain, so there is no Email Routing, `EMAIL` binding or `RESET_EMAIL_FROM`. The reset link stays hidden and `email.ts` skips sending. To enable it later, see the re-enable steps under deployment (binding, secret, `LoginScreen.tsx` button). Accesibilidad, `production` reviewers and gitleaks closed on 2026-11-24. No owner items left.

## 2026-11-23 — Stripe secrets set, checkout URL fix, Kicillof blue eyes

- Owner set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (sandbox) on the Worker; `/api/auth/get-session`
  answers 200 on prod, so the env check passes.
- `/api/create-checkout` with `mode_historical` returns 200 and a `https://checkout.stripe.com/g/pay/…` URL. The web
  client only accepted `/c/pay/`, so the buy button showed a connection error. PR #61 accepts `/c/pay/` and `/g/pay/`.
  Buy button works on prod only after #61 merges and deploys.
- Sandbox payment done by owner with test card 4242 (agents do not type card data): prod redirected to
  `/?purchase_success=1&entitlement=mode_historical` and `/api/entitlements` returns `["mode_historical"]`. Grants only
  happen in `stripeWebhook`, so `we_1UemGdPF04vzkOdoj7DJRZoq` delivered and verified the event. Stray webhooks
  `we_1UemEGPIopTpIk2ciFaZajkm` (empty sandbox) and `we_1T9935PF04vzkOdoruIfKlor` (dead Supabase URL) deleted 2026-11-23.
- Home screen shows the full-width (max-w-2xl) Plaza de Mayo island (`cr_island` via exported `Island`) with 48 walking
  people (`PlazaStrollers`: depth-scaled lanes around the monument) above the title (`components/casa-rosada/CasaRosadaEmblem.tsx`); fire/smoke particles removed. `playtestFlow.test.tsx` is flaky in the full web suite on main too (passes alone); CI is the gate.
- Kicillof has light blue eyes: irises recolored in all 9 Kicillof images (PR #62). This supersedes the "dark eyes"
  note below.

## 2026-11-22 — Kicillof likeness retouch

- Kicillof art looked generic (light-brown hair, blue eyes). Retouched by hand-scripted pixel edits, no paid generation:
  dark wavy hair, sideburns, dark eyes in `portrait_kicillof_{neutral,panic,victory}.webp` (portraits also drop the tie
  for an open collar), `president_kicillof_{office,congress,press,diplomacy,crisis}.webp` and `cr_president_kicillof.webp`
  (scenes and diorama keep tie/sash). Filenames unchanged, so `image-manifest.json` needs no change.
- Re-running `scripts/pixel-art.py import` from new raws would overwrite these edits; any regeneration should prompt
  for dark wavy hair, sideburns, dark eyes, open collar (`art/new-candidates.json`).
- Verified locally: lint, type-check (web + engine), web 694 and engine 257 tests, web build.
- Follow-up: orange rim highlights on the hair in the five `president_kicillof_*` scenes darkened (warm light pixels
  enclosed by hair or outline on 3 of 4 sides); hair ramp top capped at `#5a4032`. Forelock highlights over the
  forehead in `crisis` darkened inside a box that stops above the widow's peak, so the skin is untouched.
- Verified in Claude in Chrome on prod: Kicillof portrait on the president select screen and all five scene files.

## 2026-11-22 — PBKDF2 CPU on the deployed Worker

- Measured in Workers Observability (dashboard, last 7 days): `POST /api/auth/sign-up/email` on 2026-11-20 23:54 UTC
  took 37 ms CPU (1426 ms wall), status 200, outcome ok. No email `sign-in/email` event in the window.
- Worker metrics, last 24 h: CPU P50 11.49 ms, P99 30.73 ms, 0 "Exceeded CPU Time Limits", 0 errors. Plan is
  Workers Free (nominal 10 ms); nothing was rejected so far, but email auth is ~4× the nominal limit. Watch
  `exceededCpu` or move to Workers Paid before sharing email accounts widely.
- Stripe: webhook destination `republica-en-llamas-worker` (`we_1UemGdPF04vzkOdoj7DJRZoq`) created in the sandbox
  "Entorno de prueba de República en Llamas" (`acct_1T95ZbPF04vzkOdo`, the one holding the `PRICE_BY_ENTITLEMENT`
  prices), URL `/api/stripe-webhook`, events `checkout.session.completed` and `charge.refunded`, API
  `2026-02-25.clover`. The old Supabase-era destination and an extra one in the empty sandbox
  `acct_1T95XhPIopTpIk2c` were deleted on 2026-11-23; the Worker destination is the only one left.
- Stripe secrets not set yet (`wrangler secret list` shows only Better Auth and Google). Owner, from `apps/api`, sets
  both together (one alone makes auth routes return 503): `npx wrangler secret put STRIPE_SECRET_KEY` (sandbox
  `sk_test_…`) and `npx wrangler secret put STRIPE_WEBHOOK_SECRET` (`whsec_…` from that destination).
- Email Routing left pending by the owner: the only zone on the account belongs to another site.

## 2026-11-20 — Open findings closed

- Stripe refunds: `charge.refunded` with `refunded: true` (full refund) looks up the checkout session
  by `payment_intent` and deletes the entitlement granted by that session (`payments.ts`, tests in
  `payments.test.ts`). Owner must add `charge.refunded` to the Stripe webhook endpoint events when
  Stripe is configured. Partial refunds keep the entitlement.
- Re-verified against the Worker code, closed: Google sign-up gets `neutralUsername()` (no email
  local part on the leaderboard); guest ticket transfer only moves tickets newer than 24 h and caps
  them at the daily limit (`transferGuestTickets`); the free cap is server-side only.
- Accepted, not changed: requests without `Origin` pass the write-origin check. Browsers always send
  `Origin` on POST, so CSRF is covered; non-browser clients can forge it anyway, and the Stripe
  webhook has no `Origin`.
- CI: two pushes to main deployed out of order (older bundle won). Job `latest` in `deploy.yml`
  now skips the deploy unless the run's commit is still the head of main (PR #54).
- Home: duplicate "Sesión activa" card removed (PR #52); prod serves the new bundle.
- Chrome check of prod after PR #53 deploy (desktop 1366 px): home renders, no app console errors
  (only Chrome-extension "message channel closed" noise). Chrome cannot shrink the window to
  390 px, so phone width was not checked in a real browser.
- Email sign-up CPU (PBKDF2) measured on 2026-11-22 from Observability: 37 ms (see that section).
- Still open: API-level email enumeration on sign-up. Fix needs email verification, which needs the
  `EMAIL` binding and a custom domain (same blocker as password reset).

## 2026-11-19 — Google sign-in setup

- Google Cloud project `republica-en-llamas-515220` created; Google Auth Platform (External) set up
  in the console. OAuth web client: origin `https://republica-en-llamas.ilandaniele.workers.dev`,
  redirect `https://republica-en-llamas.ilandaniele.workers.dev/api/auth/callback/google`.
- Owner set both Worker secrets (2026-11-20; social sign-in returns a Google `url`) from `apps/api`: `npx wrangler secret put GOOGLE_CLIENT_ID` and
  `npx wrangler secret put GOOGLE_CLIENT_SECRET` (one without the other makes the API return 503).
- CI build now sets `VITE_GOOGLE_SIGN_IN: 'true'`; merge only after both secrets are set.
- Static privacy page `apps/web/public/privacidad.html` (served at `/privacidad`) for the consent
  screen privacy link; Google requires it before the app can be published out of Testing.
- PR #50 merged and deployed; consent screen published (In production). Owner signed in with Google
  on 2026-11-20. `wrangler tail` CPU: `sign-in/social` 43 ms, `callback/google` 56 ms, `get-session`
  15 ms, `entitlements` 8 ms; all `outcome: ok`. These exceed the Free plan's nominal 10 ms, so watch
  for `exceededCpu` as traffic grows (Workers Paid lifts the limit). Email signup CPU still unmeasured.
- Old Google Cloud project `republica-en-llamas` (Supabase-era `supabase-auth` client) shut down by
  the owner (scheduled for deletion).
- Check: POST `/api/auth/sign-in/social` with `{"provider":"google"}` returns a `url`, not
  `PROVIDER_NOT_FOUND`.

## 2026-11-18 — PR #41 merged, first CI deploy

- PR #41 merged to main. CI run 44356547274: verify, D1 bookmark and migrations passed.
- `wrangler deploy` uploaded version `af4e8b87` (live, 100%), then failed on the cron schedule:
  "This account has reached the Workers Free limit of 5 cron triggers per account" (code 10072).
- Fixed the same day: removed the `* * * * *` cron from `franja-morada-uns` (its `wrangler.jsonc`
  now has `crons: []`), re-ran the failed job; Deploy and smoke test passed, cron `0 4 * * *` is live.
- Manual smoke on the live URL: `/` 200, `/api/health` 200, `/api/profile` 401.
- Live signup test (2026-11-19) found: Google button did nothing (no `GOOGLE_CLIENT_*` secrets, server
  returns `PROVIDER_NOT_FOUND`), browser autofilled the email into the username field, and the submit
  stayed disabled with only a ✗. Fix: `GoogleSignIn` renders only when `VITE_GOOGLE_SIGN_IN=true`
  (set it in the CI build together with the Google secrets), username uses `autocomplete="nickname"`
  and shows why the name is rejected (`usernameFormatError`).

## 2026-11-17 — Test findings fixed, deploy checklist

- F1: passwords hashed with WebCrypto PBKDF2-SHA256, 50k iterations, ~6 ms CPU in node (`apps/api/src/password.ts`, wired in `auth.ts`). Format `pbkdf2_sha256$<iterations>$<salt>$<hash>`; old Better Auth scrypt hashes still verify. Not yet measured on the deployed Worker.
- F2: `/api/auth/get-session` has its own IP bucket (`auth-session`, 120/min); web `AuthProvider` keeps the last known user while a session check errors.
- F3: one `<main>` in `App.tsx`; inner screen `<main>`s became `<div>`; e2e `test.fail` removed.
- F5: leaderboard `Cache-Control: no-cache`, web fetches it with `cache: 'no-cache'`.
- F6: profile edit button and input have `aria-label`s; sr-only `<h1>`.
- Daily cap: local UTC counter removed (`useEntitlements`); `DailyCapBanner` shows only when the server answers `daily_cap`. Register: a failed username save no longer traps the player; sign-up returns `usernameError` and the form offers "Continuar".
- Deferred: F4 (~134 D1 writes per run; fixed 2026-11-24), F7 (framer-motion inline styles), F8 (fixed 2026-11-24).
- Verification (local only): lint 0; type-check engine/web/api; tests api 90 + integration 27, engine 257, web 690 (one unreproduced flaky failure in 1 of 4 runs), `test:security` 15, e2e 28/28, web build OK.
- Remote state checked 2026-11-17: Worker secret `BETTER_AUTH_SECRET` set; GitHub secret `CLOUDFLARE_ACCOUNT_ID` set, `CLOUDFLARE_API_TOKEN` missing, so the deploy job cannot run yet.
- Deploy checklist (owner):
  1. GitHub secret `CLOUDFLARE_API_TOKEN` (Workers Scripts edit + D1 edit on the account).
  2. Done 2026-11-18: `CLOUDFLARE_API_TOKEN` added. The `send_email` binding was removed from `wrangler.jsonc` (no custom domain, so no Email Routing); password reset mails are skipped until a domain, the binding and `RESET_EMAIL_FROM` are added back. The "Olvidé mi contraseña" button is hidden in `LoginScreen.tsx` (2026-11-18); re-add it (git history of that file) together with the binding. `/reset-password` route and `requestPasswordReset` in `lib/auth.ts` stay.
  3. Stripe and Google secrets are optional, but each pair must be complete or every auth route returns 503.
  4. Merge PR into `main`; CI migrates D1, deploys, and smoke-tests `/api/health`.

## 2026-11-17 — Test phase (crear-app phase 7)

Full results and findings: `docs/test-report.md`.

- New suites: `npm run test:integration --workspace=apps/api` (workerd + real local D1, 27 tests, compat date overridden to `2026-08-22` because of the pool's bundled workerd), `npm run test:e2e --workspace=apps/web` (Playwright on installed Edge, desktop + Pixel 7, 28 tests, starts its own `wrangler dev` on 8788), `npm run test:coverage`, `scripts/security/pentest-local.sh` (loopback only), `run-api-load.mjs` bounded soak (`API_LOAD_SOAK_SECONDS` ≤ 600, `API_LOAD_PER_VU_IP=1`).
- Blocker before sharing email accounts on Workers Free: scrypt ~55 ms CPU per sign-up/sign-in (F1 = F-04). Guest play is fine.
- Open product findings, not fixed: F2 `get-session` shares the auth IP bucket and a 429 downgrades the UI to guest; F3 no `<main>` landmark (e2e `test.fail`); F4 ~134 D1 writes per run; F5 stale leaderboard cache; F6 profile a11y labels.

## 2026-11-17 — Security review fixes (crear-app phase 6)

- Full findings, fix batches and per-finding status: `docs/security-report.md` (76 findings; re-verified: 43 fixed, 12 partial, 2 not fixed, 19 deferred). Regression notes R-01..R-10 are in its "Fix status" section.
- API: Better Auth memoized per env; IP limiter stops writing once over the limit; `/api/auth/*` one `auth` bucket, path cap, Origin check; `/api/health`; structured errors (503 only for D1/misconfig); sign-out without body works; reset token 30 min, mail sent via `waitUntil`.
- `auth.ts` returns 503 when `findEnvProblems` (`apps/api/src/env.ts`) reports anything: secret < 32 chars, non-https `WEB_URL`, or only one of the Stripe / Google secret pairs. Check production secrets before deploying.
- Payments: 409 when already owned, idempotent grants, line-item price check, retryable 500 on ungrantable paid sessions.
- Runs: historical scenarios need `full_access` (`canStartRun` in engine), leaderboard split into two indexed queries, decisions normalized, ticket reuse with different decisions returns 409, ranked runs capped at 58 decisions.
- Cron: per-table bounded deletes (2000 rows each) for rate limits, run tickets > 24 h, expired verification rows, guests without a live session, expired sessions; one failing table does not block others. Test signs in a real Better Auth guest.
- CI: Cloudflare token only on D1 bookmark / migrate / deploy steps, actions pinned by SHA (confirm SHAs), `npm audit`, smoke test on `/api/health`, `.github/dependabot.yml`. `wrangler.jsonc` adds `send_email` binding `EMAIL`.
- Web: run-save errors surfaced, register username retry, shared accessible `Modal`, auth form labels, contrast, live regions, reduced motion, plus an "Accesibilidad" panel on Home (reduce motion, disable 1-4/A-D shortcuts, 90 s Crisis Express) pending owner confirmation.
- Owner before deploy: enable Email Routing and `wrangler secret put RESET_EMAIL_FROM` (the binding may break deploy otherwise), add reviewers to GitHub environment `production`, decide gitleaks, crisis difficulty paywall, F-04 password hash vs Paid plan.
- Verification (local only): lint 0, type-check web/api/engine, tests api 86, engine 257, web 681, `test:security` 14, web build OK.

## 2026-11-17 — Scheduled cleanup

- Daily cron `0 4 * * *` (`apps/api/wrangler.jsonc`) runs `cleanupStaleRows` (`apps/api/src/cleanup.ts`) from the Worker `scheduled` handler, in bounded per-table deletes (see security review section above):
  - `api_rate_limits` rows older than the current 1-minute window.
  - Better Auth `rateLimit` rows idle for over 1 hour.
  - Anonymous users with no unexpired session (cascade removes their sessions, accounts and run tickets). Guests cannot buy or save runs, so no purchases or leaderboard rows are lost.
- No index added for these deletes: they run once a day, and an index on `api_rate_limits.window_start` would add a D1 row write to every rate-limited request.
- Tests: `apps/api/src/__tests__/cleanup.test.ts` (api 30/30). Not yet verified on the deployed Worker: the cron starts after the next deploy (deploy is blocked until GitHub has `CLOUDFLARE_API_TOKEN`).

## 2026-11-17 — Supabase leftovers removed

- No code, config or current doc depends on Supabase. `turbo.json` env now lists `VITE_POSTHOG_KEY`, `VITE_OFFLINE_MODE`, `EXPO_PUBLIC_API_URL`; ESLint engine purity rule blocks `better-auth` instead of `@supabase/*`; `.gitignore` and ESLint ignores drop `supabase/` paths.
- Remaining mentions are dated audit reports (`docs/security/*`, `security_best_practices_report.md`, `docs/architecture-plan.md`, `docs/buenas-practicas-2026-11-08.md`, `prompt-audit-report.md`) and the historical sections of this file. They record past state and were left unchanged.

## 2026-11-11 — Security hardening

Phase notes, checklist coverage and open follow-ups: `docs/security/hardening-2026-11-11.md`.

- `/api/*` responses carry HSTS, CSP, X-Frame-Options, nosniff and Referrer-Policy (`apps/api/src/http.ts`). CSP is enforced in `apps/web/public/_headers`; Google Fonts removed.
- PATCH `/api/profile`: 5/min per user, username pattern `^[\p{L}\p{N}_.-]{3,24}$` (same check in web registration). Public GETs are IP rate limited. Non-GET `/api/auth/*` bodies are size capped. Run tickets expire after 24h.
- k6 API load: `npm run test:load:api` against a local `wrangler dev` only (refuses other hosts). Local dev Worker needs `--var BETTER_AUTH_SECRET:<random>` and `--var WEB_URL:http://localhost:8787`.
- Verification: lint 0 errors; type-check engine, web, api; tests engine 252, web 623, api 27; `npm run test:security` passes. Local only: not proof of remote config.
- Sign-up shows a neutral message for an existing email (UI only; the API still distinguishes).
- 2026-11-17: deleted 2 test guest users from remote D1; removed unused GitHub secrets (FLY_API_TOKEN, VITA_SUPABASE_*); set CLOUDFLARE_ACCOUNT_ID. Still missing: GitHub CLOUDFLARE_API_TOKEN and VITE_POSTHOG_KEY; Worker secrets STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. `tar` audit warning accepted (SEC-025).
- Open: API-level auth enumeration (needs email verification), Origin-less requests accepted, Stripe refunds not handled.

## 2026-11-09 — Cloudflare migration

Branch `feat/cloudflare-migration`. Supabase and Fly.io were removed entirely. Everything below this section that mentions Supabase, Fly, nginx, Docker, Edge functions or migrations 001-011 is **historical** (state on 2026-11-08) and kept for context only. Do not follow its deployment steps.

### What changed

- Backend is `apps/api/`: one Cloudflare Worker (`apps/api/src/index.ts`) serving `/api/*` (start-run, submit-run, create-checkout, stripe-webhook, leaderboard, username-available, profile GET/PATCH, runs, entitlements) and Better Auth 1.7 at `/api/auth/*` (email + password, anonymous guest plugin, optional Google).
- The web build (`apps/web/dist`) is served by Workers Static Assets with SPA fallback. `/api/*` and `/assets/*` run the Worker first; a missing hashed asset returns 404 instead of SPA HTML.
- Database is Cloudflare D1 `republica-en-llamas`. Migrations are in `apps/api/migrations/` (`0001_init.sql`, applied remotely). It started from zero data: no Supabase data was migrated.
- Live URL: https://republica-en-llamas.ilandaniele.workers.dev
- Web uses `apps/web/src/lib/api.ts` (`apiSend`, `isOfflineMode`) and `apps/web/src/lib/auth.ts` (better-auth/react client). `useAuth` is the Better Auth session; anonymous sessions count as signed out. Security headers are in `apps/web/public/_headers` (CSP enforced since 2026-11-11, HSTS, etc.).
- Mobile leaderboard fetches `${EXPO_PUBLIC_API_URL}/api/leaderboard`. Mobile type-check was not run.
- Only `VITE_POSTHOG_KEY` and `VITE_OFFLINE_MODE` remain as `VITE_*` vars (public, baked at build).
- `scripts/generate-images.ts` writes to `apps/web/public/illustrations/` (served by Workers Static Assets) instead of Supabase Storage (2026-11-17).

### Commands

```sh
npm run dev --workspace=apps/api            # wrangler dev, port 8787; web vite dev proxies /api to it
npm run db:migrate:local --workspace=apps/api
npm run db:migrate                          # remote D1
npm run deploy                              # build web + wrangler deploy
npm run test:security                       # apps/api vitest + load/k6 harness tests
```

Deploy: `.github/workflows/deploy.yml` on push to `main` builds web (`VITE_POSTHOG_KEY`), runs `npm run db:migrate`, then `npm run deploy --workspace=apps/api`.

### Security finding fixed in this branch

With no `BETTER_AUTH_SECRET`, the deployed Worker used Better Auth's public default secret, which allows session forgery. Fix: `createAuth` throws if the secret is shorter than 32 characters and the API answers 503 (fail closed). A random 48-byte secret was set with `wrangler secret put`. Also fixed: a missing `/assets/*.js` returned 200 with SPA HTML. Tests: `apps/api/src/__tests__/api.test.ts` (15 tests). Details in `security_best_practices_report.md`.

### Verification (local, plus live smoke)

- Lint 0 errors. Type-check passes for game-engine, web and api.
- Tests: engine 252/252, web 613/613, api 15/15. `npm run test:security` passes. Web build OK.
- Live smoke on the workers.dev URL: `/` 200, `/api/leaderboard` `[]`, `/api/profile` 401, `/api/auth/get-session` null, `/api/nope` 404, home renders with no console errors.
- Local tests do not prove remote configuration (secrets, Google/Stripe dashboards, email binding, headers behind the real edge). Those need checking on the deployed Worker.

### Owner leftovers (manual)

1. Done 2026-11-26 with the owner's confirmation: Fly app `republica-en-llamas` destroyed (`fly apps destroy`, absent from `fly apps list`) and Supabase project `djlamsrefnyforzhjeip` deleted from the dashboard (absent from the org's project list).
2. Done (checked 2026-11-26): GitHub secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set, deploy job green. `VITE_POSTHOG_KEY` optional, not set.
3. Done (checked 2026-11-26): Worker secrets `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` set. Email reset closed as not applicable (no domain).
4. Done: Google OAuth redirect `<url>/api/auth/callback/google` and Stripe webhook `<url>/api/stripe-webhook` (events `checkout.session.completed`, `charge.refunded`) configured earlier.
5. Closed 2026-11-25: the two probe guests are gone (scheduled cleanup removed them); remote D1 holds only one guest with a live session and two real accounts.
6. Accepted risk 2026-11-26 (owner keeps `apps/mobile` frozen, app unpublished): `tar` and the other `npm audit` advisories all come from Expo / react-native tooling; web, api and engine pass `npm audit --audit-level=high` in CI.

## Estado del proyecto (histórico, 2026-11-08)

Rama de trabajo: `feat/casa-rosada-diorama`. Motor TypeScript puro, web React 19/Vite 8, Supabase Edge/Postgres. La app móvil se conserva sin cambios funcionales de esta iteración.

Quedaron integrados el diorama animado y sus imágenes, doce personajes, agendas y escenarios, mejoras de fuentes, Congreso, inflación, debate presidencial, escrutinio con mapa real y modo Carrera: intendente → gobernador → ministro nacional → presidente. Carrera permite elegir tres cargos iniciales y guarda progreso local, fuera del ranking competitivo.

Las imágenes necesarias para jugar están en `apps/web/public/illustrations/` y las fuentes locales/licencias en `apps/web/public/fonts/`. Los originales de `art/raw/`, cachés, node_modules, builds y resultados temporales permanecen locales e ignorados; no hacen falta para ejecutar la web. No modificar `art/prompts.json` ni `art/PROMPTS.md` sin un pedido nuevo.

## Preparar y probar

Usar Node de `.nvmrc` y npm workspaces desde la raíz:

```sh
npm ci --legacy-peer-deps
npm run playtest --workspace=apps/web
```

Playtest abre en `http://127.0.0.1:5174/`. Es un modo de desarrollo sin tickets, compras reales, ranking remoto ni analytics. Producción no habilita esas excepciones. Milei, Massa y Kicillof son gratuitos; los demás requieren compra según las reglas compartidas.

Verificaciones:

```sh
npm run lint
npm run type-check --workspace=packages/game-engine
npm run type-check --workspace=packages/ui
npm run type-check --workspace=apps/web
npm test
npm run test:security
npm run verify:content
npm run build
```

Último resultado previo al commit: 252 pruebas del motor, 626 web y 46 de seguridad/SQL/harness, 924 en total. Los tipos de motor/UI/web y el build global pasan. `npm run type-check` global conserva tres errores anteriores en móvil: tipos de propiedades de analytics y referencia inexistente `restoreFromTurn`. No confundir el build global con un build de Expo: móvil no define tarea `build`.

(Histórico: `test:security` ahora ejecuta `apps/api` con vitest más los tests del harness de carga; ya no usa PGlite ni bundle de Edge functions.) `test:security` genera un bundle nuevo del motor antes de ejecutar handlers con servicios externos simulados y SQL real en PGlite. No necesita Docker. Sin k6 se omiten explícitamente tres guard-tests; con k6 también puede correrse `npm run test:load`. Los seis perfiles cortos pasaron con 1.354 solicitudes locales; no prueban capacidad real de Supabase, navegador ni nginx. No se ejecutó soak de dos horas.

## Seguridad y orden de publicación (histórico, superado por la migración a Cloudflare)

> **Superseded 2026-11-09.** Supabase, Fly.io, the 010/011 migrations and the Edge-function deploy order below no longer apply: the backend is now a Cloudflare Worker + D1 (see the Cloudflare migration section at the top). Kept as history.

Estado al 9 de noviembre de 2026: PR #39 mergeado y web desplegada en Fly por GitHub Actions (CI y Deploy en verde). **No se aplicaron migraciones 010/011 ni se desplegaron funciones**: el proyecto Supabase `djlamsrefnyforzhjeip` está INACTIVE (pausado) y debe restaurarlo el dueño. Hasta entonces la web nueva corre contra funciones viejas. Escaneo público Cloudflare Radar `b1210dfb-3147-4c30-ba87-c4c3db8c39b0`: 0 riesgos; 3 violaciones CORS de fuentes Google causadas por la cabecera `signature-input` del propio escáner, no por el sitio.

Antes de publicar el backend:

1. Revisar y aplicar `supabase/migrations/010_api_security.sql` en staging antes de desplegar las funciones que usan sus RPC. Sin esos RPC, los limitadores nuevos fallan cerrado con 503. Aplicar después `011_ticket_caps_and_private_usernames.sql` antes de desplegar `start-run` y `claim-run-ticket`: cambia las firmas de `issue_run_ticket`/`claim_run_ticket` (cupo gratuito de 3, tickets reclamados, usernames neutros).
2. Configurar orígenes exactos, límites de Supabase Auth y cabecera IP saneada por el gateway. No confiar en un `X-Forwarded-For` arbitrario. Programar limpieza administrativa de contadores.
3. Agregar la URL exacta `/reset-password` a la allowlist de Supabase y probar expiración, uso único y revocación de sesiones. La UI no configura el vencimiento del servidor.
4. Desplegar funciones con el bundle actual del motor y verificar JWT del gateway y firma Stripe. Después probar web, dos cuentas, compras en modo test, tickets y replay.

CSP permanece report-only; su enforcement requiere pruebas publicadas. Los tokens de la SPA siguen administrados por Supabase en Web Storage según Recordarme, no son HttpOnly. La dependencia `tar` del toolchain de Expo/cacache conserva un aviso crítico; no se forzaron upgrades mayores de Expo. Quedan cinco avisos en el reporte acotado a web, sin críticos, y 71 en el reporte global de la última auditoría.

## Claude Security oficial (histórico)

> The F1-F4 findings below were raised against the Supabase code. Their fixes (migration 011, `start-run`/`claim-run-ticket`) were removed with Supabase. Server-side daily ticket caps (3 free, 30 with `full_access`) exist in `apps/api/src/tickets.ts`; neutral usernames for Google sign-in and guest ticket claiming were not re-verified against the Worker. Re-verify before treating F1-F4 as closed.

Se ejecutó el pipeline oficial completo con esfuerzo medio tras aceptación expresa del coste. Informe y artefactos en `CLAUDE-SECURITY-20261108-065217/`: Markdown, JSONL, SARIF y sello `2664bccc7212-dirty`. Se incluyen expresamente en el commit para que estén disponibles al abrir el repo en otro entorno; la carpeta mantiene su `.gitignore` original.

El renderer registra `verified`, 32/32 investigadores retornados y cuatro hallazgos bajos. Son tres causas aún pendientes:

- F1: username OAuth derivado del email puede exponer su parte local en el ranking.
- F2/F3: la antigüedad de tickets invitados permite eludir el cupo al reclamarlos; dos ubicaciones de una misma causa.
- F4: el cupo gratuito de tres partidas depende de localStorage y no coincide con el límite general de 30 tickets del servidor.

Ese informe describe el árbol **antes de este commit**, incluyendo cambios locales; el hash antiguo de su sello es evidencia histórica, no una afirmación de haber auditado el commit de entrega. No se aplicaron sus parches. La cobertura no garantiza lectura de todos los archivos nuevos sin seguimiento. Arte, configuración local y docs fueron apartados; varios archivos de contenido/tests/salidas solo se buscaron parcialmente. El escaneo fue estático, sin exploits ni tráfico al backend.

STRIX quedó excluido por el usuario: no ejecutarlo. No repetir el escaneo costoso por rutina; ya hay resultados para trabajar. Si se necesita otra ejecución en esta máquina, el Python real existe, pero sus alias de Windows pueden estar rotos; el último escaneo usó un launcher temporal por proceso, sin cambiar PATH global.

## Documentación de apoyo

- `docs/playtest.md`: recorridos para probar.
- `docs/carrera-politica.md`, `docs/debate-presidencial.md`, `docs/escrutinio-presidencial.md`: reglas y verificación de las funciones nuevas.
- `docs/security/backend-audit.md`, `frontend-audit.md`, `testing-audit.md`: cambios, pruebas y límites.
- `docs/architecture-plan.md`: decisión previa C, híbrida liviana; no migrar toda la arquitectura sin un pedido nuevo.
- `docs/buenas-practicas-2026-11-08.md`: auditoría previa; algunas cifras son antecedentes y quedan superadas por este cierre.

La revisión visual real en navegador y los servicios publicados siguen pendientes (nginx/contenedor ya no existen tras la migración a Cloudflare). No describirlos como probados por los tests jsdom ni por las mediciones de loopback.

## 2026-12-21 — Production checks after PR #148/#149

- Online e2e against production (guest accounts, owner-approved): 21/21 checks pass, including a guest host blocked from a paid scenario (403 `scenario_locked`), unknown scenario 400, PvP battle, private event cards (a new civilian card `union_assembly` was drawn).
- Android emulator (Chrome, against production): realistic 3D map mounts at once, longest main-thread task 0.3 s, ~52 fps; real touch pinch and rotate work over the terrain.
- Online presidential card exercised in production (2 guest seats, bots via `planSeatAi`, room `turnLimit: 40`): a seat reached presidente at round 24 (cards `eco_005`, `arg_004` on two runs). Verified: only the president gets the card, the national game reaches the client with `seed` 0, the rival sees neither card nor national game, a non-president answer gets 4xx, the answer is queued and applied at round resolution (card stays visible until then, like events), the national turn advances +1 per round and the next card is dealt. Physical phone still untested.

## 2026-12-21 — 2D map biome tint

- `map/terrainImages.ts` `biomeColor(lon, lat, elevation)` tints the relief layer by region (Chaco/Misiones forest, Pampa grass, Cuyo scrub, Puna, Patagonian steppe, Andean forest) at 30% under the hillshade, over party colours and neighbours. Test in `mapTerrain.test.ts`.
- 1982 balance fixed: the junta's governors forced a provincial lead everywhere (`leadForGovernor`), so its vote share was ignored. New `ConquestScenario.appointedGovernors` skips that for 1982; junta vote 26%. Keep-office now passive 27%, sensible 74% (was 33%/86%).
- 3D map shares the biome tint: `relief.ts` builds a `uBiome` sRGB texture from `terrainBiome`; `withRelief(material, relief, snow, biome)` mixes it (0.3 provinces, 0.85 neighbours).

## 2026-12-21 — 3D campaign map layers

- `map3d/campaign.ts`: provincial capital coordinates, land-only roads between `CONQUEST_ADJACENCY` neighbours, biome `treeDensity` and evenly thinned `treeSpots` (cap 1400).
- `Town.tsx` (houses scale with province weight, keep with the governing party's banner, inside the lifting province group; CABA keeps the Obelisco), `Forests.tsx` (one instanced mesh), `Roads.tsx` (dashed dirt roads), army banner in `TroopMarkers.tsx`. Test `mapCampaign.test.ts`.
- Verified: 1982 played locally as Galtieri with a local `full_access` test account (local D1 only); 10 turns played on the Android emulator against production (real taps, 60 fps).
- Turmoil: `map3d/Turmoil.tsx` draws a fire with drifting smoke beside the capital of every province held by rebels, invaders or the resistance, or with unrest >= `TURMOIL_UNREST` (65, `inTurmoil` in `campaign.ts`). Smoke drifts only when motion is allowed.
- Scenario coverage checked: all 14 `ScenarioId`s (1975 to 2024) are in `CONQUEST_SCENARIOS`; the `Record<ScenarioId, …>` type enforces it.
- Marching armies: each 3D war arc (`WarArcs.tsx`) sends a small soldier with a banner in the arrow's colour along the curve on a loop once drawn (hidden under reduced motion). Note: the hidden in-app browser pane throttles WebGL frames; verify 3D motion on the emulator or a visible pane.

## 2026-12-21 — Command grows with office, civil war

- `TROOP_COMMAND` (engine `constants.ts`): concejal 1, intendente 2, diputado 3 troops per move from the home province; governor and president unlimited. `commandedProvinces`, `playerForce` and `troopCommandLimit` follow it; the web move slider caps at the limit.
- `civil_war` action: a party below the presidency with provinces outside the capital (`civilWarStrongholds`) splits the country. Those provinces become `resistance`, the player leads them, the loyal state army now counterattacks each turn (`hostileForces`), and taking the capital makes the player president via `settleResistance`. Single-player only: the online action whitelist does not include it.
- Verified locally: diputado move slider max 3, civil war with 9 PJ provinces, state counterattacks on the next turn.
- Online civil war: `civil_war` is a match war action (schema, `seatWarError`, `applySeatWarAction`). The seat's party provinces outside the capital that no seat holds (`seatStrongholds`) join its army as `resistance`; the seat turns resistance and `settleWar` restores it to the presidency on taking the capital. Online, the state army only fights back through the president seat (no AI counterattack, unlike solo). `MoveTroops` takes an optional `limit`: solo passes `troopCommandLimit`, online keeps the match rules.
- 3D harbors: `harborSpots()` in `map3d/campaign.ts` finds open water off 7 Atlantic ports (Buenos Aires to Ushuaia); `Harbors.tsx` moors a low-poly ship (hull + sail) at each.
- 3D map pass: `Battlefield.tsx` marks each battle of the last turn halfway along its border (swirling dust, pulsing gunfire flash, crossed swords; static under reduced motion). Towns grow with `sqrt(weight)` up to 17 houses and heavy provinces get taller centre buildings. Terrain relief is 20x vertical (`VERTICAL_SCALE`), Andes snow starts lower (`smoothstep(0.42, 0.66)`), hillshade and biome tint are stronger.
- Blender models: `art/blender/map_models.py` builds house, tower, keep, pine, ship and soldier as single vertex-coloured GLBs (~68 KB total) into `apps/web/public/models/`. Regenerate with `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup --python art/blender/map_models.py -- apps/web/public/models`. `map3d/models.ts` (`useMapModels`) loads them once; `Town`, `Forests`, `Harbors` and the `WarArcs` marcher use them and fall back to the old primitive shapes while loading or if loading fails (jsdom tests).
- More Blender models (13 total, ~157 KB): infantry pawns tinted per force (`forceMaterials`), the Obelisco in CABA, broadleaf trees north of 38°S (pines south of it), pampas windmills and oil pumpjacks from `landmarkSpots()` (Landmarks.tsx), a cannon on each battlefield and a burning-tyre barricade in provinces in turmoil. Fixed `box()` in `map_models.py`, which built every box at half size. Preview sheet: import the GLBs in Blender and render with Workbench, vertex colours.
- Detailed Blender models: `map_models.py` now bevels parts, displaces organic shapes, lofts the ship hull, builds full soldier figures, smooths by angle and bakes Cycles ambient occlusion into the vertex colours (~936 KB, 158 to 2,300 triangles each; the script prints the count per model). Pass model names after the output dir to rebuild only some. Model materials are smooth-shaded (no `flatShading`).
- Living map: windmill wheels are a separate Blender model (`windmill_rotor`) that `Landmarks` spins about its hub; moored ships bob and roll in `Harbors`; a harbour crane stands on each port's quay when `harborSpots()` finds the port point on land. All motion stops under reduced motion.
- Modern map models: houses are flat-roofed two-storey homes with rooftop water tanks, towers are glass office blocks, the `keep` model is now a modern government building with a flagpole at its origin (the party banner hangs from it), ships are container ships and battles show a tank (`tank` replaced `cannon`). New landmarks: spinning wind turbines (Chubut and Bahía Blanca wind farms) and grain silos in the pampas; Casa Rosada and Congreso stand beside the Obelisco.
- Map scale and cities: camera zoom 0.9–48 (fog pushed to 34–90). Towns, cities, landmarks, ships, cranes and capital monuments scale with camera distance through `useZoomScale` / `ZoomGroup` (`map3d/zoomScale.ts`): compact and detailed up close, larger far away. Towns are denser (up to 34 buildings) and smaller, with per-instance facade colours. `Cities` renders 24 big non-capital Argentine cities and 24 neighbour cities (Chile, Uruguay, Paraguay, Bolivia, Brazil) snapped onto the right land kind; every provincial capital shows its name (`CAPITAL_NAMES`). New Blender vehicles `apc` (tanqueta) and `police_car`, not yet placed.
- War on crisis: solo conquest games start at peace unless "Empezar en guerra" is ticked. `endConquestTurn` switches `warMode` on (log `war_outbreak`) the first turn `inCrisis` holds: `CRISIS_PROVINCES` (5) provinces at `REBELLION_UNREST` or the capital at `COUP_UNREST`. Online rooms still fix war mode at setup.
- Troop columns and police: war routes bend sideways and hug the ground; a column (tank for attacks, `apc` tanqueta for moves, then three soldiers) marches along each, facing its heading. Provinces at `POLICE_UNREST` (40) or in turmoil get patrol cars (`PoliceLine`). Troop markers scale with zoom; trees use `TREE_SCALE` 0.55.
- Satellite terrain (replaced on 2026-12-23, see "Realistic campaign map"): `art/blender/export_terrain.ts` dumps the terrain raster (elevation, land, lon/lat); `art/blender/terrain_bake.py` builds a displaced mesh in Blender with a humidity-driven biome ramp (desert, steppe, pampa, forest, puna, cold south), rock on slopes and snow, lights it with Cycles and saves `apps/web/public/textures/terrain.jpg` (2880x3090, ~260 KB). `relief.ts` `loadSatellite` streams it into the relief shader (`uSatellite`), replacing the biome tint and softening the shader hillshade; provinces now mix 55% ground. Regenerate: `npx tsx art/blender/export_terrain.ts <bin>` then `blender -b --factory-startup --python art/blender/terrain_bake.py -- <bin> <jpg> 6`.
- Varied towns: Blender `chalet` (red tile roof, lawn, garage) and `apartment` (8-storey block with balconies) join `house` and `tower`; `townLayout.placements` returns four kinds (towers at the centre, then ~22% apartments, then houses and chalets) drawn through `buildingLayers.ts`. `broadleaf` has a fuller ten-cluster crown. Argentine non-capital cities now carry their province id and render inside `ProvinceBlock` (`CityCluster`), so a selected, lifted province no longer buries them; they are smaller (3–22 buildings) with labels just below.
- Password recovery without email (owner decision 2026-12-22, no domain): migration `0008_recovery_codes.sql` keeps one hashed code per account. `GET/POST /api/recovery-code` (session, non-anonymous, password accounts only, 3/min per user) shows status or issues a new `REC-` code (20 chars, 100 bits, SHA-256) that replaces the old one. `POST /api/recover-password` (5/min per IP) takes email + code + new password (12–128), spends the code atomically (`delete … returning`), rehashes the credential password and deletes every session. Web: "¿Olvidaste tu contraseña?" on login, `RecoverWithCodeForm` on `/reset-password` when there is no email token, `RecoveryCodePanel` in the profile. The emailed link flow stays in place for when a domain exists. Checked end to end against local `wrangler dev`: reset, new password signs in, reused code 400. Deploy: D1 migration first (CI does it).
- Classic mode (PRs #179, #183): the Malvinas and nuclear endings are reachable, arc cards are linked with `requiredChoice`, and `cardReachability.test.ts` fails if a card can never be dealt. `lastTurnOfRun` is the source for the turn total (40, 47 lame duck, 15 express). `/debate` practice is public. Open: `hist_corral_001` and the third card of each recurring character are drawable but very rare; media actions, the old Congress negotiation and character relations stay unwired.
- Mobile (PR #182): `apps/mobile` type-checks, bundles for Android and iOS and plays the classic game offline; check with `npm run verify --workspace=apps/mobile`. `metro.config.js` works around `expo-linking` 58 and `react-native-svg` 15.16 (too new for SDK 51). Never run on a device; AdMob needs a development build, not Expo Go.
- Platform (PR #184): ES/EN selector (`LanguageSelector`, `lib/i18n.ts`), shell texts in `i18n/shell.ts` and `i18n/account.ts`, purchases only through `StoreLink` to Impultienda, web manifest without a service worker, `/terminos` and `SiteFooter`. The owner still has to review the terms. The paywall price comes from the engine catalogue and can drift from the store. Still Spanish only: president bios, classic game texts, game over, history, privacy page.
- Conquest maps (PR #181): the pending card's province is highlighted in 2D and 3D and its answer floats the change (`map/eventSpotlight.ts`); unrest scenes climb at 40/50/60/65 (`map/unrestScenes.ts`); regional homes in `map3d/regions.ts`. 3D labels must use `MapLabel`, not drei `Html`, which caused root-unmount errors.
- Solo Conquest economy (PR #180): `conquest/economy.ts`, presidential measures, business capital, unrest ladder, state of siege, protests and neighbour cards, all off online (no `economy` in `seatView`). Only stress added since the era's opening counts as a runaway economy. Run `npx tsx scripts/simulate-paths.ts 200` in `packages/game-engine` after any balance change.
- Solo Conquest cloud save and ranking (PR #185): migration `0009_conquest_cloud.sql`; conflict rule in `apps/web/src/features/conquest/cloud/conflict.ts`; ranked games use a server seed and `replayConquest`. New solo actions must be added to `parseConquestMove` and new state to `parseConquestSave`. Any rule change makes games in progress unrankable. Watch `exceededCpu` on `/api/conquest/submit`: a cold replay of the longest game took about 23 ms locally.
- Merge lesson (PR #186): two PRs green on their own broke main when merged one after the other (duplicated button, no conflict). Update a branch with main and wait for CI again before merging it.
- Solo Conquest forces and orders (PR #187): each province keeps `units` by type and `troops` stays the total. Who commands what is in `conquest/command.ts`, the countdown to war in `collapse.ts` (`WAR_COUNTDOWN` 5, `CRISIS_MOMENTUM` 7), public duty in `duty.ts`. Map orders live in `features/conquest/orders/`. Online strips `units`.
- Solo Conquest politics (PR #188): AI candidates, voting, campaigns and party management in `conquest/politics/`; `state.politics` is undefined online. `politics/mood.ts` holds the national mood and the wear of governing. After touching elections run `simulate-politics.ts 200` and `simulate-scenarios.ts 200`. Eras with a dominant party still favour it (PJ 66% in 1975, UCR 58% in 2001). The party emblem is device-only, in localStorage `conquest.emblem.v1`, re-encoded in the browser.
- Conquest 3D map (PR #189): all of South America from Natural Earth 1:50m (`scripts/build-south-america-map.mjs`, licence in `art/geography/README.md`). Its two JPG textures were later replaced (see "Realistic campaign map"). Towns, farms and woods are `Crowd` sites (`crowdPlan.ts`) that change with zoom through `seen` ranges in `map3d/settlements.ts`; `BUILDING_FACTOR` in `zoomScale.ts` caps building size. Names go through `labelLayout.ts`; new badges must use `MapLabel` so names avoid them.
- Online Conquest (PR #190): host-set bots (`multiplayer/bots.ts`, `apps/api/src/conquest/seating.ts`), the solo 2D/3D map, one shared `match.economy` and war on crisis with the solo countdown (`runMatchCollapse`). Leavers become bots; timed-out players keep the caretaker AI. Seats never carry `units` or `politics`, and solo-only actions are rejected by `parseConquestMatchAction`. Balance: `simulate-online-war.ts 600 hiperinflacion_1989 corralito_2001`. Not tried against a deployed Durable Object.
- Conquest uprising (PR #193): commanders train at peace (`conquest/training.ts`). A civilian with a party and 40 renown plants secret cells (`uprising.ts`); `rising.ts` decides the first battle from unrest, support and renown, and `revolution.ts` pays 60 points for the capital, wounds the economy and postpones elections through `electionsFrom`. `odds.ts` gives exact battle odds. `simulate-paths.ts` prints a reckless and a patient plotter.
- Legibility (PR #191): Pixelify Sans draws 2 like 8, 5 like 9 and C like O, so `--font-readable` starts with `Readable Glyphs`, a VT323 face limited to digits and C. Use the variable, never the family name.
- Secret scan: gitleaks reads the history of every remote branch, so one flagged commit blocks all open PRs. Constants named like `SOMETHING_KEY = '...'` trip it. Remove the commit from its branch instead of ignoring the finding.
- Conquest trades (PR #194): twelve trades in `conquest/trades.ts`, one signature action per new trade in `signatures.ts`, a life story in `life.ts` and 30 trade and era cards. Solo only: online seats have no `life`. Changing trade costs 10 funds plus 2 renown per rank with a 5-turn cooldown; a criminal record bars police, Army and intelligence. A strike must be settled before a civil war, and its unrest leaves with it, otherwise strikes made uprisings near-certain. `renewPresidentialCard` redraws a waiting national card after any action that moves the country; without it the turn could not end. Saves without `life` load but no longer rank.
- Sound button (PR #195): it sits at the top of the page and scrolls away. Do not make it `fixed` again: it covered data and dialogs.
- Resistance levy (PR #196): `collectLevy` runs only in the solo turn. Anything added to `payOffice` also runs for every online seat over one shared map, so solo income belongs in `endConquestTurn`.
- English (PR #197): classic mode is fully playable in English. Text lives in `packages/game-engine/src/i18n/`; the engine returns text keys and web formats numbers and dates through `lib/locale.ts`. `englishClassicRun.test.tsx` fails if Spanish-only words appear in English. `privacy.html` mirrors `privacidad.html`: edit both together.
- Share image (PR #197): `html2canvas` measures text with an inline probe image, so `theme.css` keeps that image inline; without the rule Tailwind's reset pushes all text down. It also logs one harmless CSP inline-style error each time an image is made.
- Realistic campaign map (2026-12-23): real heights (ETOPO1) and satellite colours (Blue Marble) replace the invented relief. Pipeline in `art/blender/`: `terrain/fetch.sh` (19 MB of free data, outside the repo), `export_terrain.ts`, `terrain_heights.py` (writes `apps/web/src/assets/terrain-heights.json`), `terrain_bake.py` (three WebP textures) and `terrain_grain.py`; each file explains its own command. Models come from `map_models.py` and `mapkit/`; `mapkit/blocks.py` builds the Argentine city blocks. In `map3d/`, `Sun.tsx` casts shadows close up on computers only, `CameraRig` leans the camera as it nears, `ribbon.ts` draws roads and rivers, and `townNear()` keeps real streets on phones for close views. Measured 58 to 60 fps on an Intel integrated GPU; not measured on a phone.
- Start of turn (2026-12-23): `turnDeal.ts` says which card is on the table and scrolls the map and the card into view; `TurnBanner` announces the turn and place over the map and `TurnBand` heads every card, online too. From 1024 px the card sits beside the map, which fills the window; below that it is a bottom sheet with the map in sight above. Presentation only, so `CONQUEST_RULES` did not change.
- Known open points: nothing was tried on a real phone; the terms page needs the owner's legal review; there is no button to delete an account; "Independientes" spills slightly in the Congress briefing at 390 px in Spanish.
