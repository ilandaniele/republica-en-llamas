# Plan de expansión — diciembre 2026

Pedido del dueño (18/12/2026): Congreso más realista, inflación, indicadores en mobile, atentados y seguridad, arte, mapa estratégico, carrera desde civil, modo guerra, multijugador, 3D y expansión de revueltas.

## Diagnóstico del código actual

| Tema | Estado hoy | Archivo |
| --- | --- | --- |
| Ley siempre a favor | El jugador siempre impulsa la ley. Solo elige cuánto negociar o pasarla por DNU. No hay retirar ni vetar. | `packages/game-engine/src/congressSession.ts:139`, `events/laws.ts:3` |
| Ley no se entiende | Antes de votar se muestran solo título y cuerpo; los efectos aparecen recién después, con etiquetas fijas en castellano. | `apps/web/src/features/game/congress/NegotiationPanel.tsx:44`, `ResultPanel.tsx:57` |
| Mismos votantes siempre | Oficialismo vota 100% sí y oposición 100% no; solo varían los independientes. Sin ausencias, fugas ni quórum. | `congressSession.ts:153` |
| Cámaras irreales | `TOTAL_SEATS = 538` (número del colegio electoral de EE. UU.). Argentina: 257 diputados y 72 senadores, quórum 129 y 37. | `constants.ts:155` |
| Código viejo sin usar | `calculateVote` ya modelaba abstenciones y fugas, pero el juego no lo llama. | `congress.ts:5` |
| Referéndum | Solo existe como texto de cartas. | `events/*.ts` |
| Inflación siempre sube | La aceleración por expectativas solo actúa cuando sube (`gap > 0`); las cartas suben el déficit 2:1 y eso eleva el objetivo cúbico; los shocks son casi todos inflacionarios; en difícil solo se escalan las subas. | `inflation.ts:20-30`, `gameLoop.ts:225-273, 624` |
| Indicadores en mobile | El panel queda apilado debajo de la carta, sin plegar. | `GameScreen.tsx:161`, `VariablesPanel.tsx:67` |
| Seguridad / atentados | Solo existe `crime` (inseguridad del país). No hay seguridad personal ni final por atentado. | `world/crime.ts`, `gameOver.ts:5` |
| Arte | 385 webp pixelados generados afuera e importados con `scripts/pixel-art.py`. | `apps/web/public/illustrations/` |
| Mapa | Ya existe el GeoJSON de 24 provincias (IGN, CC BY 4.0) y un mapa pixelado para el escrutinio. | `art/geography/`, `features/game/election/` |
| Carrera / multijugador / 3D | Hay modo Carrera (intendente → presidente). No hay multijugador ni librerías 3D. | `docs/carrera-politica.md` |

## Cómo funciona la ley argentina (base del rediseño)

- Diputados: 257 bancas, quórum 129. Senado: 72 bancas (3 por provincia y CABA), quórum 37 (CN art. 64).
- Mayoría simple de presentes por regla general; absoluta de la totalidad para coparticipación y algunas leyes especiales; dos tercios para insistir tras un veto (art. 83) y para declarar la necesidad de reforma constitucional (art. 30).
- El proyecto pasa por las dos cámaras; si la revisora lo cambia, vuelve a la de origen (art. 81).
- El Presidente promulga o veta total o parcialmente; sin respuesta en 10 días hábiles hay promulgación tácita (art. 80).
- Consulta popular (art. 40, ley 25.432): la vinculante solo la convoca el Congreso (voto obligatorio, si gana el sí es ley); el Presidente solo puede convocar una **no vinculante**, que da presión política pero no obliga al Congreso.
- DNU (art. 99 inc. 3, ley 26.122): prohibido en materia penal, tributaria, electoral y de partidos; rige hasta que ambas cámaras lo rechacen.
- En la práctica: sesiones caídas por falta de quórum, ausencias, abstenciones (cuentan como presentes y actúan como "no" cuando el umbral es de presentes), fugas y votos negociados con gobernadores.

## Fases

### Fase 1 — Arreglos de juego (se puede hacer ya, sin costo)

1. **Congreso realista** (`congressSession.ts`, panel del Congreso).
   - Dos cámaras con números reales y quórum. Si no hay quórum, la sesión cae.
   - Cada bloque vota con una lealtad que depende de popularidad, estabilidad y estrés: oficialistas pueden abstenerse o votar en contra; opositores blandos pueden votar a favor.
   - Ausencias al azar (enfermedad, "estrés por las medidas") que crecen cuanto peor te va.
   - Umbral según el tipo de ley (simple, absoluta, dos tercios).
   - Todo con el RNG con semilla, así los replays y la validación del servidor siguen funcionando.
2. **Elegir qué hacer con la ley**: impulsarla, retirarla, o (si la impulsa el Congreso) vetarla. Insistencia con dos tercios.
3. **Explicar la ley**: texto llano de qué cambia y vista previa de efectos antes de votar (claves i18n nuevas, efectos con i18n).
4. **Consulta popular no vinculante** si la ley cae: cuesta un turno y estabilidad; si gana (según popularidad), la siguiente sesión tiene bonus de votos; si pierde, golpe de popularidad.
5. **Inflación**: aceleración simétrica (también baja por expectativas), algún shock desinflacionario, escalado de dificultad para subas y bajas, y una prueba de simulación: con decisiones ortodoxas la inflación tiene que bajar.
6. **Indicadores plegables en mobile**: barra compacta con los 4-5 indicadores clave siempre visible y el panel completo desplegable (`<details>` o botón con `aria-expanded`).
7. **Atentados y seguridad personal**: nuevo indicador "Seguridad presidencial"; cartas de atentado en lugares concretos (ficticios, sin recrear tragedias reales); opción de contratar custodia (cuesta presupuesto); si la seguridad está muy baja y sale un atentado, nuevo final de partida.

Cada punto lleva pruebas en el motor y en web, y actualización de `CLAUDE-HANDOFF.md`.

### Fase 2 — Arte (requiere tu aprobación: generación paga)

- Que marques cuáles dibujos se ven peor (o los 20 más visibles: carta de evento, retratos de presidentes, escenarios).
- Definir una guía de estilo única y regenerar por tandas con el pipeline existente (`art/raw/` → `scripts/pixel-art.py`).

### Fase 3 — Modo Conquista (mapa estratégico, un jugador)

- Mapa de las 24 provincias con el GeoJSON existente; click y zoom a una provincia; color por partido gobernante (libertario violeta, PJ azul, etc.).
- Empezás como civil: afiliarte a un partido o fundar el tuyo; acciones por turno (militar, recaudar, armar alianzas) hasta ganar gobernaciones y la presidencia.
- Puntaje por turnos en el poder; si lo perdés, dejás de sumar.
- Reutiliza cartas, la seguridad personal de la fase 1 y el motor de turnos.

### Fase 4 — Guerra, multijugador, 3D y revueltas

- **Modo guerra por regiones**, simple: entrenar tropas, desarrollar medicamentos, mover ejércitos entre provincias vecinas, combate con dados. Mecánicas propias, sin copiar nombres ni reglas exactas de otros juegos.
- **Multijugador**: partidas por turnos en el servidor (Cloudflare Durable Objects, uno por partida), cada jugador arranca como civil y compite por la presidencia.
- **3D**: vista del mapa con Three.js / React Three Fiber (dependencia nueva, requiere aprobación).
- **Expansión "Revueltas"**: si perdés el país, seguís jugando como resistencia para recuperarlo.

## Decisiones que necesito del dueño

1. Arrancar con la fase 1 (recomendado) y en qué orden.
2. Fase 2: qué dibujos rehacer y presupuesto de generación.
3. Fases 3-4: confirmar que el Modo Conquista es un modo aparte (no reemplaza el juego actual) y aprobar nuevas dependencias (3D) e infraestructura (Durable Objects) cuando lleguemos.
