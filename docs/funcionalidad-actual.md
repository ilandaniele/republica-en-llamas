# República en Llamas — qué hace el juego hoy

Documento para el dueño del juego, no para programadores. Describe lo que el juego hace **hoy (22 de diciembre de 2026)**, revisado contra el código y no solo contra las notas de cada cambio. Cuando algo existe en el código pero no se ve o no funciona, se aclara. Las rutas entre comillas invertidas (`así`) indican dónde vive cada cosa, por si querés pasárselas a quien programe.

---

## 1. Resumen del juego y de sus modos

República en Llamas es un juego de supervivencia política argentina. Se juega en el navegador (web) y tiene un prototipo de app para celular. Hay dos grandes familias de juego:

- **Modo clásico (cartas):** sos presidente. Cada turno te llega una carta con un problema y elegís qué hacer. Tenés que sostener la economía, la paz social y la aprobación hasta las elecciones.
- **Modo Conquista:** una vida política sobre un mapa de las 24 jurisdicciones. Podés arrancar como un civil con un trabajo y escalar hasta la presidencia, o arrancar ya como un presidente histórico. El país tiene su economía, sus protestas y sus elecciones, y puede terminar en una guerra.

La **pantalla de inicio** es un menú: seis modos a la izquierda (arriba en el celular) y, al lado, lo que ese modo necesita para empezar. Si hay partidas en curso, sale un botón «Continuar» por cada una.

Dentro de esas familias existen estas formas de jugar:

| Modo | Dónde se entra | Qué es |
|---|---|---|
| Clásico | Inicio → elegir presidente | La partida de cartas como presidente, en 4 dificultades |
| Desafío diario | Botón en el inicio | La misma partida clásica para todos ese día (misma semilla) |
| Crisis Express | Opción paga | Partida clásica corta y cronometrada (45 s por turno) |
| Escenarios históricos | Inicio → Histórico | 14 épocas reales (1975 a 2024), cada una con su arco y sus reglas |
| Modo carrera | Inicio → Carrera | Empezás como intendente, gobernador o ministro y subís hasta presidente; después se juega como el clásico |
| Práctica de debate | Botón en el inicio (`/debate`) | Un debate presidencial suelto, para practicar |
| Tu historia | `/jugar` | El juego sin límite de turnos: elegís un civil, alguien importante o un presidente, y la época |
| Partida online | `/jugar/online` | De 1 a 6 personas en una sala, con bots si querés, y turnos simultáneos |

Además, el modo clásico tiene sistemas de **"país y mundo"**: diplomacia con 13 países, pandemia, guerra (Malvinas o un frente extranjero), inseguridad y malestar en 6 provincias. Todo esto vive en `packages/game-engine/src/world/`.

---

## 2. Modo clásico

### 2.1 Cómo es un turno

- Cada turno sale **una carta** con 2 a 4 opciones (la gran mayoría tiene 3). Elegís una y confirmás. Hay atajos de teclado.
- Después de cada decisión "el mundo se mueve": avanzan las crisis, la inflación se acomoda según déficit, confianza de los mercados y fortaleza de la moneda, el déficit alto baja un poco solo, se aplican la regla del escenario, la pandemia, la guerra, la inseguridad y las provincias, y baja un poco tu seguridad personal.
- Hay un 7 % de chance por turno de un **shock externo** al azar (12 tipos, buenos o malos, de 1 a 5 turnos). Se ven como chips con los turnos que les quedan.
- Al final de cada turno aparece una pantalla de resumen con la Plaza de Mayo según el ánimo del país, el titular de La Gaceta y lo que cambió.
- **Mapa del país:** al lado de la carta (debajo, en pantallas chicas) está el mismo mapa 2D/3D de Conquista. Cada provincia lleva el color del partido que la ganaría hoy según tu popularidad, se marca dónde pasa la carta y, después de decidir, qué cambió ahí. Es solo una vista: no se dan órdenes. Se puede ocultar.
- **Guardado:** siempre queda en el navegador. **Con sesión iniciada también se guarda en tu cuenta** al terminar cada turno, para seguir en otro dispositivo. Hay **una partida en curso por modo** (clásico y carrera), tabla `run_saves`. Si dos dispositivos tienen partidas distintas del mismo modo, el juego pregunta con cuál seguís y la otra se borra. Al terminar, la copia de la cuenta se borra; si empezás otra, la reemplaza. Al cerrar sesión, la partida sale del navegador y queda en la cuenta.
- **Calendario:** por defecto 3 turnos por mes desde enero de 2024 (los 40 turnos hasta la elección son unos 13 meses). En los escenarios históricos suelen ser 2 turnos por mes.

### 2.2 Qué carta sale

- El sorteo es ponderado: una carta no se repite durante 6 turnos y tiene menos chances durante 10.
- Si la economía está mal salen más cartas económicas; si la aprobación está baja, más cartas sociales.
- Si 2 o más indicadores están por debajo de 25, sale una **carta salvavidas**. También salen salvavidas garantizados cada 3 / 6 / 10 turnos (Fácil / Normal / Difícil); en dificultad Crisis nunca.
- Cada 4 turnos se fuerza una **sesión del Congreso** (5 leyes que rotan).
- En los escenarios históricos, las categorías de la fase actual de la historia salen 3 veces más.

### 2.3 Las cartas

Hay **1.654 cartas** en total: 597 económicas, 487 políticas, 321 sociales, 215 internacionales y 34 de crisis. Las principales fuentes:

- **Agendas por presidente** (`packages/game-engine/src/events/presidentExpansion.ts`): 1.200 cartas (12 agendas × 50 temas × 2 pasos). Cada presidente tiene unas 100–110 cartas propias que salen 4 veces más seguido.
- **Historias de presidentes** (`packages/game-engine/src/events/presidentStories.ts`): 100.
- Cartas argentinas (52), de crisis (31), escándalos (20), políticas, económicas, sociales e internacionales (unas 15–21 cada una), leyes (18, más las 5 de las sesiones del Congreso, que van aparte), personajes (15), conspiraciones (15), carrera (15), vecinos (15), diplomacia (14), guerra (19), pandemia (9), seguridad (8), seguridad presidencial (7), salvavidas (6), Malvinas (4), guerra nuclear (3), debate (3), partidos (10).
- **719 cartas dependen de una decisión anterior** (consecuencias en cadena).
- **Personajes recurrentes** con cadenas de 3 cartas: Luis Caputo, Pablo Moyano, Cristina Pérez (periodista), Kristalina Georgieva y Axel Kicillof.
- **Atentados contra el presidente:** 4 cartas de ataque y una de amenaza previa. Con seguridad 50 o más el atentado fracasa; por debajo de 12 (y solo si antes salió la amenaza) matan al presidente; en el medio, queda herido.
- **Cartas de mundo:** 54 cartas que solo aparecen en ciertas condiciones (guerra activa, pandemia activa, una provincia con malestar arriba de 45, etc.).

### 2.4 Indicadores

Todos van de 0 a 100 salvo que se diga otra cosa. Los valores iniciales cambian con la dificultad (Fácil / Normal / Difícil / Crisis).

**Políticos**
- **Aprobación popular:** arranca en 72 / 50 / 35 / 20.
- **Estabilidad social (paz social):** 75 / 55 / 40 / 25.
- **Credibilidad mediática:** 65 / 45 / 30 / 15.
- **Seguridad presidencial:** 75 / 65 / 55 / 45; baja sola si hay poca aprobación, mucha inseguridad o poca estabilidad.
- **Decretos de emergencia:** un contador (se pone rojo arriba de 2).

**Económicos**
- **Inflación:** de −20 a 200; arranca en 4 / 12 / 22 / 38. Bajo cero se muestra como "Deflación". Al tocarla se abre el **desglose de inflación** con 9 factores (tu decisión, déficit, desconfianza, moneda débil, shocks, expectativas, desaceleración natural, contexto del escenario y límites).
- **Déficit público:** 15 / 40 / 55 / 68.
- **Confianza de los mercados:** 72 / 50 / 35 / 20.
- **Fortaleza de la moneda:** 75 / 55 / 40 / 25.
- **Reservas internacionales:** 80 / 50 / 30 / 15.
- **Crecimiento del PBI:** de −10 % a +10 %.

No existen indicadores separados de "dólar" ni de "pobreza": la economía se resume en esos seis números.

**Congreso**
- Dos cámaras: Diputados (257 bancas, quórum 129) y Senado (72, quórum 37), divididas en oficialismo, independientes y oposición (blanda y dura).
- Contador de leyes aprobadas.

**País y mundo**
- Población: sanos, infectados, muertos y heridos (sobre 46 millones).
- Inseguridad (arranca en 35; arriba de 60 resta aprobación y estabilidad).
- Pandemia: 4 políticas (cuarentena estricta, cuidado focalizado, todo abierto y "quilombo sanitario"), cansancio, vacunación y saturación hospitalaria.
- Guerra: Malvinas o una guerra extranjera, con tropas, fuerza enemiga y avance. Ganar o perder cambia indicadores pero no termina la partida.
- Diplomacia: 13 países en 3 bloques (Occidente, vecinos, eje oriental), cada uno con relación de −100 a +100, y acuerdos comerciales que pagan un poco por turno.
- 6 provincias (Buenos Aires, Córdoba, Santa Fe, Mendoza, Tucumán, Neuquén) con su malestar; arriba de 70 restan estabilidad.

**Resúmenes en pantalla:** tira superior con Aprobación, Paz social, Mercados y Reservas; barra de **Tensión**; el **Termómetro nacional** (ESTABLE / CALIENTE / EN LLAMAS / COLAPSO INMINENTE); insignia de **RACHA ×N** cuando mejorás todo varios turnos seguidos.

### 2.5 Dificultades

- Fácil, Normal, Difícil y Crisis. Los efectos malos se multiplican por 0,5 / 1 / 1,3 / 1,6.
- En Fácil se marca con una ⭐ la opción más segura.
- Las cartas de crisis tienen cuenta regresiva en todas las dificultades menos Fácil; si se acaba el tiempo, perdés 10 de aprobación y se elige la peor opción.

### 2.6 Congreso, debate y elecciones

**Sesión del Congreso** (`packages/game-engine/src/congressSession.ts`, `apps/web/src/features/game/congress/`), en cuatro fases:

1. **Negociación:** 3 puntos para gastar en llamar al bloque radical (+8 a 12 votos, −5 aprobación), ofrecer partidas presupuestarias (+10 a 15, +3 déficit), cadena nacional (+3 a 7, −8 credibilidad) o negociar con gobernadores (+6 a 10, −2 reservas, −3 aprobación). También podés firmar un **DNU** (pasa la ley al toque, pero −15 estabilidad y −12 credibilidad; no vale para leyes penales, tributarias ni electorales) o retirar el proyecto.
2. **Votación:** banca por banca, con ausencias y abstenciones; un bloque puede retirarse para romper el quórum. Hay mayoría simple, absoluta o de dos tercios.
3. **Indecisos:** si la diferencia es chica, 3 de 10 legisladores con nombre piden algo a cambio; aceptás, rechazás o lo dejás al azar.
4. **Resultado:** si perdés podés llamar a una **consulta popular**. Las leyes de la oposición que se aprueban se pueden firmar o vetar.

**Elecciones del mandato** (`packages/game-engine/src/gameLoop.ts`):
- Turnos 15–20: elecciones de medio término.
- Turno 36: campaña. Turnos 37–39: **debate presidencial** en 3 rondas contra 3 rivales (defender, contraatacar, desafiar o proponer); ganarlo suma 60 puntos y perderlo resta 60.
- Turno 40: resultado. Ganás si tenés aprobación mayor a 45 y mercados mayor a 35. Ganar termina la partida como **"Mandato cumplido"**.
- Si perdés: −15 aprobación, −10 estabilidad y 8 turnos de "pato rengo" (−3 aprobación y −2 estabilidad por turno), y después la partida termina como derrota electoral.
- **Noche electoral** (`packages/game-engine/src/electionNight.ts`): escrutinio animado en las 24 jurisdicciones, con 5 partidos y mapa por distrito. El ganador ya está decidido por la regla del turno 40; la animación es el "show".

**Acciones de prensa** (`packages/game-engine/src/press.ts`, panel en `apps/web/src/features/game/press/`), en clásico y carrera:
- Conferencia, campaña oficial, silencio oficial y abrir los números. Una cada 4 turnos; no gasta el turno y la carta no cambia. El panel muestra el efecto de ahora y el que viene después.
- Cerradas en veda electoral (turnos 37 a 40) y con una ley en sesión; en los cargos previos a la presidencia no hay veda. Si un indicador no puede pagar el costo, no se puede usar.
- El servidor las repite al validar la partida, así que valen para el ranking y el desafío diario.

### 2.7 Ayudas y color

- **El Gordo Aníbal** (`packages/game-engine/src/anibal.ts`): un comentarista de radio que tira chistes según cómo va el país. Solo en castellano.
- **Consejo del gabinete** (`packages/game-engine/src/cabinetAdvice.ts`): en las cartas normales, hasta 2 de los 5 personajes recomiendan una opción según sus intereses.
- **Tutorial** de 5 pasos.
- **Práctica de debate** (`/debate`): se abre desde el inicio, con los presidentes que tenés disponibles y rivales nuevos cada vez.
- **Diario de decisiones:** una línea por turno con los 2 efectos principales; marca el turno más dañino y las crisis.
- Detalles: avisos en los turnos 10/20/30/40, un dólar flotando cuando la inflación pasa 50, una multitud con antorchas con aprobación 0 y papelitos cuando se aprueba una ley.

### 2.8 Crisis

Hay 5 crisis (`packages/game-engine/src/crises.ts`): deuda, espiral hiperinflacionaria, estallido social, rebelión legislativa y juicio político. Cada una se dispara por un indicador, tiene una cuenta regresiva de 3 a 5 turnos, su alerta y su pantalla, y trae sus cartas propias. Hoy **solo el juicio político termina la partida** si no se resuelve.

### 2.9 Finales

| Final | Cuándo pasa |
|---|---|
| Hiperinflación | Inflación mayor a 150 |
| Espiral deflacionaria | 3 turnos seguidos con inflación debajo de −10 |
| Colapso de popularidad | Aprobación debajo de 5 durante 3 turnos |
| Colapso social | Estabilidad en 0 |
| Default / quiebra | Reservas en 0 y mercados debajo de 10 |
| Juicio político | La crisis de juicio político dura 3 turnos |
| Asesinato | Atentado fatal |
| Derrota militar | Seguir la escalada en la cadena de cartas de Malvinas |
| Aniquilación nuclear | Desafiar el ultimátum nuclear durante una guerra |
| Derrota electoral | Al terminar el período de pato rengo (como mucho, turno 47) |
| Mandato cumplido (ganar) | Ganar la elección del turno 40 (o pasar el turno 15 en Crisis Express) |

### 2.10 Puntaje y pantalla final

- **Puntaje** (`packages/game-engine/src/scoring.ts`): turno × 100, más aprobación × 2, estabilidad × 1,5 y mercados × 1,5, más 50 por ley aprobada, menos 75 por decreto, menos inflación × 10, menos déficit × 5, más o menos el bono del debate. Crisis Express lo duplica.
- **Arriba de todo:** puntaje, récord anterior (o aviso de récord nuevo) y los botones para seguir. En PC quedan fijos al costado.
- **Tapa de diario** con titular según el final y un repaso de las 3 decisiones que más pesaron.
- **Informe final:** dificultad, indicadores, resultado del debate, mejor momento, el "error fatal" y una línea de "Si hubieras…" para 27 cartas puntuales.
- **Así quedó el país:** el mapa con el que terminaste.
- **Medallas de la partida:** Superviviente, Economista, Popular, Crisis Express y Resistencia.
- **Botones:** jugar de nuevo, guardar en el ranking (con cuenta), historial y **rebobinar la última decisión** (juega una alternativa que no cuenta para el ranking).
- **Compartir:** copiar texto, X, WhatsApp o una imagen PNG "EDICIÓN ESPECIAL" con los números finales.

### 2.11 Presidentes

Hay **12 presidentes** (`packages/game-engine/src/presidents.ts`):
- **Gratis:** Milei, Massa y Kicillof.
- **Con Acceso Total:** Bullrich, Bregman, Schiaretti, Larreta, Néstor Kirchner, Cristina Kirchner, Macri, del Caño y Grabois.
- Seis tienen bonos y castigos iniciales (por ejemplo, Milei +15 mercados y −10 aprobación; Massa al revés). Todos tienen su agenda de cartas propias.

### 2.12 Escenarios históricos

Hay **20 escenarios** (`packages/game-engine/src/constants.ts`). En la web siempre arrancan en dificultad Difícil. Se desbloquean con **Acceso Total**, lo único que hoy vende la tienda. Cada uno tiene indicadores iniciales propios, un arco de 3 fases, una regla por turno (por ejemplo, la hiperinflación suma 2 % por turno) y 2 shocks de arranque (`packages/game-engine/src/scenarioShocks.ts`). Malvinas arranca con guerra y La Cuarentena con pandemia.

| Escenario | Años |
|---|---|
| La década infame | 1930 |
| La Argentina peronista | 1946–1951 |
| Desarrollo o golpe | 1958–1962 |
| El regreso | 1973–1974 |
| El Rodrigazo | 1975 |
| Malvinas | 1982 |
| La Primavera Democrática | 1983–1987 |
| La Hiperinflación | 1989 |
| La Convertibilidad | 1991–2001 |
| El Corralito | 2001 |
| Después del derrumbe | 2002–2003 |
| El Viento de Cola | 2003–2007 |
| La Guerra del Campo | 2008 |
| El Cepo | 2011–2015 |
| La salida del cepo | 2015–2017 |
| La Corrida Cambiaria | 2018–2019 |
| La Cuarentena | 2020–2021 |
| Guerra en Ucrania | 2022 |
| La Motosierra | 2023–2027 |
| Conflicto Irán 2024 | 2024 |

Hay 20 **logros por escenario** (bloqueado, jugado o ganado, con mejor puntaje), que se ven en el Historial.

### 2.13 Desafío diario y Crisis Express

- **Desafío diario** (`packages/game-engine/src/dailyChallenge.ts`): todos reciben la misma semilla según la fecha (UTC), en Normal, sin escenario, sin Crisis Express y sin carrera. Elegís presidente. Tiene su propio filtro en el ranking ("Desafío de hoy"), que guarda solo la mejor partida de cada jugador.
- **Crisis Express:** 45 segundos por turno (90 con la opción de tiempo extendido), efectos × 1,5, puntaje × 2, termina a los 15 turnos.
- **Límite diario de partidas guardadas** (`apps/api/src/tickets.ts`): 3 cada 24 horas para cuentas gratis y 30 con Acceso Total. Al llegar al límite aparece el cartel "Límite diario alcanzado", que a las cuentas gratis les ofrece Acceso Total.

---

## 3. Modo carrera (del clásico)

Vive en `packages/game-engine/src/career.ts`, `packages/game-engine/src/careerContent.ts` y `apps/web/src/features/home/CareerSetup.tsx`.

- **Arranque:** elegís empezar como **intendente, gobernador o ministro nacional**. Se guarda igual que el clásico (ver 2.1), no entra en el ranking y no se combina con Crisis Express ni escenarios.
- **Indicadores propios:** Gestión, Alianzas, Presupuesto, Integridad y Apoyo público.
- **Cartas:** 4 temas por cargo, cada uno con 4 caminos: resolver con fondos propios, negociar, auditar o repartir cargos.
- **Ascensos:** en las decisiones 6, 9, 12 y 15 de cada cargo aparece una carta de ascenso. Hay que cumplir mínimos (por ejemplo, para pasar de intendente: Gestión 55, Alianzas 45, Presupuesto 15, Integridad 45, Apoyo 50). Postularse sin cumplirlos cuesta apoyo y alianzas.
- **Camino:** intendente → gobernador → ministro → **presidente**. Al llegar, se juega una partida clásica normal, con un bono de puntaje por turnos de carrera y por ascensos.
- **Se termina** si te quedás sin presupuesto, si la integridad o el apoyo caen a 10 o menos, si te bajás, o si llegás a la decisión 15 de un cargo sin ascender ("estancado").
- **Pantalla final** con el recorrido, el último cargo, la cantidad de ascensos y el puntaje.

---

## 4. Conquista (un jugador)

Es un juego aparte, sobre el mapa de las **24 jurisdicciones**. El motor está en `packages/game-engine/src/conquest/` y la pantalla en `apps/web/src/features/conquest/`. Es gratis; solo los escenarios históricos se pagan.

### 4.1 Cómo se arranca

La pantalla de inicio (`apps/web/src/features/conquest/ConquestSetup.tsx`) primero pregunta **cómo querés empezar**:

- **Modo historia:** sos un civil sin cargo ni fama. Ponés tu nombre y tu provincia de origen, y elegís una época: "Carrera libre — hoy" (el mapa actual, con partidos y gobernadores ficticios pero plausibles) o uno de los 20 escenarios históricos.
- **Modo leyenda:** sos el presidente de una época (Isabel Perón en 1975, Galtieri en 1982, Alfonsín en 1983 y 1989, Menem, De la Rúa, Néstor y Cristina Kirchner, Macri, Alberto Fernández o Milei). Ya gobernás desde la Capital, con su partido y sus aliados, y tenés que ganar la reelección. Se abre cuando tenés algún escenario histórico desbloqueado.
- **Ciudadano de a pie:** no podés afiliarte, fundar un partido ni tener cargos. Ver 4.13. Se puede jugar hoy o en cualquier época que tengas desbloqueada.

Además hay una casilla **"Empezar en guerra"**. Si no la marcás, el país arranca en paz y la guerra puede estallar sola (ver 4.9).

| Arranque | Fondos | Fama | Seguridad | Partido |
|---|---|---|---|---|
| Civil (Modo historia) | 40 | 0 | 50 | Ninguno |
| Ciudadano de a pie | 40 | 0 | No se usa | Ninguno, nunca |
| Presidente (Modo leyenda) | 60 | 90 | 70 | El de la época |

**Escenarios** (`packages/game-engine/src/conquest/scenarios.ts`): cada época trae el voto aproximado de cada partido, el gobernador de cada provincia, un malestar propio y cartas que salen más seguido. En 1982 la "Junta Militar" ocupa el lugar de un partido y no te podés afiliar a ella. Los números están ajustados para que la partida sea jugable: no son datos electorales reales. Con escenario, la pantalla muestra el año y cada turno es medio año.

### 4.2 Turnos

- Una partida clásica dura **40 turnos** (el modo de hoy no tiene límite, ver 4.14), con **elecciones cada 4** y **2 acciones por turno**.
- Cada turno, desde el primero, sale **una carta de conquista** que hay que responder. Un cartel sobre el mapa anuncia el turno y el lugar, la cámara va hacia ahí y la carta se reparte: al costado del mapa en pantallas grandes, desde abajo en el teléfono, siempre con el mapa a la vista. Si el turno trae dos cartas, dice cuál es cada una. No gasta acción. Si sos presidente, además te llega una carta del modo clásico (ver 4.8).
- Al cerrar el turno se cobran sueldos y ganancias, se mueve la economía, cambian el malestar y los apoyos, actúan las fuerzas hostiles si hay guerra, se vota si toca y sale la carta siguiente.

### 4.3 Cargos y acciones básicas

La carrera, paso a paso:

1. **Afiliarte** a un partido establecido, o fundar el tuyo.
2. **Presidir la sección local** del partido. Es una votación de afiliados: cuesta 5 de plata y una acción, y tenés entre 35 % y 95 % de chances según tu fama y el apoyo del partido en tu provincia. Si ganás, sumás 4 de fama y 2 de apoyo, y en las elecciones te sigue un 15 % más de los votantes del partido. Si perdés, podés volver a probar a los 2 turnos. Quien fundó su partido, o ya tuvo un cargo, se saltea este paso.
3. **Concejal**, después **intendente** y después **gobernador**.
4. **Diputado, senador o presidente**, el que prefieras. Desde ahí se puede variar: pasar de una banca a otra, volver a una gobernación o a una intendencia, o ir por la presidencia.

Se avanza de a un paso, pero los pasos ya ganados quedan abiertos aunque pierdas el cargo. Si tenés un cargo y competís por otro, al perder te quedás sin ninguno: el juego lo avisa antes. Para **candidatearte** necesitás partido y esta fama:

| Cargo | Fama para postularte | Puntos por turno | Sueldo por turno | Seguridad que perdés por turno |
|---|---|---|---|---|
| Civil | — | 0 | 0 | 0 |
| Concejal | 5 | 1 | +2 de plata | 0 |
| Intendente | 18 | 2 | +4 de plata | −1 |
| Gobernador | 40 | 5 | +8 de plata | −2 |
| Diputado | 45 | 5 | +6 de plata | −1 |
| Senador | 52 | 6 | +8 de plata | −1 |
| Presidente | 60 | 10 | +10 de plata | −3 |

- Con cualquier cargo ganás +1 de fama por turno, pero **gobernar desgasta**: tu partido pierde 1 punto de apoyo por turno en tu provincia, o en todo el país si sos presidente.
- Las acciones locales se hacen en tu provincia y sus vecinas. Si sos presidente o candidato a presidente, en todo el país.
- Los ingresos se achican cuando la inflación está alta (ver 4.5).

| Acción | Costo | Qué hace |
|---|---|---|
| Afiliarte | Gratis | Entrás a uno de los 6 partidos establecidos. +3 fama. No hay acción para irte |
| Fundar partido | 30 de plata | Partido propio, con nombre y uno de 5 colores. +2 fama y +6 de apoyo en tu provincia |
| Militar | Gratis | +2 a 4 de apoyo (menos si ya tenés mucho) y +2 fama |
| Hacer campaña | 10 de plata | Con candidatura: +4 a 7 de apoyo y +3 fama |
| Recaudar fondos | Gratis | 8 de plata, más 3 a 15 según tu cargo, más 0 a 4 al azar |
| Presidir la sección | 5 de plata | Votan los afiliados de tu provincia (ver arriba) |
| Candidatearte | Gratis | Elegís a qué cargo ir entre los que tenés abiertos |
| Contratar custodia | 20 de plata | +25 de seguridad |

Las acciones de tu trabajo, del partido, del gobierno y de las tropas están en las secciones que siguen.

### 4.4 Trabajos y vida del personaje

Hay **12 trabajos** en 4 grupos (`packages/game-engine/src/conquest/trades.ts`). Trabajar gasta una acción, paga y puede subirte de **rango**, de 0 a 5. También podés no tener ninguno y vivir de la política.

| Grupo | Trabajo | Cada jornada de trabajo | Chance de ascenso | Lo que lo hace distinto |
|---|---|---|---|---|
| Barrio | Laburante | +8 de plata, +1 fama | No asciende | Sueldo seguro, sin riesgos. **Recuperar una fábrica cerrada**, desde el primer día y cada 4 turnos |
| Barrio | Médico | +7 de plata, +1 fama | 40 % | **Abrir una salita:** baja el malestar, y una parte baja para siempre. En guerra es un hospital de campaña gratis |
| Barrio | Docente | +5 de plata, +1 fama | 50 % | **Centro de estudiantes:** suma apoyo a tu partido cada turno, aunque cambies de trabajo |
| Fuerzas | Militar | +2 de plata, +1 fama | 50 % | Con rango 2 manda al Ejército en su provincia y hace ayuda social en paz |
| Fuerzas | Policía | +2 de plata, +2 fama | 50 % | Con rango 2 manda a la Policía, trata las protestas y hace operativos de prevención |
| Fuerzas | Espía | El primer turno paga el curso de la SIDE (−15); después, +4 de plata | 40 % | **Espiar al gobernador:** le saca 3 de apoyo y te suma 5 de calor |
| Fama | Periodista | +5 de plata, +2 fama, −2 seguridad | 40 % | **Publicar una investigación:** hunde al gobernador y te da 3 de fama, pero perdés 8 de seguridad |
| Fama | Deportista | +6 de plata, +5 fama | 60 % | **Partido a beneficio** cada 4 turnos. A los 10 turnos la fama empieza a apagarse |
| Fama | Influencer | +9 de plata, +3 fama | 50 % | **Salir en vivo:** explota (+6 fama) o te cancelan (−8). Pierde 1 de fama por turno |
| Plata | Empresario | −20 de plata, +1 rango seguro | — | Gana 4 de plata por rango cada turno. Puede **invertir** (25 de plata: −8 malestar, +2 apoyo) |
| Plata | Sindicalista | +4 de plata, +2 fama | 50 % | **Llamar al paro:** cada turno que aguanta sube el malestar y mejora lo que cobrás al levantarlo, pero se puede quebrar |
| Plata | Delincuente | +18 de plata, +2 fama, +15 de calor | 40 % | Plata rápida. El golpe puede salir mal: más chance cuanto más calor. **Cobrar protección a los comercios**, cada 3 turnos, con el mismo riesgo |

- Las acciones especiales piden **rango 1**, salvo donde dice otra cosa.
- **Cambiar de trabajo:** el primero es gratis. Después cuesta 10 de plata y 2 de fama por rango, y hay que esperar 5 turnos. Algunos trabajos se ayudan (por ejemplo, de docente a periodista) y arrancás con rango 1. Si volvés a uno viejo, empezás con la mitad de tu mejor rango.
- **Calor policial:** baja 3 por turno. Desde 60 puede caerte la carta de arresto: pagás un abogado o cumplís condena. Con **antecedentes** ya no podés ser militar, policía ni espía.
- **Empresario grande (rango 3 o más):** puede **inyectar capital** (baja la inflación y el dólar) o **fugar capitales** (cobra, pero suben la inflación, el dólar y el desempleo de todos).
- **Tu vida:** un panel plegable guarda los trabajos, los rangos y los cargos que tuviste. Al terminar la partida se muestra como **biografía**.

### 4.5 Economía del país

La economía existe para todos, no solo para el presidente (`packages/game-engine/src/conquest/economy.ts`). Una franja en pantalla muestra **inflación, presión del dólar, desempleo y cuánto rinde tu plata**.

- Arranca con los números de la época y se mueve sola cada turno. El malestar y la guerra la empeoran.
- Con inflación arriba de 40 tus ingresos rinden menos, hasta un piso de 60 %.
- Cada turno hay 6 % de chance de **corrida cambiaria** (+18 de dólar, +10 de inflación) y 6 % de que **entren dólares** (−12 y −5). Con un jugador en la presidencia no salen estos golpes al azar.
- Si la economía se vuelve incontrolable, sube el malestar de todas las provincias y la guerra queda más cerca.

**Medidas del presidente** (`packages/game-engine/src/conquest/measures.ts`). Cada una usa una acción. Alivia ahora y **la cuenta llega 3 turnos después**. No se puede repetir la misma hasta 4 turnos más tarde.

| Medida | Ahora | Después |
|---|---|---|
| Subir la tasa | −6 inflación, −8 dólar, +1 desempleo, −2 aprobación | +1,2 desempleo, +1 malestar |
| Bajar la tasa | −1,5 desempleo, +2 aprobación, +6 dólar | +8 inflación, +3 dólar |
| Emitir pesos | −8 déficit, +3 aprobación, −4 malestar | +18 inflación, +10 dólar, +3 malestar |
| Poner el cepo | −18 dólar, +8 reservas, −5 mercados | Cada turno: −1 mercados, +0,3 desempleo. Levantarlo pega de golpe: +15 dólar, +5 inflación |
| Subsidiar tarifas | −3 inflación, +3 aprobación, −5 malestar, +7 déficit | +6 inflación, +4 déficit, +2 malestar |
| Lanzar obra pública | −2 desempleo, +2 aprobación, −2 malestar, +9 déficit | +3 inflación, +0,8 desempleo |

| Subir impuestos | −9 déficit, −4 aprobación, +3 malestar, −3 mercados | −4 déficit, +0,8 desempleo, +4 mercados |
| Bajar impuestos | +8 déficit, +4 aprobación, −3 malestar, +4 mercados | +4 déficit, −0,8 desempleo, +3 inflación |

Subsidios, obra pública y baja de impuestos no se pueden lanzar con el déficit en 80 o más. Subir y bajar impuestos comparten la espera: no se puede hacer una justo después de la otra.

### 4.6 Partidos, campaña y elecciones

**Los partidos**

- Hay **seis partidos establecidos:** Libertarios, PJ, UCR, PRO, Izquierda y Provinciales. Cada uno lleva **candidatos ficticios con nombre** y **siempre hay alguien gobernando el país** (en los escenarios, al principio, el presidente de la época), con un programa que mueve la economía. Por ejemplo, un gobierno del PJ suma 1,2 de inflación por turno y baja 0,3 el desempleo.
- Cada mandato le cuesta 4 puntos al partido que gobierna, por el resto de la partida. **El bolsillo también vota:** si la economía está mejor que la que recibió, el gobierno suma hasta 6 puntos; si está peor, los pierde. La tira de la presidencia muestra ese número. Además hay un humor del país que cambia de elección en elección (±6).
- **Si te afiliás**, el voto del partido te sigue de a poco: lo tenés entero recién con 30 de fama por encima del mínimo del cargo.
- **Si fundás el tuyo**, todo el voto es tuyo y cada turno en un cargo suma 50 % más de puntos (redondeado para abajo).

- **Podés renunciar a tu partido**, salvo mientras gobernás el país, y después seguir independiente o afiliarte a otro. Cuesta 10 de fama (15 si tenés un cargo) y 4 de apoyo del partido que dejás en tu provincia; perdés candidatura, alianzas y envión, pero conservás el cargo hasta la próxima elección. Si lo habías fundado, el partido se disuelve.

**Manejar tu propio partido** (solo si lo fundaste)

- **Línea política:** moderada, popular, liberal o federal. Cada una suma en unas regiones y resta en otras. Se puede cambiar cada 4 turnos; abandonar una línea que no sea la moderada cuesta 5 de fama.
- **Internas:** cada 8 turnos te desafían. Podés competir o repartir lugares en las listas (15 de plata y 2 de apoyo). Si perdés, otro conduce el partido, y pedir la revancha cuesta 15 de plata.
- **Candidatos a gobernador:** hasta 3 en otras provincias, a 12 de plata cada uno y con al menos 8 % de apoyo ahí. Cada gobernación ganada aporta 2 de plata por turno.
- **Emblema:** 6 dibujos o una imagen tuya (PNG, JPG o WebP de hasta 8 MB). Con cuenta, el emblema viaja con la partida guardada: el servidor vuelve a validar la imagen y, si no entra en los 64 KB, guarda la partida sin ella. Las imágenes elegidas antes de este cambio se quedan en el dispositivo. Los otros jugadores no lo ven.

**Alianzas:** hasta 2, y cada aliado aporta la mitad de su voto. Hay dos tratos: **programa común** (20 de plata una sola vez, se rompe si cambiás de línea o votás en contra) y **plata por turno** (10 de plata de entrada y 3 por turno). Después de una derrota, cada aliado tiene 35 % de chance de irse. Romper vos cuesta 3 de fama. Para presidente, un aliado más grande que tu partido lleva su propio candidato.

**Campaña:** en los últimos 2 turnos antes de votar aparece una **encuesta** que puede errar unos 3 puntos. Si estás en carrera podés hacer **actos** (8 de plata: +2 apoyo, +2 fama y +1 a 3 de envión) y **pautar publicidad** (18 de plata: +4 de envión). El envión tiene tope de ±6 puntos. Los candidatos y el presidente reciben además una **carta de debate** el turno en que se vota.

**El día de la elección**

- **Votás vos:** elegís la boleta de un candidato a presidente o votás en blanco. Tu voto arrastra más puntos cuanta más fama y más gente tenés. Al turno siguiente una carta te lo cobra o te lo agradece. Si votás contra los tuyos, se filtra.
- Si estás candidateado, se juega el cargo nuevo. Si no, la **reelección** del que tenés. **Si perdés por un cargo más alto, también perdés el actual.**
- Concejal y diputado son por proporción: alcanza con 10 % y 18 %. Intendente, gobernador y presidente se ganan superando al rival más fuerte.
- Hay sorpresa: tu resultado se mueve hasta ±6 puntos (±10 para presidente) y el rival suma de 2 a 6 de empujón final. La pantalla muestra una proyección antes.
- Después, cada provincia pasa a manos del partido que lidera ahí.

### 4.7 Malestar y protestas

El malestar de cada provincia sube por una escalera: **calma**, **protesta** (desde 35), **piquetes y disturbios** (desde 45) y **revuelta** (desde 60).

Con gente en la calle pueden actuar el presidente (en todo el país), el gobernador (en su provincia) y los militares o policías con rango 2 (en su provincia; con rango 4, también en las vecinas):

| Respuesta | Malestar | Costo político | Riesgo base de que salga mal |
|---|---|---|---|
| Negociar | −10 | 12 de plata; suma 1 de fama y 1 de apoyo | No tiene |
| Reprimir con la Policía | −20 | −3 fama, −3 apoyo | 35 % |
| Reprimir con Gendarmería | −22 | −4 fama, −4 apoyo | 40 % |
| Reprimir con el Ejército | −28 | −7 fama, −7 apoyo | 50 % |

- El riesgo baja con tu rango y con más policías en la provincia. Si sale mal: +12 malestar, −6 fama y −6 apoyo. El presidente, además, pierde aprobación cada vez que reprime.
- **Estado de sitio** (solo el presidente, con al menos una provincia en disturbios): baja 8 el malestar de entrada y 3 por turno, pero cuesta apoyo, aprobación y mercados cada turno que sigue.

### 4.8 Presidencia

Al llegar a presidente se abre un **gobierno del modo clásico** dentro de la Conquista (`packages/game-engine/src/conquest/presidency.ts`), en dificultad Normal.

- Cada turno llega **una carta clásica** que hay que responder. No gasta acción.
- Una tira muestra aprobación, paz social, mercados, reservas y bancas propias. La inflación está en la franja de economía.
- Las **leyes** abren una **sesión corta**: ves el recuento de votos por cámara antes de votar, podés ofrecer **una concesión** (cada una suma votos y tiene un costo) y llamás a votar o retirás el proyecto. El recuento es el resultado: no hay azar después. A una ley de la oposición la dejás pasar o la **vetás**.
- Además, jugando solo, el Congreso tiene las tres herramientas del clásico:
  - **DNU:** sale sin votar, con −15 estabilidad, −12 credibilidad y los efectos de la ley. No vale para leyes penales, tributarias, electorales ni de la oposición. Muestra los cambios antes de firmar.
  - **Compra de legisladores:** si a tu ley le faltan pocos votos (hasta 6 en Diputados, 3 en el Senado) aparecen 3 indecisos con precio. Cada uno trae a su bloque: +2 votos en Diputados y +1 en el Senado, en las cámaras que falten votar. El que no comprás vota como estaba contado. Se suma a la concesión.
  - **Consulta popular:** solo después de perder. Cuesta −6 estabilidad y muestra la chance, que depende de tu aprobación. Si la ganás, el proyecto vuelve el turno siguiente con 15 votos más; si la perdés, −8 aprobación.
- En una presidencia larga (turnos 36 a 40) ya no salen la campaña, los debates ni la elección del modo clásico: esa carrera se juega en el mapa.
- **La aprobación mueve el mapa:** cada 12 puntos por encima o por debajo de 50 son ±1 de apoyo por turno en todo el país, hasta ±3. Con 55 o más sumás **+4 puntos** por turno.
- Tenés las medidas económicas (4.5), el estado de sitio (4.7) y el mando del Ejército y la Gendarmería (4.9).
- **Si el gobierno colapsa** te sacan: volvés a civil, tu partido pierde 6 de apoyo en todo el país y vos 10 de fama. Si te asesinan en el gobierno clásico, termina la partida.

### 4.9 Fuerzas, órdenes y guerra

**Cómo se llega a la guerra** (`packages/game-engine/src/conquest/collapse.ts`)

- El país entra en **crisis** con 5 provincias en 45 o más de malestar (4 si la economía está fuera de control) o con la Capital en 55 o más.
- Desde ahí corre una **cuenta de 5 turnos** con avisos: protestas, disturbios y pedido de estado de sitio. Cada turno en calma la hace retroceder un paso. Si la crisis sigue después del quinto, estalla la guerra.
- También empieza si marcaste "Empezar en guerra" o si lanzás un levantamiento (4.10).

**Tipos de fuerza**

| Fuerza | En la guerra | Quién la manda |
|---|---|---|
| Ejército | La mejor: +1 en batalla | El presidente en todo el país; los militares con rango |
| Gendarmería | Normal; +1 en provincias de frontera | El presidente en todo el país |
| Policía | Floja: −1 | El gobernador en su provincia; los policías con rango. El presidente no |
| Rebeldes | Normal; más fuertes al defender con malestar alto | La resistencia o un civil con partido y 40 de fama |

- El **gobernador** manda todas las fuerzas del Estado en su provincia. Concejal, intendente y diputado solo mueven 1, 2 o 3 tropas de su provincia, y solo en guerra. Un militar o policía manda desde rango 2, y desde rango 4 también en las vecinas.
- **Órdenes en el mapa:** elegís la fuerza y la cantidad y tocás el destino. **Dorado mueve, rojo ataca.** Funciona en 2D y en 3D. Siempre queda al menos una tropa.
- **Entrenar** da 3 tropas. Cuesta 10 de plata en guerra y **25 en paz**. En paz, además, sube 4 el malestar y tu partido pierde 3 de apoyo ahí.
- **Insumos** (solo en guerra): 15 de plata dan +20 y bajan 5 el malestar donde mandás.

**Batallas** (`packages/game-engine/src/conquest/war.ts`): hasta 6 choques de dados. El defensor tiene +1 y gana los empates. El atacante suma por insumos y por tener más del doble de tropas. Cada batalla tuya gasta 5 insumos.

**Fuerzas hostiles:** los rebeldes reclutan donde hay mucho malestar y los extranjeros reclutan siempre. Atacan cuando tienen 4 tropas o más y superan en número al vecino.

### 4.10 Levantamientos, golpe y resistencia

Un civil sin cargo, con partido y 40 de fama, puede **preparar un levantamiento en secreto** (`packages/game-engine/src/conquest/uprising.ts`):

1. **Armar 4 células secretas.** Cada una cuesta 20 de plata y suma 12 de calor policial.
2. **Que no te descubran.** El riesgo se muestra en pantalla y se tira cada turno, entre 5 % y 75 %. Sube con las células y el calor; baja con el malestar de la provincia y tu seguridad. Si te encuentran perdés las células, 20 de plata, 12 de fama y 5 de apoyo. Podés disolverlas antes, sin recuperar nada.
3. **Levantar tu provincia.** Salen 12 rebeldes contra la guarnición. Antes de confirmar ves la **chance de ganar** y qué perdés. Ayudan el malestar, el apoyo a tu partido (30 % y 60 %) y una fama de 70 o más.
4. **Si ganás**, la mitad de la guarnición vencida se pasa a tu lado y se suman las vecinas con 35 de malestar y 25 % de apoyo. Empieza la guerra civil. **Si perdés** y tu partido no gobierna otra provincia, termina la partida.

- **Con el país ya en guerra** no hacen falta células: si tu partido gobierna provincias fuera de la Capital y no sos presidente, podés declarar la guerra civil con ellas.
- **Golpe:** si sos presidente en guerra y la Capital cae en manos rebeldes, o sale la carta de golpe, te derrocan y pasás a la **resistencia** con base en tu provincia.
- **En la resistencia** no sumás puntos, pero cobrás 4 de plata por turno por provincia. Si te quedás sin ninguna, perdés.
- **Tomar la Capital** te hace presidente, vale **60 puntos** y te da un mandato completo antes de la próxima elección. A cambio, golpea la economía: +10 inflación, +12 dólar y +3 desempleo.

### 4.11 Cartas de conquista

Todas se ven con la ilustración del modo clásico. En pantallas anchas la carta va al lado del mapa; en las chicas se abre encima. Las del turno quedan a la vista después de responder. Hay **108 cartas** (`packages/game-engine/src/conquest/events.ts` y archivos vecinos). No podés elegir una opción que no te alcanza para pagar. En el mapa se marca la provincia de la que habla la carta y, después de responder, qué cambió ahí.

| Grupo | Cantidad | Cuándo salen |
|---|---|---|
| Barrio y militancia | 8 | Mucho siendo civil, casi nunca siendo presidente |
| Generales | 9 | En cualquier momento: marchas, donantes, audios filtrados, inundación, atentado… |
| De tu trabajo | 36 | 3 por cada uno de los 12 trabajos |
| De tu camino | 3 | Arresto (calor de 60 o más), ascenso (militar o policía) y gran negocio (empresario) |
| De la época | 12 | 3 por cada una: dictadura, hiperinflación, 2001 y hoy |
| Países vecinos | 3 | Incursión en la frontera (solo en guerra); refugiados y ayuda extranjera (con el país muy mal) |
| Política | 8 | 3 debates, 4 reacciones a tu voto y la interna |
| Rebelión y golpe | 2 | Solo en guerra |
| Noticias nacionales | 27 | Cartas del modo clásico contadas a quien no es presidente; cada una pasa en su provincia |

Las que más cambian una partida:

| Carta | Al salir | Opción A | Opción B |
|---|---|---|---|
| Atentado en un acto | Con seguridad menor a 15, 60 % de que te maten; si no, −10 seguridad | −20 de plata, +30 seguridad | +4 fama, −5 seguridad |
| Un empresario quiere "colaborar" | — | +20 de plata, −3 fama | +2 fama |
| Te cayó la cana | — | −30 de plata, −30 calor | −5 fama, −50 calor, −10 seguridad y quedás con antecedentes |
| El negocio de tu vida | — | +30 de plata, +5 malestar | +3 fama |
| Rebelión en una provincia | Una provincia con 45 o más de malestar pasa a los rebeldes | −15 de plata, −15 malestar | +3 fama |
| Familias que cruzan la frontera | +6 malestar | −12 de plata, +4 fama, −8 malestar | −3 fama, +3 malestar |
| Levantamiento en la Capital (golpe) | Siendo presidente, con la Capital en 55 o más: te derrocan | +5 fama | +10 de plata |

### 4.12 Puntaje, finales, guardado y ranking

- **Sumás puntos mientras tenés un cargo** (tabla de 4.3), más el bono de presidente con buena aprobación y los 60 de tomar la Capital.
- **Finales:** "Te fuiste del país" (solo el ciudadano de a pie), "Fin del mandato" (turno 40), "Te asesinaron" y "La resistencia cayó". La pantalla final muestra el puntaje, el último cargo ganado y tu biografía.
- **Crónica:** registra elecciones, votos, batallas, medidas, protestas, trabajos y cartas.
- **Guardado:** siempre queda en el navegador. **Con sesión iniciada también se guarda en tu cuenta** al terminar cada turno, para seguir en otro dispositivo. **Una cuenta guarda hasta doce partidas:** «Tus partidas» las muestra con la cara del personaje, el cargo y el turno, y deja seguir otra, borrar una o empezar una nueva. Solo si la misma partida avanzó en dos dispositivos el juego pregunta con cuál seguís.
- **Ranking de la Conquista de 40 turnos:** entran las partidas terminadas que empezaste con la sesión iniciada y conexión, hasta 20 por día y dentro de los 90 días. El servidor **vuelve a jugar todas tus jugadas** y calcula el puntaje. Hay dos tablas de 100: desde civil y desde la presidencia. **Las partidas empezadas con reglas anteriores no entran:** el juego lo avisa en pantalla y ofrece empezar una nueva, con confirmación antes de borrar la vieja.

---

### 4.13 Ciudadano de a pie

Reglas en `packages/game-engine/src/conquest/voter.ts`; pantalla en `apps/web/src/features/conquest/voter/`.

- **El mes:** cada turno pagás los gastos de tu casa. Arrancan en 8 de plata, suben 1 cada 8 turnos (la familia crece) y suben más cuando la inflación se come el sueldo.
- **Puntos:** al cerrar el turno sumás 1 por cada cosa que se cumple: llegás a fin de mes, tenés ahorros (4 meses de gastos), el sueldo rinde (85 % o más), hay trabajo (desempleo de 12 % o menos), tu provincia está en calma y gobierna quien votaste. Son 6 como máximo.
- **Acciones:** elegir y ejercer un trabajo, hacer una changa (paga menos que un trabajo), ir a la marcha (sube el malestar y le saca apoyo en tu provincia al partido que gobierna) y ayudar en el comedor (cuesta 6 de plata y calma la provincia). Votás en cada elección presidencial.
- **Final propio:** si no cubrís los gastos 4 turnos seguidos, te vas del país. Si no, la partida termina en el turno 40.
- **Dificultad por época:** en 200 partidas simuladas por época, quien elige el trabajo de laburante y siempre trabaja llega al final el 100 % de las veces si arranca hoy, el 50 % en 2001, el 45 % en 2023 y el 15 % en 1989. Quien no trabaja se va del país alrededor del turno 7.
- **No entra al ranking:** el servidor rechaza estas partidas. Sí se guardan en la cuenta.

### 4.14 Mundo vivo

Es el único modo de un jugador, "Tu historia". Se elige a quién encarnar: un presidente de hoy o de otra época, alguien importante (gobernador, general, empresario) o un civil. Tiene su propio ranking (ver 7.3). La Conquista clásica ya no se puede empezar; las partidas en curso se terminan igual. El diseño completo está en [mundo-vivo.md](mundo-vivo.md).

- **Campaña:** cada personaje tiene la suya, de 4 o 5 capítulos con metas (viajar, juntar plata, fundar un partido, llegar a la Rosada, firmar tratados). Cerrar un capítulo da plata, fama y puntos; terminarla deja una medalla en la pantalla de elegir. Después se puede seguir jugando.
- **Ciudades:** al tocar una se ve quién es intendente y quién gobierna (personas inventadas, o vos si el cargo es tuyo), el malestar, la inseguridad, las tropas y quién está ahí. Desde esa tarjeta podés viajar o abrir la provincia.
- **Tu personaje** está parado en el mapa y camina hasta el destino, con la cámara al lado. Hay que llegar a un lugar para actuar ahí (puerto, campo, universidad, santuario, base). Moverse y llegar traen cartas según el lugar y el cargo.
- **Viajes:** si no se llega en el día, el viaje queda dibujado en el mapa (línea, noches y cartel con la llegada), sigue solo cada turno y se puede dejar desde la tarjeta sin gastar una acción.
- **Acciones:** todo lo que gasta una acción está en un solo lugar, ordenado por tipo con íconos (Trabajo, Gente, Política, Gobierno, Fuerza, Cuidarte, Viajar), y dice qué trae cada cosa. En compu está en la tarjeta del personaje; en celular se abre con el botón dorado «Acciones».
- **Números a la vista:** arriba, el país (inflación, dólar, desempleo, inseguridad, cuándo se vota), en verde, amarillo o rojo. Abajo, lo tuyo: plata, fama y custodia.
- **Opciones (engranaje):** tutorial, ayuda, sonido, idioma, partida nueva, salir, retirarse y abandonar.
- **Tutorial:** cinco pasos que se juegan en la pantalla real. Aparece solo en la primera partida y se puede repetir desde Opciones.
- **Ayuda con IA:** una caja para responder una carta con tus palabras y otra para escribir tu objetivo y recibir un consejo por turno. Es parte del acceso completo. Los puntos los limita el servidor. Hasta 30 consultas por día por cuenta y 300 entre todos.
- **Se abre según quién seas:** un civil ve Vos, Diario y País. Unidades aparece con gente a cargo (rango alto en el Ejército o la policía, gobernación, movimiento o cartel); Congreso, con una banca; Ciencia, decretos y religión, en la presidencia; Mundo, en la presidencia o si hay guerra; Nuclear, además, cuando crece la alarma. "Vos" dice qué falta y cómo se llega.
- **Cartas:** unas 170. Según el lugar, el trabajo, el cargo, las guerras, los decretos, los inventos y la clandestinidad. Algunas respuestas abren una historia que vuelve turnos después; los asuntos abiertos se ven en el panel Vos y en el mapa. Cada respuesta dice antes qué trae.
- **Unidades:** infantería, gendarmería, policía, blindados, artillería, buques, submarinos, drones y enjambres. Se eligen, se les marca un destino, se ve la ruta y el daño esperado, y siguen solas si el viaje lleva varios turnos. Rodear una ciudad la sitia. También se les puede ordenar desde el panel Unidades, con "Mover o atacar", sin tocar el mapa.
- **Rebelde:** se puede robar armas o un blindado, sabotear instalaciones, reclutar y tomar ciudades. El presidente, que puede ser la computadora, decide qué manda.
- **Ciencia:** 32 tecnologías en cinco ramas. Las elige el presidente y abren unidades o mejoran al país.
- **Congreso:** el presidente manda leyes y tratados; cada bloque decide solo. Con una banca, el voto propio llega en una carta.
- **Mundo:** relación y tensión con cada país, en un globo. La guerra pide subir siete escalones; en cada uno se puede bajar. Los aliados con pacto de defensa o base suman a tu favor en una guerra, y al entrar en una podés llamar al país más amigo.
- **Era nuclear:** nueve países tienen la bomba y otros pueden conseguirla. Un presidente la puede desarrollar con ciencia, plata y reservas, con riesgo de sanciones o de que bombardeen el laboratorio. Usarla pide siete condiciones juntas. Un misil que viene avisa un turno antes; la ciudad deja de existir y, si estás ahí, podés morir. Muchas bombas traen el invierno nuclear. Reglas y números en `docs/mundo-vivo.md`.
- **Religión:** comunidades por provincia, religión oficial o Estado laico.
- **Órdenes de emergencia:** fronteras, espacio aéreo, toque de queda, movilización, evacuación y cadena nacional.
- **Sin límite de turnos:** dura mientras el personaje siga con vida y no se retire. Elecciones cada 6 turnos. Las cartas se responden antes de terminar el turno.
- **Tu plata:** cada turno pagás lo que cuesta vivir según tu cargo y los precios. Si no alcanza, queda como deuda, hasta 40, con interés. Arriba del mapa se ve cuánta tenés y si te alcanza: en deuda, sin un peso, justo, tranquilo o de sobra.
- **Cartas según quién sos:** dependen de tu plata, tu trabajo, tu cargo y tu fama. A un desconocido no lo busca un empresario; a quien no llega a fin de mes le suben el alquiler o le ofrecen un robo.
- **Robos y cárcel:** un robo puede salir bien o terminar en condena. Preso no podés moverte: trabajás, estudiás, te hacés respetar o planeás la salida. Con 35 de respeto podés fundar un cartel desde la celda.
- **Bandas de barrio:** aparecen donde la inseguridad es alta. No gobiernan la provincia: venden en las esquinas y cobran por "cuidar" las casas. Crecen, pasan a la provincia vecina o se van si hay patrullas.
- **Mover a tu personaje:** con el botón o tocándolo en el mapa, una vez por turno.
- **Inseguridad:** cada provincia tiene la suya, de 0 a 100. Se ve arriba del mapa, en la provincia y en el panel Vos. Donde es alta te pueden asaltar, y un asalto te puede matar.

## 5. Conquista online

Motor en `packages/game-engine/src/conquest/multiplayer/`. Servidor en `apps/api/src/conquest/`: cada sala es un "Durable Object" de Cloudflare, o sea un mini servidor propio por sala. Pantallas en `apps/web/src/features/conquest/online/`.

Usa el mismo mapa y **las mismas reglas que el modo de un jugador** (sección 4). Lo que cambia por jugar de a varios está abajo, y lo que falta, en 5.6.

### 5.1 Entrar y armar la sala

- **No hace falta cuenta:** si no iniciaste sesión, jugás como invitado.
- Ponés tu nombre y **creás una sala** o **entrás con un código** de 10 caracteres. También podés entrar con un toque a una **sala pública** de la lista «Salas abiertas» (época, lugares ocupados y hace cuánto se abrió). Desde la sala se puede copiar la invitación o compartir el link.
- Al crear la sala se elige:
  - **Jugadores:** de 2 a 6 (4 por defecto).
  - **Tiempo por turno:** 1, 2 o 5 minutos.
  - **Cantidad de turnos:** 12, 20 o 30.
- **En el lobby,** cada jugador elige un partido establecido (no se repiten) y su provincia, o **funda su propio partido** con nombre y color únicos. También puede elegir su **trabajo**, gratis; los bots traen uno.
- **Reglas que elige el anfitrión** (`apps/web/src/features/conquest/online/RoomRules.tsx`):
  - **Bots:** ocupan lugares libres y juegan para ganar. Alcanza con una persona y un bot para empezar. Si entra alguien y no hay lugar, un bot le cede el suyo.
  - **Empezar en guerra** (sí o no).
  - **Cartas de evento** (sí o no).
  - **Época de inicio:** hoy o un escenario histórico, que tiene que estar desbloqueado en la cuenta del anfitrión.
  - **Sala pública** (por defecto es privada). Sale de la lista al empezar, llenarse, volverse privada, vaciarse o desconectarse el anfitrión, y vence a las 2 horas sin actividad. La lista (`GET /api/conquest/rooms`) no muestra emails ni ids; un nombre que no cumple la política de usuarios sale como «Sala sin nombre».
  - **Presidente histórico:** en los escenarios con presidente en ejercicio, el anfitrión puede darle ese papel a una persona (por defecto, a nadie). Arranca con el partido de gobierno, desde la Capital. Los bots no pueden ocupar ese lugar.
- El resto **arranca como civil**, también en un escenario histórico.
- **Los bots se levantan** cuando su provincia los seguiría y les da el tiempo para llegar a la Capital: entre 0,17 y 0,32 levantamientos por partida (600 partidas simuladas por tipo de sala).
- La partida empieza con al menos 2 lugares ocupados, contando bots, y con todas las personas listas.

### 5.2 Turnos simultáneos

- Todos planean **a la vez** 2 acciones y aprietan "Terminar turno". La ronda se cierra cuando todos terminaron o se acaba el reloj, que lleva el servidor. Los bots no hacen esperar.
- Las acciones se ejecutan de a una por jugador, en un **orden al azar distinto cada ronda**. Si lo que hizo otro te deja una acción imposible, se cae y queda en la crónica.
- Hay elecciones cada 4 turnos.

### 5.3 Acciones online

- Son **las mismas acciones que en el modo de un jugador**, menos afiliarse o fundar un partido, que se hace en el lobby. Cada orden se arma sobre la anterior: si planeás cambiar de trabajo, la segunda ya puede ser trabajar.
- **Trabajos:** trabajo, acción propia, historia de vida y cartas de trabajo y de época.
- **Voto:** en la ronda de elecciones, terminar el turno pasa por el cuarto oscuro. Si se acaba el reloj sin tu voto, no votás. El voto, la campaña y la plata son secretos para los demás.
- **Candidatos:** los partidos sin jugador llevan un candidato con nombre. Si un jugador se postula a presidente, es el candidato de su partido.
- **Partido:** condiciones de las alianzas y, si lo fundaste, línea, internas y candidatos a gobernador. No se puede hacer alianza con el partido de otro jugador.
- **Presidente:** medidas económicas y estado de sitio sobre la única economía de la sala. También responde a las protestas, como los demás que mandan en la calle.
- **Tropas por tipo** con la cadena de mando, y órdenes tocando el destino en el mapa.
- **En paz:** entrenar, armar células secretas y levantarse. Un levantamiento que gana la provincia **lleva la guerra a toda la sala**; si pierde y no le queda ninguna provincia, ese jugador queda eliminado.
- El servidor revisa cada plan y cada voto, así que no se puede inventar una jugada.

### 5.4 Cartas, economía, presidencia y guerra online

- **Cartas de evento:** vienen encendidas en cada sala nueva y quien la crea puede apagarlas. Cada jugador recibe la suya, que nadie más ve. Si no contesta, se elige la segunda opción, o la primera si no le alcanza la plata.
- **Economía:** es **una sola para toda la sala** y la ven todos. Cuando un jugador es presidente, su gobierno la mueve.
- **Presidencia:** quien gana recibe el gobierno clásico y sus cartas. Los demás ven cómo le va, pero no sus cartas.
- **Guerra:** puede estar desde el inicio o **estallar sola**, con la misma cuenta de 5 rondas y los mismos avisos que en el modo de un jugador.
  - Si se empieza en guerra, cada jugador necesita una provincia distinta.
  - En guerra, cada provincia que controlás además de la tuya vale **3 puntos** el día de cada elección.
  - Las guarniciones locales se defienden con +1 frente a un ejército, y la Capital, con +2 frente a la resistencia.
  - La **guerra civil** la puede declarar un jugador que no sea presidente y cuyo partido gobierne provincias fuera de la Capital.

### 5.5 Final, abandono y reconexión

- **Final:** en el último turno, o si no queda nadie en carrera. Gana el que tiene más puntos. Si el mejor puntaje es 0, no gana nadie.
- **Abandonar** es definitivo: un bot toma tu lugar, con tu partido, tus puntos y tu cargo.
- **Si no mandás nada durante 2 rondas**, una IA cuidadora juega por vos con los puntos congelados. Volvés mandando un plan.
- **Reconexión:** al recargar la página volvés solo a la sala.
- **Sacar a un jugador:** quien creó la sala puede hacerlo antes de empezar, con confirmación. Esa cuenta no puede volver a entrar a esa sala.
- **Límites:** por minuto, cada usuario puede crear 5 salas, entrar 20 veces y mandar 60 órdenes. Las salas en lobby vencen a las 2 horas y las terminadas, a la hora.
- **Mapa:** se puede elegir 2D o 3D, y cada ejército lleva el color de su jugador.

### 5.6 Lo que hoy es solo del modo de un jugador

- Dibujar el emblema del partido.
- Las tres herramientas del Congreso (DNU, compra de legisladores y consulta popular): su resultado depende de una semilla que los jugadores en línea no ven.
- Guardado en la cuenta.

---

## 6. Mapas 2D y 3D

Los dos mapas sirven para Conquista de un jugador, para online y para el modo presidente.

### 6.1 Cambio entre 2D y 3D

- El mapa abre en **3D** si el dispositivo lo dibuja bien (si no, o con ahorro de datos, en 2D) y recuerda tu elección en el dispositivo.
- El 3D es una descarga aparte: si jugás en 2D no se baja, salvo que pases el mouse por el botón.
- Si el dispositivo no soporta WebGL 2, el botón 3D aparece deshabilitado. Si el 3D falla, vuelve al 2D con un aviso.
- Debajo del mapa hay un **selector de provincia** en lista, útil con teclado o lector de pantalla, y la **leyenda de partidos**.

### 6.2 Mapa 2D

Está en `apps/web/src/components/country-map/map/`.

- Nombra las capitales y las ciudades; al acercar aparecen más.
- Las 24 jurisdicciones pintadas con el color del partido que gobierna. La UCR va rayada en rojo y blanco. La Capital aparece en un círculo ampliado con una línea que la señala.
- Fondo con profundidad del mar, relieve sombreado, nieve en la cordillera, países vecinos y ríos.
- **La carta del turno se ve en el mapa:** su provincia late con una marca y, al responder, muestra unos segundos cuánto cambiaron el malestar y el apoyo.
- **En guerra:** insignias con la cantidad de tropas y sus tipos, tramas para rebeldes y extranjeros, y flechas con las batallas recientes.
- **Órdenes:** los destinos posibles se marcan en dorado (mover) o rojo (atacar).
- **Zoom y paneo:** arrastrar, WASD o flechas, mouse contra el borde de la ventana, rueda o pellizco (hasta 7×) y botones de acercar, alejar y centrar. Vale también para el mapa 3D.
- **Elegir y ordenar:** arranca sin nadie elegido. Con mouse, el botón izquierdo muestra a la izquierda lo que tocaste y el derecho propone mover o atacar, con «Cancelar» e «Ir». En un teléfono se toca la pieza y después el lugar.
- **Unidades:** fichas de metal, como las de un juego de mesa. Las enemigas llevan un anillo rojo que late (quieto si el dispositivo pide menos movimiento).

### 6.3 Mapa 3D

Está en `apps/web/src/components/country-map/map3d/` y usa three.js.

- **Toda Sudamérica:** Argentina es el tablero y el resto del continente es paisaje, con relieve, fronteras, ríos y nombres de países y mares.
- **Cámara:** se puede girar, acercar, alejar y mover sin perder el mapa. Al elegir una provincia, vuela hacia ella, salvo que el dispositivo pida reducir animaciones. La provincia de la carta del turno se marca con un haz de luz.
- **Terreno:** alturas reales (ETOPO1) y colores de satélite (Blue Marble), con montañas de roca y nieve, bosques y campos. Las imágenes están en `apps/web/public/textures/`: `terrain-argentina.webp`, `terrain.webp`, `terrain-cover.webp` y `ground-grain.webp`.
- **Luz y agua:** en computadoras, el sol proyecta sombras de cerca. El mar tiene olas y reflejos, y el Río de la Plata es marrón.
- **Ciudades:** 23 capitales provinciales, otras 24 ciudades argentinas y 54 ciudades de países vecinos. Cada una es una grilla de manzanas con calles, plaza e iglesia, sobre un suelo urbano (veredas, baldíos y jardines) que se funde con el campo. Las capitales provinciales tienen su casa de gobierno con la bandera del partido que gobierna; las ciudades chicas llevan tanque de agua y las grandes, estadio. **Ninguna ciudad es igual a otra:** cambian el rumbo de las calles, la forma, el color de las fachadas, los barrios, la plaza, la iglesia y la casa de gobierno. Las conocidas tienen su lugar propio (monumento a la bandera, arco, casino, centro cívico, faro, puente colgante). Hay seis estadios distintos, sin escudos de clubes.
- **Casas según la región:** chalets y estancias en la pampa, ranchos en el noroeste, casas sobre pilotes en el noreste y cabañas en la Patagonia, además de casas modernas, edificios y torres.
- **Capital Federal:** el Obelisco, la Casa Rosada y el Congreso.
- **Campo, energía y puertos:** parcelas sembradas en la pampa, 7 molinos, 7 aerogeneradores, 6 bombas de petróleo, 6 silos, 5 viñedos, 2 represas y 7 puertos con barco y grúa. Hasta 6.500 árboles, agrupados en bosques.
- **Rutas:** unen las capitales por tierra, con camiones de granos y micros.
- **Todo pisa el suelo:** vehículos, tropas, casas y columnas en marcha se apoyan en el terreno que se dibuja, se inclinan con la pendiente y tienen sombra al pie. Al elegir una provincia, suben con ella.
- **El malestar se ve por escalones** alrededor de cada capital provincial: patrulleros desde 40, marcha desde 50, piquetes con gomas quemadas desde 60, y barricada con fuego y humo desde 65. Una provincia ocupada siempre muestra patrulleros y fuego.
- **Tropas:** cada tipo tiene su figura (tanques y soldados, gendarmes, patrulleros y rebeldes) y una insignia con el número. Se pueden tocar para elegirlas.
- **Movimientos y batallas:** flechas sobre el terreno con columnas en marcha, polvo, fogonazos y espadas cruzadas.
- **Nombres:** cuando no entran todos, se muestran primero los más importantes. Cada modelo tiene tres niveles: forma simple de lejos, versión liviana a media distancia y detalle completo de cerca.

### 6.4 Modelos 3D hechos en Blender

- `art/blender/map_models.py` (con el paquete `art/blender/mapkit/`) genera **90 modelos**: manzanas de casas y edificios de cada región, casa de gobierno, iglesias, plazas, seis estadios, monumentos, los edificios históricos de la Capital, campo, energía, puertos, árboles, tropas, vehículos, barricada, manifestantes, las unidades del mundo vivo (artillería, buque, submarino, dron, enjambre), los personajes y las marcas de sitio y atentado. Viajan juntos con el terreno en un paquete de 3,2 MB.
- Los tres personajes (ciudadano, presidente y rebelde) son **personas** hechas con MakeHuman (`art/blender/human_models.py`). Son genéricas: no imitan a nadie real.
- `art/blender/model_sheet.py` arma una lámina con todos los modelos para revisarlos.
- Los archivos ya generados viven en `apps/web/public/models/`.
- Si no cargan, el juego usa formas simples dibujadas por código.

---

## 7. Cuenta, tienda, pagos, ranking, analíticas e idiomas

### 7.1 Cuenta

Usa **Better Auth** (`apps/api/src/auth.ts`, `apps/web/src/features/auth/`).

- **Registro con email y contraseña** (mínimo 8 caracteres). No se verifica el email.
- **"Continuar con Google"**, si está configurado en el servidor.
- **Nombre de usuario:** de 3 a 24 caracteres, único sin importar mayúsculas, con chequeo en vivo de si está libre. No se pueden mezclar alfabetos, para evitar nombres que imiten a otros. Se puede cambiar desde el perfil.
- **Jugar sin cuenta:** como invitado no podés guardar en el ranking, canjear códigos ni guardar partidas en la cuenta. Si después creás la cuenta, se pasan tus partidas recientes del clásico.
- **Perfil:** idioma, nombre, email, partidas jugadas, mejor puntaje, últimas partidas, canje de código, código de recuperación y cerrar sesión.
- **Recuperar la contraseña** (`apps/api/src/routes/recovery.ts`): desde el perfil generás un **código de recuperación** (empieza con `REC-`) y lo guardás vos. Si te olvidás la contraseña, en el inicio de sesión tocás "¿Olvidaste tu contraseña?" y ponés el email, el código y una contraseña nueva de 12 a 128 caracteres.
  - Hay un solo código activo por cuenta: generar otro anula el anterior.
  - Sirve una vez, y al usarlo se cierran todas las sesiones abiertas.
  - **No se manda ningún mail.** Quien nunca generó su código no puede recuperar la cuenta solo.
- **Borrar la cuenta:** desde el perfil. Pide la contraseña (o escribir el email, si entrás con Google) y borra en el momento usuario, partidas, historial y ranking. Si había un código canjeado, vuelve a quedar libre, salvo que la compra se haya reembolsado.

### 7.2 Tienda y pagos

- **El juego ofrece una sola compra: Acceso Total, a US$ 5,99.** Incluye los 9 presidentes pagos, los 20 escenarios (también en Conquista), Crisis Express y hasta 30 partidas clásicas guardadas por día.
- Todos los botones de compra abren la **tienda externa de Impultienda** (`apps/web/src/lib/store.ts`). El precio en pesos lo muestra la tienda.
- **Cómo se entrega:** cuando se paga, el servidor recibe el aviso y genera un **código** (formato `RLL-XXXX-XXXX-XXXX`). El comprador lo ve en la página de reclamo, con el email y el número de pedido, y lo canjea en su perfil. Un reembolso o contracargo anula el código y saca el Acceso Total. El circuito está descripto en `docs/guia-venta-impultienda.md`.
- **Códigos de canje:** se usan una sola vez, piden cuenta y permiten 5 intentos por minuto.
- **Cómo se desbloquea:** lo comprado queda en la cuenta y el servidor lo vuelve a verificar antes de aceptar una partida para el ranking.

En el código siguen existiendo productos sueltos (Pack Presidentes, Pack Oposición, Crisis Express, Escenarios Históricos y Sin Publicidad) y la parte de servidor de Stripe, pero **la web ya no los ofrece**.

### 7.3 Ranking, partidas e historial

- **Tabla de Líderes**, con cuatro solapas:
  - **Clásico:** los 100 mejores puntajes, con filtros Todos, Desafío de hoy, Fácil, Normal, Difícil y Crisis.
  - **Conquista:** el modo sin límite de turnos. Los 100 mejores civiles, los 100 mejores entre la gente importante y los 100 mejores presidentes. Dice cómo empezó cada uno, el cargo más alto al que llegó y cuántos turnos duró. Entran las partidas empezadas con la cuenta y conexión.
  - **Conquista de 40 turnos:** las partidas del modo anterior, desde civil y desde la presidencia.
  - **Online:** hasta 50 jugadores, por victorias y después por mejor puntaje. El resultado lo escribe la sala al terminar. Cuentan las partidas que terminan al menos dos jugadores con cuenta, hasta 3 por día para el mismo grupo. Si al final jugaba el bot en tu lugar, no es victoria.
- **Guardar una partida** pide cuenta. El servidor **vuelve a jugar todas tus decisiones** y calcula él mismo el puntaje, así que no se puede inventar desde el navegador.
- Las partidas de carrera no entran al ranking.
- **Historial:** pide cuenta. Muestra los logros por escenario y tus últimas 20 partidas clásicas, con dificultad, turno, final, puntaje y, en cada una, qué decidiste y ante qué carta.

### 7.4 Analíticas

- **PostHog** (`apps/web/src/lib/analytics.ts`), cargado solo si está configurado y con los datos personales enmascarados.
- **Eventos que se registran:** inicio de partida (incluida la Conquista de un jugador), fin de partida, turno completado, crisis, sesión del Congreso, muestra del cartel de compra, clic para ir a la tienda, compra completada (al canjear un código en el perfil: solo qué se desbloqueó, sin el código), compartir y experimentos.
- **Pruebas A/B:** dos, sobre el cartel de compra: el texto del botón y el momento en que aparece.
- **Lo que no se registra:** las compras cuyo código todavía no se canjeó y a qué cuenta pertenece cada jugador.
- No hay Sentry ni otro rastreador de errores.

### 7.5 Idiomas

- Existen **castellano** e **inglés** (`packages/game-engine/src/i18n/`), con un **selector ES/EN** en el inicio, el perfil y los términos. El juego recuerda la elección.
- **Todo el juego se ve en inglés:** el modo clásico de punta a punta, la Conquista, la cuenta, la tienda, el ranking, los términos y la privacidad.
- **Quedan en castellano a propósito** los nombres propios y palabras como cepo, corralito o Rodrigazo, con una aclaración corta donde hace falta. Las partidas viejas se muestran en el idioma elegido.

### 7.6 Términos y privacidad

- Hay una página de **términos** (`/terminos`) en los dos idiomas y una de **privacidad** (`/privacidad.html`, y `/privacy.html` en inglés). Las dos están enlazadas al pie del inicio, el perfil y las pantallas de cuenta.

### 7.7 Seguridad (resumen)

- Límites de uso por minuto por usuario y por IP.
- Solo se aceptan pedidos desde la propia web.
- Los avisos de pago se verifican con firma.
- Los códigos se guardan de forma que no se pueden leer desde la base.
- En cada cambio se corren pruebas de seguridad y un escaneo de secretos.
- Detalle en `security_best_practices_report.md`.

---

## 8. Plataformas y despliegue

- **Web:** es la versión principal. Un solo "Worker" de Cloudflare sirve la página y la API en `https://republica-en-llamas.ilandaniele.workers.dev`. No hay dominio propio configurado.
  - Base de datos: Cloudflare D1. Salas online: Durable Objects.
  - Una limpieza automática corre todos los días a las 04:00 UTC (borra sesiones vencidas, invitados sin uso y registros viejos).
- **Se puede instalar desde el navegador**, con su ícono y a pantalla completa (`apps/web/public/manifest.webmanifest`). **Se abre y se juega sin conexión** después de la primera visita (`apps/web/offline/worker.js`). Sin red no se guarda en la cuenta, no hay ranking ni salas.
- **App de celular** (`apps/mobile`, Expo): es un **prototipo nativo** aparte, no una copia de la web.
  - Tiene 4 pantallas (inicio, partida, fin y ranking) y juega el modo clásico. Usa RevenueCat para compras y AdMob para anuncios, con anuncios de prueba si no se configura otra cosa.
  - No tiene cuentas, ni Conquista, ni escenarios.
  - Tiene los íconos y un comando que arma los paquetes de Android e iOS. Eso no es una app instalable: falta la compilación nativa y probarla en un celular. El despliegue automático no la construye.
- **Despliegue:** automático al subir cambios a `main`. Primero se revisa el código, se corren las pruebas y se arma la web. Después se guarda un punto de restauración de la base, se aplican los cambios de la base, se publica y se verifica que el sitio responda.

---

## 9. Limitaciones conocidas y lo que todavía no existe

Lo de esta lista se verificó en el código, salvo donde se aclara otra cosa.

**Conquista**
- **El partido de la época arranca con ventaja, pero no la tiene asegurada.** En 400 partidas simuladas por escenario, ninguno pasa del 43 % de las presidencias de la computadora (contando las del jugador simulado, 46 % en la Convertibilidad).
- **Reelegirse depende de cómo manejes la economía.** Un presidente que cuida el bolsillo retiene el cargo el 64 % de las veces en 1989 y el 51 % en 2001 (800 partidas, ±3). Uno que solo mira la aprobación, el 29 % y el 25 %. En 1983 (79 %), 2023 (74 %) y 1982 (67 %) sigue siendo más fácil.
- **Partidas viejas:** las que empezaron con reglas anteriores se pueden seguir jugando, pero no entran al ranking. El juego lo avisa. La tabla no separa los puntajes logrados con reglas viejas de los nuevos.
- **La imagen del emblema** no viaja si la partida es muy larga y no entra junto con ella en 64 KB.
- **Comprar legisladores ya sirve, pero no siempre alcanza:** de 381 leyes que se perdían en simulación, comprar a los tres salvó 100 (antes, 12). Una concesión sola salva 144, y las dos cosas juntas rescatan otras 74.

**Conquista online**
- **Presidente histórico:** suma 3 puntos fijos por turno y el resto empieza con puntos de ventaja según la época. En simulaciones con 4 bots y cartas de evento gana el 47 % de las veces en promedio (de 36 a 58 % según la época). Sin cartas de evento varía de 30 a 63 %. No se midió con otra cantidad de jugadores ni con personas.
- **Desempate:** a igualdad de puntos define la fama y después el apoyo al partido en la provincia de cada jugador. Solo se comparte la victoria si también empatan en eso.
- **Un invitado que sacaron de la sala puede volver** si borra las cookies, porque pasa a ser otro invitado. Una cuenta no puede.

**Modo clásico**
- Queda código que no se usa en pantalla: una negociación del Congreso vieja y los datos `media.sentiment` y `media.currentHeadline`.

**Cuenta, tienda e idiomas**
- No hay recuperación de contraseña por mail: solo con el código generado antes.
- Las analíticas cuentan una compra recién cuando se canjea el código, y no la distinguen de un código regalado.

**Plataformas**
- **No hay registro de que algo se haya probado en un celular real.** Esto no se puede confirmar desde el código. Las notas de trabajo hablan de pruebas en navegador con pantalla de celular y en un emulador de Android.
- La app de celular es un prototipo y no está en las tiendas.
- No hay dominio propio.
