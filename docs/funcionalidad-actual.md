# República en Llamas — qué hace el juego hoy

Documento para el dueño del juego, no para programadores. Describe lo que el juego hace **hoy (21 de diciembre de 2026)**, revisado contra el código y no solo contra `docs/CLAUDE-HANDOFF.md`. Cuando algo existe en el código pero no se ve o no funciona, se aclara. Las rutas entre comillas invertidas (`así`) indican dónde vive cada cosa, por si querés pasárselas a quien programe.

---

## 1. Resumen del juego y de sus modos

República en Llamas es un juego de supervivencia política argentina. Se juega en el navegador (web) y tiene un prototipo de app para celular. Hay dos grandes familias de juego:

- **Modo clásico (cartas):** sos presidente. Cada turno te llega una carta con un problema y elegís qué hacer. Tenés que sostener la economía, la paz social y la aprobación hasta las elecciones.
- **Modo Conquista:** arrancás como un ciudadano común en una provincia y escalás cargos (concejal, intendente, diputado, gobernador, presidente) sobre un mapa de las 24 jurisdicciones. Puede volverse una guerra con tropas.

Dentro de esas familias existen estas formas de jugar:

| Modo | Dónde se entra | Qué es |
|---|---|---|
| Clásico | Inicio → elegir presidente | La partida de cartas como presidente, en 4 dificultades |
| Desafío diario | Botón en el inicio | La misma partida clásica para todos ese día (misma semilla) |
| Crisis Express | Opción paga | Partida clásica corta y cronometrada (45 s por turno) |
| Escenarios históricos | Selector de escenario | 14 épocas reales (1975 a 2024), cada una con su arco y sus reglas |
| Modo carrera | Inicio → Carrera | Empezás como intendente, gobernador o ministro y subís hasta presidente; después se juega como el clásico |
| Conquista (solo) | `/conquista` | Carrera política sobre el mapa, contra partidos manejados por la computadora |
| Conquista online | `/conquista/online` | Lo mismo, entre 2 y 6 personas en una sala, con turnos simultáneos |

Además, el modo clásico tiene sistemas de **"país y mundo"**: diplomacia con 13 países, pandemia, guerra (Malvinas o un frente extranjero), inseguridad y malestar en 6 provincias. Todo esto vive en `packages/game-engine/src/world/` y en las cartas `events/world*.ts`.

---

## 2. Modo clásico

### 2.1 Cómo es un turno

- Cada turno sale **una carta** con 2 a 4 opciones (la gran mayoría tiene 3). Elegís una y confirmás. Hay atajos de teclado.
- Después de cada decisión "el mundo se mueve": avanzan las crisis, la inflación se acomoda según déficit, confianza de los mercados y fortaleza de la moneda, el déficit alto baja un poco solo, se aplican la regla del escenario, la pandemia, la guerra, la inseguridad y las provincias, y baja un poco tu seguridad personal.
- Hay un 7 % de chance por turno de un **shock externo** al azar (12 tipos, buenos o malos, de 1 a 5 turnos). Se ven como chips con los turnos que les quedan.
- Al final de cada turno aparece una pantalla de resumen.
- **Calendario:** por defecto 3 turnos por mes desde enero de 2024 (los 40 turnos hasta la elección son unos 13 meses). En los escenarios históricos suelen ser 2 turnos por mes.

### 2.2 Qué carta sale

- El sorteo es ponderado: una carta no se repite durante 6 turnos y tiene menos chances durante 10.
- Si la economía está mal salen más cartas económicas; si la aprobación está baja, más cartas sociales.
- Si 2 o más indicadores están por debajo de 25, sale una **carta salvavidas**. También salen salvavidas garantizados cada 3 / 6 / 10 turnos (Fácil / Normal / Difícil); en dificultad Crisis nunca.
- Cada 4 turnos se fuerza una **sesión del Congreso** (5 leyes que rotan).
- En los escenarios históricos, las categorías de la fase actual de la historia salen 3 veces más.

### 2.3 Las cartas

Hay **1.654 cartas** en total: 597 económicas, 487 políticas, 321 sociales, 215 internacionales y 34 de crisis. Las principales fuentes:

- **Agendas por presidente** (`events/presidentExpansion.ts`): 1.200 cartas (12 agendas × 50 temas × 2 pasos). Cada presidente tiene unas 100–110 cartas propias que salen 4 veces más seguido.
- **Historias de presidentes** (`events/presidentStories.ts`): 100.
- Cartas argentinas (52), de crisis (31), escándalos (20), políticas, económicas, sociales e internacionales (unas 15–21 cada una), leyes (18), personajes (15), conspiraciones (15), carrera (15), vecinos (15), diplomacia (14), guerra (19), pandemia (9), seguridad (8), seguridad presidencial (7), salvavidas (6), Malvinas (4), guerra nuclear (3), debate (3), partidos (10).
- **718 cartas dependen de una decisión anterior** (consecuencias en cadena).
- **Personajes recurrentes** con cadenas de 3 cartas: Luis Caputo, Pablo Moyano, Cristina Pérez (periodista), Kristalina Georgieva y Axel Kicillof.
- **Atentados contra el presidente:** 4 cartas de ataque y una de amenaza previa. Con seguridad 50 o más el atentado fracasa; por debajo de 12 (y solo si antes salió la amenaza) matan al presidente; en el medio, queda herido.
- **Cartas de mundo:** 53 cartas que solo aparecen en ciertas condiciones (guerra activa, pandemia activa, falta de un acuerdo comercial, etc.).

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

**Sesión del Congreso** (`congressSession.ts`, `features/game/congress/`), en cuatro fases:

1. **Negociación:** 3 puntos para gastar en llamar al bloque radical (+8 a 12 votos, −5 aprobación), ofrecer partidas presupuestarias (+10 a 15, +3 déficit), cadena nacional (+3 a 7, −8 credibilidad) o negociar con gobernadores (+6 a 10, −2 reservas, −3 aprobación). También podés firmar un **DNU** (pasa la ley al toque, pero −15 estabilidad y −12 credibilidad; no vale para leyes penales, tributarias ni electorales) o retirar el proyecto.
2. **Votación:** banca por banca, con ausencias y abstenciones; un bloque puede retirarse para romper el quórum. Hay mayoría simple, absoluta o de dos tercios.
3. **Indecisos:** si la diferencia es chica, 3 de 10 legisladores con nombre piden algo a cambio; aceptás, rechazás o lo dejás al azar.
4. **Resultado:** si perdés podés llamar a una **consulta popular**. Las leyes de la oposición que se aprueban se pueden firmar o vetar.

**Elecciones del mandato** (`gameLoop.ts`):
- Turnos 15–20: elecciones de medio término.
- Turno 36: campaña. Turnos 37–39: **debate presidencial** en 3 rondas contra 3 rivales (defender, contraatacar, desafiar o proponer); ganarlo suma 60 puntos y perderlo resta 60.
- Turno 40: resultado. Ganás si tenés aprobación mayor a 45 y mercados mayor a 35. Ganar termina la partida como **"Mandato cumplido"**.
- Si perdés: −15 aprobación, −10 estabilidad y 8 turnos de "pato rengo" (−3 aprobación y −2 estabilidad por turno), y después la partida termina como derrota electoral.
- **Noche electoral** (`electionNight.ts`): escrutinio animado en las 24 jurisdicciones, con 5 partidos y mapa por distrito. El ganador ya está decidido por la regla del turno 40; la animación es el "show".

### 2.7 Ayudas y color

- **El Gordo Aníbal** (`anibal.ts`): un comentarista de radio que tira chistes según cómo va el país. Solo en castellano.
- **Consejo del gabinete** (`cabinetAdvice.ts`): en las cartas normales, hasta 2 de los 5 personajes recomiendan una opción según sus intereses.
- **Tutorial** de 5 pasos.
- **Diario de decisiones:** una línea por turno con los 2 efectos principales; marca el turno más dañino y las crisis.
- Detalles: avisos en los turnos 10/20/30/40, un dólar flotando cuando la inflación pasa 50, una multitud con antorchas con aprobación 0 y papelitos cuando se aprueba una ley.

### 2.8 Crisis

Hay 5 crisis (`crises.ts`): deuda, espiral hiperinflacionaria, estallido social, rebelión legislativa y juicio político. Cada una se dispara por un indicador, tiene una cuenta regresiva de 3 a 5 turnos, su alerta y su pantalla, y trae sus cartas propias. Hoy **solo el juicio político termina la partida** si no se resuelve.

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
| Derrota electoral | Después de los 8 turnos de pato rengo |
| Mandato cumplido (ganar) | Ganar la elección del turno 40 (o pasar el turno 15 en Crisis Express) |

### 2.10 Puntaje y pantalla final

- **Puntaje** (`scoring.ts`): turno × 100, más aprobación × 2, estabilidad × 1,5 y mercados × 1,5, más 50 por ley aprobada, menos 75 por decreto, menos inflación × 10, menos déficit × 5, más o menos el bono del debate. Crisis Express lo duplica.
- **Tapa de diario** con titular según el final y un repaso de las 3 decisiones que más pesaron.
- **Informe final:** dificultad, indicadores, resultado del debate, mejor momento, el "error fatal" y una línea de "Si hubieras…" para 27 cartas puntuales.
- **Medallas de la partida:** Superviviente, Economista, Popular, Crisis Express y Resistencia.
- **Botones:** jugar de nuevo, guardar en el ranking (con cuenta), historial y **rebobinar la última decisión** (juega una alternativa que no cuenta para el ranking).
- **Compartir:** copiar texto, X, WhatsApp o una imagen PNG "EDICIÓN ESPECIAL" con los números finales.

### 2.11 Presidentes

Hay **12 presidentes** (`presidents.ts`):
- **Gratis:** Milei, Massa y Kicillof.
- **Con el Pack Presidentes o Acceso Total:** Bullrich, Bregman, Schiaretti, Larreta, Néstor Kirchner, Cristina Kirchner, Macri, del Caño y Grabois.
- Seis tienen bonos y castigos iniciales (por ejemplo, Milei +15 mercados y −10 aprobación; Massa al revés). Todos tienen su agenda de cartas propias.

### 2.12 Escenarios históricos

Hay **14 escenarios** (`constants.ts`). En la web siempre arrancan en dificultad Difícil. Cada uno tiene indicadores iniciales propios, un arco de 3 fases, una regla por turno (por ejemplo, la hiperinflación suma 2 % por turno) y 2 shocks de arranque (`scenarioShocks.ts`). Malvinas arranca con guerra y La Cuarentena con pandemia.

| Escenario | Años | Se desbloquea con |
|---|---|---|
| El Rodrigazo | 1975 | Escenarios Históricos |
| Malvinas | 1982 | Escenarios Históricos |
| La Primavera Democrática | 1983–1987 | Escenarios Históricos |
| La Hiperinflación | 1989 | Escenarios Históricos |
| La Convertibilidad | 1991–2001 | Escenarios Históricos |
| El Corralito | 2001 | Escenarios Históricos |
| El Viento de Cola | 2003–2007 | Escenarios Históricos |
| La Guerra del Campo | 2008 | Escenarios Históricos |
| El Cepo | 2011–2015 | Escenarios Históricos |
| La Corrida Cambiaria | 2018–2019 | Escenarios Históricos |
| La Cuarentena | 2020–2021 | Escenarios Históricos |
| Guerra en Ucrania | 2022 | Solo Acceso Total |
| La Motosierra | 2023–2027 | Solo Acceso Total |
| Conflicto Irán 2024 | 2024 | Solo Acceso Total |

Hay 14 **logros por escenario** (bloqueado, jugado o ganado, con mejor puntaje), que se ven en el Historial.

### 2.13 Desafío diario y Crisis Express

- **Desafío diario** (`dailyChallenge.ts`): todos reciben la misma semilla según la fecha (UTC), en Normal, sin escenario, sin Crisis Express y sin carrera. Elegís presidente. Tiene su propio filtro en el ranking ("Desafío de hoy"), que guarda solo la mejor partida de cada jugador.
- **Crisis Express:** 45 segundos por turno (90 con la opción de tiempo extendido), efectos × 1,5, puntaje × 2, termina a los 15 turnos.
- **Límite diario de partidas guardadas** (`apps/api/src/tickets.ts`): 3 cada 24 horas para cuentas gratis y 30 con Acceso Total. Al llegar al límite aparece el cartel "Límite diario alcanzado" ofreciendo Acceso Total.

---

## 3. Modo carrera (del clásico)

Vive en `career.ts`, `careerContent.ts` y `features/home/CareerSetup.tsx`.

- **Arranque:** elegís empezar como **intendente, gobernador o ministro nacional**. Se guarda solo en el dispositivo, no entra en el ranking y no se combina con Crisis Express ni escenarios.
- **Indicadores propios:** Gestión, Alianzas, Presupuesto, Integridad y Apoyo público.
- **Cartas:** 4 temas por cargo, cada uno con 4 caminos: resolver con fondos propios, negociar, auditar o repartir cargos.
- **Ascensos:** en las decisiones 6, 9, 12 y 15 de cada cargo aparece una carta de ascenso. Hay que cumplir mínimos (por ejemplo, para pasar de intendente: Gestión 55, Alianzas 45, Presupuesto 15, Integridad 45, Apoyo 50). Postularse sin cumplirlos cuesta apoyo y alianzas.
- **Camino:** intendente → gobernador → ministro → **presidente**. Al llegar, se juega una partida clásica normal, con un bono de puntaje por turnos de carrera y por ascensos.
- **Se termina** si te quedás sin presupuesto, si la integridad o el apoyo caen a 10 o menos, si te bajás, o si llegás a la decisión 15 de un cargo sin ascender ("estancado").
- **Pantalla final** con el recorrido, el último cargo, la cantidad de ascensos y el puntaje.

---

## 4. Conquista (un jugador)

Es un juego aparte, sobre el mapa de las **24 jurisdicciones**. El motor está en `packages/game-engine/src/conquest/` y la pantalla en `apps/web/src/features/conquest/`. Es gratis (solo los escenarios históricos se pagan) y **se guarda en el dispositivo, fuera del ranking**.

### 4.1 Cómo se arranca

La pantalla de inicio (`ConquestSetup.tsx`, `ScenarioPicker.tsx`) pide:

- **Punto de partida:** "Carrera libre — hoy" (el mapa actual, con gobernadores y partidos ficticios pero plausibles) o uno de los **14 escenarios históricos**, que se desbloquean igual que en el modo clásico.
- **Empezar como** (solo con escenario):
  - **Civil:** arrancás de cero en tu provincia, con el mapa de esa época.
  - **Presidente:** sos el presidente de la época (por ejemplo, Isabel Perón en 1975, Galtieri en 1982, Alfonsín en 1983 y 1989, Menem, De la Rúa, Néstor y Cristina Kirchner, Macri, Alberto Fernández o Milei). Ya gobernás desde la Capital con su partido y sus aliados, con 60 de fondos, 90 de renombre y 70 de seguridad. Tenés que ganar la reelección.
- **Tu nombre** y **provincia de origen** (solo como civil).
- **"Empezar en guerra":** si lo marcás, el país arranca en guerra. Si no, arranca en paz y **la guerra estalla sola** si el país se desmadra: 5 o más provincias con malestar de 45 o más, o la Capital con malestar de 55 o más.

Datos de arranque como civil: 40 de fondos, 0 de renombre, 50 de seguridad, sin partido.

**Escenarios en Conquista** (`conquest/scenarios.ts`): cada época trae el voto nacional aproximado de cada partido (los que todavía no existían arrancan en 0), el gobernador de cada provincia, un malestar extra según lo caliente que estaba el país y cartas que salen más seguido (por ejemplo, en 2001 muchas más protestas y rebeliones; en 1982 muchas más incursiones). En 1982 la "Junta Militar" ocupa el lugar de un partido y no te podés afiliar a ella. Los números son aproximados y ajustados para que la reelección sea pareja, no son datos electorales reales. Con escenario, el HUD muestra el año (cada turno es medio año).

### 4.2 Turnos

- La partida dura **40 turnos**. Hay **elecciones cada 4 turnos**.
- Cada turno tenés **2 acciones**.
- Cada turno sale también **una carta de conquista** que tenés que responder (no gasta acciones).
- Si sos presidente, además te llega **una carta del modo clásico** (ver 4.8).
- No podés cerrar el turno hasta responder las cartas pendientes.
- Al cerrar el turno pasa todo esto: se cobra el sueldo del cargo, se desgasta tu partido, el malestar y el apoyo de cada provincia se mueven un poco al azar, actúan las fuerzas rebeldes y extranjeras (en guerra), hay elecciones si toca y sale la carta siguiente.

### 4.3 Cargos y escalera de renombre

Se sube de a un escalón. Para **candidatearte** al siguiente cargo necesitás tener partido y este renombre mínimo:

| Cargo | Renombre para postularte | Puntos por turno | Sueldo por turno | Desgaste de seguridad por turno |
|---|---|---|---|---|
| Civil | — | 0 | 0 | 0 |
| Concejal | 5 | 1 | +2 fondos | 0 |
| Intendente | 18 | 2 | +4 fondos | −1 |
| Diputado | 32 | 3 | +6 fondos | −1 |
| Gobernador | 45 | 5 | +8 fondos | −2 |
| Presidente | 60 | 10 | +10 fondos | −3 |

- Con cualquier cargo también ganás +1 de renombre por turno.
- **Gobernar desgasta:** tu partido pierde 1 punto de apoyo por turno en tu provincia (en todo el país si sos presidente).
- Los cargos de concejal, intendente, diputado y gobernador se juegan en **tu provincia**. La presidencia, en todo el país.
- Las acciones locales (militar, hacer campaña) solo se pueden hacer en tu provincia y sus vecinas; siendo presidente o candidato a presidente, en cualquier provincia.

### 4.4 Acciones y costos

| Acción | Costo | Qué hace | Requisito |
|---|---|---|---|
| Afiliarte | Gratis | Entrás a uno de los 6 partidos establecidos. +3 renombre | No tener partido |
| Fundar partido | 30 fondos | Tu propio partido (nombre de hasta 24 letras, 5 colores). +2 renombre, +6 de apoyo en tu provincia | No tener partido |
| Militar aquí | Gratis | +2 a 4 de apoyo a tu partido en esa provincia (rinde menos cuanto más apoyo ya tenés). +2 renombre | Tener partido |
| Hacer campaña aquí | 10 fondos | +4 a 7 de apoyo en esa provincia. +3 renombre | Estar candidateado |
| Recaudar fondos | Gratis | +8 fondos, más 3 por cada escalón de cargo, más 0 a 4 al azar | — |
| Armar alianza | 20 fondos | Sumás un partido aliado (máximo 2). En la elección, cada aliado te aporta la mitad de su voto | Tener partido |
| Candidatearte | Gratis | Te postulás al cargo siguiente; se define en la próxima elección | Partido y renombre suficiente |
| Contratar custodia | 20 fondos | +25 de seguridad | — |
| Entrenar tropas | 10 fondos | +3 tropas en una provincia que comandás | Solo en guerra |
| Desarrollar medicamentos e insumos | 15 fondos | +20 de insumos (máximo 100) y −5 de malestar en las provincias que comandás | Solo en guerra |
| Mover tropas | Gratis | Mover tropas a una provincia vecina; si es enemiga, hay batalla | Solo en guerra |
| Declarar guerra civil | Gratis | Ver 4.9 | Solo en guerra |

### 4.5 Partidos

- **Seis partidos establecidos** manejados por la computadora: Libertarios, PJ, UCR, PRO, Izquierda y Provinciales, cada uno con su color y con provincias "bastión" ficticias.
- **Afiliarte a un partido grande:** al principio no arrastrás todo su voto. Tu parte del voto del partido crece con tu renombre y recién es completa cuando tenés unos 30 puntos de renombre por encima del mínimo del cargo.
- **Fundar tu partido:** arrancás con muy poco apoyo, pero el voto es todo tuyo desde el primer día y **ganás 50 % más de puntos** por cada turno en un cargo.

### 4.6 Elecciones

- Cada 4 turnos. Si estás candidateado, se elige el cargo nuevo. Si no, se vota la **reelección** de tu cargo actual.
- **Si perdés la candidatura a un cargo más alto, también perdés el que tenías** y volvés a ser civil.
- Concejal y diputado son por proporción: alcanza con sacar 10 % (concejal) o 18 % (diputado). Intendente, gobernador y presidente son por mayoría: tenés que superar al partido rival más fuerte.
- Para presidente cuenta el voto de todas las provincias que siguen bajo control del Estado, ponderado por su tamaño.
- El día de la elección hay sorpresa: tu resultado se mueve hasta ±6 puntos (±10 en la presidencial) y el rival suma de 2 a 6 de "empujón final". Antes de votar, la pantalla muestra una proyección.
- Después de cada elección, cada provincia pasa a ser gobernada por el partido que lidera allí (o por vos, si ganaste la gobernación).

### 4.7 Cartas de conquista

Hay **20 cartas** (`conquest/events.ts`). Las 8 "de base" salen mucho siendo civil y casi nada siendo presidente. Algunas tienen un efecto **al salir**, antes de que elijas. No podés elegir una opción que no te alcanza para pagar.

**Cartas de base (barrio y militancia)**

| Carta | Al salir | Opción A | Opción B |
|---|---|---|---|
| Marcha universitaria | +4 malestar | +4 renombre, −4 seguridad | −5 fondos, +3 apoyo |
| Asamblea en la fábrica | — | +3 renombre, +2 apoyo, −4 fondos | +6 fondos, −2 renombre |
| Elecciones en el club del barrio | — | −8 fondos, +5 renombre, +2 apoyo | +2 renombre |
| Entrevista en la AM local | — | +4 renombre | +6 renombre, −2 apoyo |
| El comedor del barrio no da más | — | −10 fondos, +4 apoyo, −5 malestar | +2 renombre, +3 malestar |
| Te hiciste viral | — | +5 renombre, −3 seguridad | −4 fondos, +2 renombre |
| Chisme en el Concejo (con partido) | — | −6 fondos | −3 renombre, −2 apoyo |
| Peña folclórica | — | −6 fondos, +3 apoyo, +2 renombre | +8 fondos |

**Cartas generales**

| Carta | Al salir | Opción A | Opción B |
|---|---|---|---|
| Marcha de antorchas | +10 malestar | −12 malestar, −8 fondos | −3 apoyo, +1 renombre |
| Un empresario quiere "colaborar" | — | +20 fondos, −3 renombre | +2 renombre |
| Audios filtrados (raro siendo civil) | — | −15 fondos | −5 renombre, −3 apoyo |
| Te invitan a un programa de la noche | — | +5 renombre, −5 fondos | +3 renombre, −5 seguridad |
| El gremio local pide apoyo | — | +4 apoyo, −10 fondos | +8 malestar, +5 fondos |
| Inundación | +6 malestar | −12 fondos, +5 apoyo, −8 malestar | −4 apoyo |
| Un puntero quiere cambiar de camiseta (con partido) | — | +5 apoyo, −10 fondos | +1 renombre |
| Buena cosecha | — | +10 fondos | +3 apoyo |
| Atentado en un acto | Con seguridad menor a 15, 60 % de chance de que te maten; si no, −10 seguridad | −20 fondos, +30 seguridad | +4 renombre, −5 seguridad |

**Cartas de guerra** (solo con guerra y siendo gobernador o presidente, salvo el golpe)

| Carta | Al salir | Opción A | Opción B |
|---|---|---|---|
| Rebelión en una provincia | Una provincia con malestar de 45 o más pasa a manos rebeldes con 3 o más tropas | −15 fondos, −15 malestar | +3 renombre |
| Incursión en la frontera | Una provincia limítrofe (Formosa, Jujuy, Mendoza, Misiones, Neuquén, Salta, Santa Cruz o Tierra del Fuego) pasa a una fuerza extranjera con 4 a 6 tropas | −10 fondos, +3 renombre | +5 renombre, −5 seguridad |
| Levantamiento en la Capital (golpe) | Solo siendo presidente y con la Capital a 55 de malestar o más: te derrocan y pasás a la resistencia | +5 renombre | +10 fondos |

La chance del atentado sube con lo expuesto que está tu cargo y cuando tu seguridad baja de 30.

### 4.8 Presidencia dentro de la Conquista

Cuando llegás a presidente (por elección o arrancando como presidente de un escenario) se abre un **gobierno nacional del modo clásico** dentro de la Conquista (`conquest/presidency.ts`):

- Corre una partida clásica en dificultad Normal (con el escenario, si hay). Cada turno de conquista te llega **una carta clásica** que tenés que responder; no gasta acciones.
- Una tira (`PresidencyStrip.tsx`) muestra aprobación, inflación, paz social, mercados, reservas y bancas propias.
- Las **leyes** no tienen la sesión completa del Congreso: solo podés **mandarla al Congreso** (vota según tu aprobación y tus bancas) o **retirar el proyecto**.
- **La aprobación mueve el mapa:** por cada 12 puntos por encima o por debajo de 50, tu partido gana o pierde 1 punto de apoyo en todas las provincias (hasta ±3 por turno). Con 55 de aprobación o más sumás **+4 puntos extra** por turno.
- **Si el gobierno clásico colapsa** (hiperinflación, juicio político, etc.) te sacan del cargo: volvés a ser civil, tu partido pierde 6 de apoyo en todo el país y vos 10 de renombre. La crónica muestra el titular del diario.
- Si en el gobierno clásico te asesinan, la partida de Conquista termina con tu muerte.

### 4.9 Guerra

La guerra puede estar desde el principio ("Empezar en guerra") o estallar sola. Cuando estalla, la crónica avisa: "el país se desmadró". En guerra, el malestar de todo el país tiende a estar 15 puntos más alto.

**Fuerzas:** cada provincia está en manos de una de cuatro fuerzas:
- **Estado:** las fuerzas oficiales. Es la que comandás si tenés cargo.
- **Rebeldes:** aparecen por la carta de rebelión o por un golpe.
- **Fuerza extranjera:** aparece por la carta de incursión en provincias de frontera.
- **Resistencia:** la tuya, si te derrocan o declarás la guerra civil.

**A quién comandás:**
- Concejal, intendente o diputado: solo las tropas de **tu provincia**, y podés mover 1, 2 o 3 tropas por movimiento según el cargo.
- Gobernador: tu provincia, sin límite por movimiento.
- Presidente: todas las provincias del Estado, sin límite.
- Civil: no comandás tropas.

**Batallas** (`conquest/war.ts`): hasta 6 choques de dado de 10 más modificadores. El que saca más le hace perder al otro 1 tropa por cada 3 puntos de diferencia (mínimo 1); el empate lo gana el defensor. El defensor suma +1 (rebeldes con mucho malestar, +2). El atacante suma +1 por cada 25 de insumos y +1 si tiene más del doble de tropas. Si el atacante no limpia la provincia, se retira. Cada batalla tuya gasta 5 de insumos.

**Fuerzas hostiles:** cada turno los rebeldes (si hay mucho malestar) y los extranjeros reclutan +1 tropa (hasta 12) y atacan a su vecino enemigo más débil si tienen 4 tropas o más y le ganan en número.

**Golpe y resistencia:** si sos presidente y la Capital cae en manos rebeldes, o sale la carta de golpe, te derrocan. Todo el aparato del Estado se pasa al nuevo régimen y vos pasás a la **resistencia**, con base en tu provincia (o en la provincia de Buenos Aires si eras de la Capital). Mientras estás en la resistencia no sumás puntos. Si **recuperás la Capital**, volvés a ser presidente y todo vuelve al Estado. Si te quedás sin provincias, **la resistencia cae** y termina la partida.

**Guerra civil:** si tu partido gobierna provincias fuera de la Capital y no sos presidente, podés **declarar la guerra civil**. Esas provincias se separan como resistencia (con al menos 3 tropas cada una) y tenés que marchar sobre la Capital. El ejército leal del Estado pelea en contra. Ganás igual que en la resistencia: tomando la Capital.

### 4.10 Puntaje y finales

- **Solo sumás puntos mientras tenés un cargo** y no estás en la resistencia (ver la tabla de 4.3). Con partido propio, +50 %. Siendo presidente con buena aprobación, +4.
- **Finales** (`ConquestEnd.tsx`):
  - **"Fin del mandato":** se terminaron los 40 turnos.
  - **"Te asesinaron":** atentado fatal.
  - **"La resistencia cayó":** te quedaste sin provincias en la resistencia.
- La pantalla final muestra el **puntaje** y el **último cargo**, con botones para volver al menú o empezar otra.
- La **crónica** (`ConquestLog.tsx`) registra elecciones ganadas y perdidas con porcentajes, batallas, cartas, golpes, guerra civil, estallido de la guerra y destituciones.

### 4.11 Guardado

- La partida se guarda sola en el navegador después de cada acción. Al volver aparece "Continuar partida — turno N".
- "Abandonar partida" borra el guardado (pide confirmación).
- No hay guardado en la nube y la Conquista no entra al ranking.

---

## 5. Conquista online

Motor en `packages/game-engine/src/conquest/multiplayer/`. Servidor en `apps/api/src/conquest/`: cada sala es un "Durable Object" de Cloudflare, o sea un mini servidor propio por sala. Pantallas en `apps/web/src/features/conquest/online/`.

### 5.1 Entrar y armar la sala

- **No hace falta cuenta:** si no iniciaste sesión, jugás como invitado.
- Ponés tu nombre (hasta 20 letras) y **creás una sala** o **entrás con un código**. No hay lista pública de salas.
- El código tiene 10 caracteres (por ejemplo `ABCDE-FGH23`). En la sala hay botones para **copiar la invitación** o **compartir** el link, que ya trae el código cargado.
- Al crear la sala se elige:
  - **Jugadores:** de 2 a 6 (4 por defecto).
  - **Tiempo por turno:** 1, 2 o 5 minutos.
  - **Cantidad de turnos:** 12, 20 o 30.
- **En el lobby,** cada jugador elige un partido establecido (no se repiten) y su provincia de origen. También puede **fundar su propio partido**, con nombre y color únicos, que paga fondos, arranca casi sin apoyo y da 50 % más de puntos. Los que no son anfitriones marcan "Estoy listo".
- **Reglas que elige el anfitrión** (`RoomRules.tsx`):
  - **Modo guerra** (sí o no).
  - **Cartas de evento** (sí o no).
  - **Época de inicio:** hoy o un escenario histórico. El escenario lo tiene que tener comprado el anfitrión.
  - Si el anfitrión cambia una regla, se borran los "listo" de los demás.
- **En online todos arrancan como civiles**, incluso en un escenario histórico.
- **No se pueden agregar bots** a la sala.
- El anfitrión arranca cuando hay al menos 2 jugadores y todos están listos.

### 5.2 Turnos simultáneos

- Todos planean **a la vez**. Cada uno arma un plan de **2 acciones** y aprieta "Terminar turno".
- La ronda se cierra cuando todos terminaron o cuando se acaba el reloj, que lleva el servidor y se pone rojo en los últimos 15 segundos.
- Las acciones se ejecutan de a una por jugador, en un **orden al azar distinto cada ronda**, para que nadie mueva siempre primero. Si lo que hizo otro te deja una acción imposible, se cae y queda en la crónica.
- Elecciones cada 4 turnos, igual que en el solo.

### 5.3 Acciones online

- **Siempre:** militar, recaudar, alianza (con un partido que no tenga ningún jugador), hacer campaña, candidatearse y contratar custodia.
- **Solo en salas con guerra:** entrenar tropas, insumos, mover tropas y declarar guerra civil.
- El servidor revisa cada plan, así nadie puede hacer trampa.

### 5.4 Cartas, presidencia y guerra online

- **Cartas de evento:** si están activadas, cada jugador recibe su carta privada cada ronda. Podés cambiar la respuesta hasta enviar el turno. Si no contestás, se elige la segunda opción si te alcanza la plata (si no, la primera).
- **Presidencia:** el que gana la presidencia recibe el gobierno clásico y sus cartas, igual que en el solo. Los demás solo ven su aprobación y su inflación. Si no contesta a tiempo, se elige la primera opción o "Mandar al Congreso".
- **Guerra:**
  - Cada jugador arranca con la guarnición de su provincia como ejército propio. En salas con guerra, cada jugador necesita una provincia de origen distinta.
  - En cada elección, cada provincia que controlás además de la tuya vale **3 puntos**.
  - Las provincias sin dueño defienden con +1.
  - Si un jugador pierde todas sus provincias, queda eliminado.
- **Guerra civil online:** la puede declarar un jugador activo que no sea presidente y cuyo partido gobierne provincias fuera de la Capital. Esas provincias se pasan a su resistencia y marcha sobre la Capital.
- **La guerra se decide al crear la sala:** se activa o desactiva solo en el lobby. A diferencia del solo, **en online la guerra no estalla sola** durante la partida.

### 5.5 Final, abandono y reconexión

- **Final:** la partida termina al llegar al último turno o si no queda nadie en carrera. Gana el que tiene más puntos (puede haber empate). Si el mejor puntaje es 0, no gana nadie. La pantalla final muestra la tabla con puntos y cargos.
- **Abandonar:** irse de una partida empezada es definitivo. Una IA "cuidadora" toma tu lugar: defiende pero no se postula, y tus puntos quedan congelados. Si un jugador no manda nada durante 2 rondas seguidas, también lo reemplaza la IA, pero puede volver mandando un plan.
- **Reconexión:** si recargás la página, vuelve solo a la sala. Si se corta internet, reintenta solo.
- **Límites:** por minuto, cada usuario puede crear 5 salas, entrar 20 veces y mandar 60 órdenes. Máximo 2 conexiones por usuario y 16 por sala. Las salas en lobby vencen a las 2 horas sin actividad y las terminadas, a la hora.
- **Mapa:** el online muestra **solo el mapa 2D**. El 3D es únicamente del modo solo.

---

## 6. Mapas 2D y 3D (Conquista)

### 6.1 Cambio entre 2D y 3D

- El mapa abre en **2D** por defecto y recuerda tu elección en el dispositivo (`mapViewMode.ts`, `MapViewToggle.tsx`).
- El 3D se descarga recién cuando lo elegís (empieza a cargar cuando pasás el mouse por el botón).
- Si el dispositivo no soporta WebGL 2, el botón 3D aparece deshabilitado. Si el 3D falla, vuelve al 2D con un aviso (`Map3DBoundary.tsx`).
- Debajo del mapa hay un **selector de provincia** en lista, útil con teclado o lector de pantalla, y la **leyenda de partidos** (con rebeldes y extranjeros en guerra).

### 6.2 Mapa 2D

Está en `features/conquest/map/`.

- Las 24 jurisdicciones pintadas con el color del partido que gobierna. La UCR va rayada en rojo y blanco. La Capital (CABA) aparece en un círculo ampliado con una línea que la señala.
- Fondo con profundidad del mar, relieve sombreado y nieve en la cordillera. Países vecinos dibujados y ríos grandes y chicos.
- Nombres: Chile, Bolivia, Paraguay, Brasil, Uruguay, Océano Atlántico, Océano Pacífico, Río de la Plata e Islas Malvinas.
- Tu provincia y la seleccionada van con borde.
- **En guerra:**
  - Cada provincia muestra una insignia con sus tropas, del color de su fuerza. Las provincias rebeldes y extranjeras tienen tramas propias.
  - Flechas con las batallas del último turno y, punteadas, los movimientos posibles desde la provincia seleccionada.
- **Zoom y paneo:** arrastrar, rueda del mouse o pellizco (hasta 7×), botones de acercar, alejar y centrar. Al elegir una provincia, el mapa se acerca suave.

### 6.3 Mapa 3D

Está en `features/conquest/map3d/` y usa three.js.

- **Cámara:** vista inclinada desde el sur. Se puede girar, acercar y alejar, y el paneo queda limitado al país. Al elegir una provincia, la cámara vuela hacia ella (salvo que el dispositivo pida reducir animaciones).
- **Terreno:** relieve con colores por bioma, sombreado y nieve. Encima carga una imagen tipo satélite generada aparte (`apps/web/public/textures/terrain.jpg`). Los países vecinos se ven en relieve, con bordes de provincias y ríos.
- **Mar:** agua profunda, plataforma más clara, oleaje suave y espuma en la costa.
- **Provincias:** del color del partido gobernante (UCR rayada). La seleccionada brilla en dorado y se eleva.
- **Capitales provinciales:** 23 pueblitos con su nombre (La Plata, Córdoba… Ushuaia). Tienen más casas cuanto más grande es la provincia, torres en las más grandes y un edificio de gobierno con la bandera del partido gobernante.
- **Capital Federal:** el **Obelisco**, la **Casa Rosada** y el **Congreso**. En guerra, el ejército de la Capital se para en una plataforma redonda frente a la costa.
- **Otras ciudades** (`Cities.tsx`):
  - 24 ciudades argentinas que no son capitales (Rosario, Mar del Plata, Bahía Blanca, Bariloche, Comodoro Rivadavia, etc.).
  - **24 ciudades de países vecinos** (Santiago, Valparaíso, Montevideo, Asunción, Santa Cruz de la Sierra, San Pablo, Río de Janeiro, Porto Alegre y otras), de tamaño según su importancia.
- **Puertos:** 7 sobre el Atlántico (Buenos Aires, Mar del Plata, Bahía Blanca, Puerto Madryn, Comodoro, Río Gallegos y Ushuaia), con un buque portacontenedores meciéndose y una grúa en el muelle.
- **Campo y energía:** 7 molinos pampeanos y 7 aerogeneradores con aspas que giran, 6 bombas de petróleo (Vaca Muerta, Catriel, Malargüe, golfo San Jorge) y 6 silos.
- **Bosques:** hasta 1.400 árboles en el Chaco, las Yungas, Misiones, la cordillera y la pampa. Pinos al sur y árboles de hoja ancha al norte.
- **Rutas:** caminos de tierra entre capitales vecinas.
- **Disturbios:** fuego, humo y una barricada en provincias que no controla el Estado o con malestar de 65 o más.
- **Patrulleros:** 3 autos de policía junto a la capital provincial cuando el malestar llega a 40 o hay disturbios.
- **Tropas (en guerra):** hasta 6 soldaditos del color de su fuerza, un mástil y un número. Los números se ocultan si se pisan; el de la provincia seleccionada siempre se ve.
- **Columnas en marcha:** arcos que se dibujan solos con una punta de flecha. Por cada arco marcha una columna: una **tanqueta** en los movimientos y un **tanque** en los ataques, seguidos de 3 soldados.
- **Batallas:** en las batallas del último turno, polvo, fogonazos, espadas cruzadas y un tanque.
- **Zoom:** ciudades, pueblos, molinos y tropas se achican de cerca y se agrandan de lejos (de la mitad a una vez y media) para que siempre se lean.

### 6.4 Modelos 3D hechos en Blender

- `art/blender/map_models.py` genera **22 modelos**: casa, torre de oficinas, edificio de gobierno, pino, árbol de hoja ancha, buque, soldado, soldado de infantería, Obelisco, molino con su rueda, grúa portuaria, bomba de petróleo ("cigüeña"), tanque, tanqueta de seis ruedas, barricada, Casa Rosada, Congreso, aerogenerador con su rotor, silo y patrullero.
- Cada modelo se arma en una sola pieza, con los colores pintados en los vértices y las sombras horneadas, y se exporta como archivo `.glb`.
- Los archivos ya generados viven en `apps/web/public/models/`. Copiarlos ahí es un paso manual: el script no lo hace solo.
- Si un modelo no carga, el juego usa una versión simple dibujada por código (conos en vez de árboles, un bote, casitas simples).

---

## 7. Cuenta, tienda, pagos, ranking, analíticas e idiomas

### 7.1 Cuenta

Usa **Better Auth** (`apps/api/src/auth.ts`, `apps/web/src/features/auth/`).

- **Registro con email y contraseña** (mínimo 8 caracteres). No se verifica el email.
- **"Continuar con Google"** (activado en producción).
- **Nombre de usuario:** de 3 a 24 caracteres (letras, números, `_`, `.`, `-`), único sin importar mayúsculas, con chequeo en vivo de si está libre. No se pueden mezclar alfabetos, para evitar nombres que imiten a otros. Se puede cambiar desde el perfil.
- **Jugar sin cuenta:** "Jugar sin cuenta (el progreso no se guarda)". Como invitado no podés guardar en el ranking, canjear códigos ni comprar. Si después creás la cuenta, se pasan tus partidas recientes.
- **Perfil:** nombre, email, partidas jugadas, mejor puntaje, mejor turno, las últimas 20 partidas, canje de código y cerrar sesión (pide confirmación).
- **Cambio de contraseña:** la página `/reset-password` existe, pero **no hay ningún botón para pedir el mail** y el envío de mails no está conectado, así que hoy nadie recibe el mail de recuperación.

### 7.2 Tienda y pagos

Catálogo (`packages/game-engine/src/entitlements.ts`), en dólares:

| Producto | Precio | Qué desbloquea |
|---|---|---|
| Pack Presidentes | US$ 2,99 | Los 9 presidentes pagos |
| Pack Oposición | US$ 1,99 | Hoy no desbloquea nada visible |
| Crisis Express | US$ 1,99 | El modo cronometrado |
| Escenarios Históricos | US$ 1,99 | 11 de los 14 escenarios (clásico y Conquista) |
| Sin Publicidad | US$ 2,99 | La web no tiene publicidad; solo aplicaría a la app |
| **Acceso Total** | **US$ 5,99** | Todo, incluidos los 3 escenarios más nuevos y 30 partidas guardadas por día |

Hay **tres caminos de compra**:

1. **Impultienda con Mercado Pago (el que funciona hoy).** La tienda `republica-en-llamas.impultienda.ar` vende **solo Acceso Total** (unos AR$ 9.690). Cuando se paga, el servidor recibe el aviso y genera un **código** (formato `RLL-XXXX-XXXX-XXXX`). El comprador lo ve en la página de reclamo (`/api/store/claim`, con el email y el número de pedido) y lo canjea en Perfil → Canjear código. Un reembolso o contracargo anula el código y saca el Acceso Total. El circuito se probó de punta a punta, incluido un canje en producción (`docs/guia-venta-impultienda.md`).
2. **Códigos de canje** (`redeemCode.ts`): se usan una sola vez, piden cuenta registrada y permiten 5 intentos por minuto. Hay 499 códigos de reserva guardados fuera del repositorio.
3. **Stripe:** es lo que usan los botones "Comprar" dentro del juego. La guía de venta dice que Stripe no aplica para esta cuenta (pide una cuenta de Estados Unidos). Desde el código no se puede confirmar si está configurado en producción; si no lo está, el botón muestra un error de conexión.

**Cómo se desbloquea:** lo comprado queda guardado en la cuenta y el servidor lo vuelve a verificar antes de aceptar una partida para el ranking.

### 7.3 Ranking, partidas e historial

- **Tabla de Líderes:** los 100 mejores puntajes, con filtros Todos, Desafío de hoy, Fácil, Normal, Difícil y Crisis.
- **Guardar una partida** pide cuenta. El servidor **vuelve a jugar todas tus decisiones** con el motor del juego y calcula él mismo el puntaje, así que no se puede inventar un puntaje desde el navegador.
- Las partidas de carrera y de Conquista no entran al ranking.
- **Historial:** pide cuenta. Muestra los logros por escenario ("N/14 superados") y tus partidas con dificultad, turno, fecha, final y puntaje.

### 7.4 Analíticas

- **PostHog** (`apps/web/src/lib/analytics.ts`), cargado solo cuando hace falta y con los datos personales enmascarados.
- **Eventos que se registran:** inicio de partida (incluida la Conquista), fin de partida, turno completado, crisis, sesión del Congreso, muestra del muro de pago, inicio de compra, compartir y experimentos.
- **Pruebas A/B** sobre el muro de pago: el texto del botón, el orden de precios y el momento en que aparece.
- **Lo que no se registra:** las compras completadas y a qué cuenta pertenece cada jugador.
- No hay Sentry ni otro rastreador de errores; solo los registros propios de Cloudflare.

### 7.5 Idiomas

- Existen **castellano** e **inglés** (`packages/game-engine/src/i18n/`). Todas las cartas tienen su versión en inglés y una prueba automática lo exige.
- **No hay selector de idioma en pantalla.** Muchas pantallas (perfil, tienda, cuenta, Aníbal, tutorial, finales) tienen el castellano escrito directo en el código.
- En la práctica, el juego se ve en castellano.

### 7.6 Seguridad (resumen)

- Límites de uso por minuto por usuario y por IP.
- Solo se aceptan pedidos desde la propia web.
- Los avisos de pago se verifican con firma.
- Los códigos y emails se guardan cifrados.
- En cada cambio se corren pruebas de seguridad y un escaneo de secretos.
- Detalle en `security_best_practices_report.md`.

---

## 8. Plataformas y despliegue

- **Web:** es la versión principal. Un solo "Worker" de Cloudflare sirve la página y la API en `https://republica-en-llamas.ilandaniele.workers.dev`. No hay dominio propio configurado.
  - Base de datos: Cloudflare D1.
  - Salas online: Durable Objects.
  - Una limpieza automática corre todos los días a las 04:00 UTC (borra sesiones vencidas, invitados sin uso y registros viejos).
- **No es instalable como app** desde el navegador (no hay PWA).
- **App de celular** (`apps/mobile`, Expo): es un **prototipo nativo** aparte, no una copia de la web.
  - Tiene 4 pantallas (inicio, partida, fin y ranking), compras con RevenueCat y anuncios de AdMob de prueba.
  - No tiene cuentas, ni Conquista, ni escenarios.
  - No se puede compilar tal como está (faltan los íconos) y el despliegue automático no la construye.
- **Despliegue:** automático al subir cambios a `main`. Primero se revisa el código, se corren las pruebas y se arma la web. Después se guarda un punto de restauración de la base, se aplican los cambios de la base, se publica y se verifica que el sitio responda.
- **Privacidad:** hay una página de privacidad (`/privacidad.html`), pero ningún lugar del juego la enlaza. No hay página de términos y condiciones.

---

## 9. Limitaciones conocidas y lo que todavía no existe

Todo lo de esta lista se verificó en el código.

**Conquista**
- **Los oficios civiles son una primera versión:** trabajador, empresario, militar, policía, espía y delincuente, con rango y calor policial. No están en el online.
- **El jugador no vota:** las elecciones se calculan con el apoyo de cada partido por provincia. No hay boleta ni voto propio.
- **No hay economía fuera de la presidencia:** inflación, reservas y demás solo existen dentro del gobierno nacional cuando sos presidente. Antes de eso, la "economía" se reduce a tus fondos.
- **Los partidos de la computadora no hacen campaña ni planean:** su apoyo se mueve al azar y con los eventos. Tampoco hay rivales con nombre propio.
- **Las leyes en la presidencia de Conquista no tienen la sesión completa** del Congreso: solo mandar o retirar.
- Si una presidencia larga llega al debate o a la elección del modo clásico (turnos 36 a 40 del gobierno), no hay una pantalla especial. Esto no está probado.
- **Online:**
  - La guerra queda fija al crear la sala: no se puede prender ni apagar en medio de la partida y no estalla sola.
  - No hay mapa 3D.
  - No se pueden sumar bots.
  - No hay lista pública de salas.
  - Todos arrancan como civiles incluso en escenarios históricos.
- La Conquista no tiene ranking ni guardado en la nube: el progreso vive solo en ese navegador.

**Modo clásico**
- El panel y el historial dicen "Turno X/50", pero ninguna partida llega a 50: termina como mucho cerca del turno 48.
- Dos finales dramáticos (derrota militar en Malvinas y aniquilación nuclear) están en cartas que el mazo nunca saca.
- El tutorial dice que ignorar una crisis termina la partida, pero solo pasa con el juicio político. También describe opciones de negociación que no están.
- Hay sistemas armados que no se usan en pantalla: acciones de prensa y el humor de los medios, una negociación del Congreso vieja y la relación con los personajes.
- Textos con problemas:
  - El final por espiral deflacionaria no tiene titular de diario.
  - El texto para compartir una victoria dice que el presidente "colapsó por mandato cumplido".
  - Dos frases de "Si hubieras…" nombran personajes que no existen en el juego.
- El historial muestra los identificadores internos de las cartas en vez de sus títulos.
- La pantalla de práctica de debate solo aparece en modo de prueba.

**Cuenta, tienda e idiomas**
- La contraseña se recupera con un código que se genera antes desde el perfil. No hay recuperación por mail porque no hay dominio: quien nunca generó su código no puede recuperarla.
- Los botones "Comprar" del juego usan Stripe, que según la guía de venta no aplica a esta cuenta. La venta real es por Impultienda y solo de Acceso Total.
- El Pack Oposición no desbloquea nada visible.
- "Sin Publicidad" no tiene efecto en la web porque la web no tiene publicidad.
- Los jugadores con Acceso Total que llegan a su tope de 30 partidas no ven el cartel de límite.
- No hay selector de idioma: el inglés existe pero no se puede elegir.
- No se registran las compras completadas en las analíticas.

**Plataformas**
- La app de celular es un prototipo que no compila tal como está y no está en las tiendas.
- No hay PWA, dominio propio ni página de términos, y la de privacidad no está enlazada.
