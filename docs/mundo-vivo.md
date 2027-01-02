# Mundo vivo: diseño

Contrato de diseño del mundo vivo (ver el [plan](plan-desarrollo.md)). Quien programe una parte lee esto primero.

## Idea

No hay modos: el juego es uno solo y lo que se elige es el personaje. Sos **un personaje parado en un punto del mapa**. Caminás,
te cruzás con gente y lugares, y eso te trae cartas. Las unidades son piezas que se desplazan por el terreno, como en Rome:
Total War o Civilization. Los demás políticos, los grupos armados y los países deciden por su cuenta.

Todo pasa por el mismo circuito:

1. **Algo pasa** en un lugar: caminaste hasta ahí, una unidad llegó, un país se enojó, el Congreso recibió una ley.
2. **Sale una carta** que lo cuenta, con el mapa a la vista y marcado el lugar.
3. **Decidís**, y la decisión mueve cosas que se ven: columnas, humo, relaciones, malestar, votos.
4. **El mundo responde** al cerrar el turno, y de ahí nace la carta siguiente.

Ninguna función existe suelta: cada sistema produce cartas y recibe sus efectos.

## Decisiones tomadas

- **Es una capa sobre Conquista** (`ConquestState.world`). Economía, partidos, elecciones, trabajos, votante y presidencia siguen
  igual y se suman. Las partidas viejas y las online no tienen `world` y se juegan como siempre.
- **Es el único juego de un jugador.** La portada pregunta quién querés ser; no volver a poner un menú de modos. La versión de 40 turnos ya no se puede empezar; las partidas guardadas
  de ese modo se siguen jugando y mandando al ranking.
- **Con ranking.** El servidor vuelve a jugar la partida entera y calcula el puntaje; el navegador nunca lo manda. Hay una
  tabla para civiles, otra para alguien importante y otra para presidentes, porque quien ya tiene un cargo suma desde el
  primer turno. Entran las partidas empezadas con la cuenta y con conexión, hasta 90 días después de empezarlas.
- **Si la partida es larguísima** (unos 500 turnos) se llena el registro de jugadas. Se sigue jugando igual y al ranking va
  con los puntos que tenía en ese momento.
- **Sin último turno.** La partida termina si te matan, si te retirás o si te echan del país. Una partida vieja del mundo vivo
  pierde su límite al cargarla.
- **Guarnición y columna son cosas distintas.** `province.troops` es la gente dentro de la ciudad. Las unidades de campo
  salen de ahí, o se entrenan, y se mueven solas. Una unidad recién salida marcha y pelea desde el turno siguiente.
- **Los países son los reales**, pero todo lo que hacen sale de la simulación. Ninguno trae un ataque escrito de antemano.
- **Ninguna religión está asociada a la violencia.** Los grupos armados son inventados (Frente Ceniza) o servicios de un
  país con el que ya escalaste un conflicto. Las religiones crecen, piden cosas y se reparten el país.
- **La guerra entre países es rara.** Hay que subir siete escalones, y en cada uno se puede bajar.

## Mapa

- Grilla de 60 × 115 celdas de 8 unidades de mapa (unos 36 km), generada desde el relieve real por
  `scripts/build-campaign-grid.ts`. Una celda es un entero: `fila * 60 + columna`.
- Terreno: mar, llano, monte, sierra, montaña y cumbre (no se pasa). Las rutas van a mitad de costo.
- Lugares: 24 capitales, ciudades grandes, bases, puertos, universidades, yacimientos, campo, santuarios y pasos de frontera.

## Unidades

| Unidad | Va por | Pasos | Alcance | Para qué |
|---|---|---|---|---|
| Infantería | Tierra | 6 | 1 | Toma y sostiene ciudades |
| Blindados | Tierra, no montaña | 10 | 1 | Rompe líneas en llano |
| Artillería | Tierra | 5 | 3 | Bombardea sin recibir respuesta; débil de cerca |
| Policía | Tierra | 6 | 1 | Protestas y sitios; baja el malestar |
| Gendarmería | Tierra | 6 | 1 | Fronteras y montaña |
| Rebeldes | Tierra | 7 | 1 | Fuertes en monte y sierra |
| Buque | Mar | 14 | 3 | Bombardea la costa y cuida el mar |
| Submarino | Mar | 12 | 1 | No se ve; hunde buques |
| Dron | Aire | 16 | 6 | Explora y golpea de lejos |
| Enjambre | Aire | 12 | 5 | Golpea a todo lo que rodea el blanco; se gasta al usarlo |

- Mover no gasta acciones: cada unidad tiene pasos por turno. Un destino lejano queda como rumbo y sigue sola.
- Con el mouse, el clic derecho la manda en el acto y solo pregunta antes de atacar o si no se puede ir. Con el dedo se confirma siempre.
- Se pelea contra lo que hay en la celda de destino. Una ciudad cae cuando cae su guarnición.
- Una ciudad con enemigos al lado está **sitiada**: pierde gente y le sube el malestar.
- Manda quien corresponde: el presidente a todas las del Estado, el gobernador a las de su provincia, el oficial a las de su
  zona y el rebelde a las suyas.

### Nombres y armas de verdad

- Cada unidad argentina lleva el nombre de una real y el arma que usa (`world/arsenalData.ts`): por ejemplo, un regimiento de
  tanques con el TAM o un buque clase MEKO. El nombre queda fijo en `FieldUnit.badge`.
- Los otros 193 países tienen fusil, tanque, artillería, buque, submarino y dron. Se ven en su ficha y en las unidades que mandan.
- **Dato sin confirmar del todo:** una parte se cotejó con Wikipedia y otra es conocimiento general. Fusiles, drones y clases de
  buque de países chicos son lo menos seguro. El submarino ARA San Juan no se usa, por respeto.

## Organizaciones armadas

`world/group.ts`: un cartel o una guerrilla con nombre propio, que se funda desde el panel Vos o al elegir a la persona que lo dirige.
Todas son inventadas; el juego no explica cómo se hace ninguna droga.

- **Zonas:** ciudades, puertos, pasos y pozos (`spots.ts`). Se toman estando ahí, si no hay una unidad del Estado. Cada una deja
  fondos por turno (`ZONE_RENT`).
- **Se pierden** cuando entra una unidad del Estado y no queda gente propia.
- **El Estado reacciona:** refuerza la capital al fundarse el grupo y suma unidades según cuántos enemigos ve.
- **Rival:** la computadora puede levantar otra organización que compite por las mismas zonas.
- En el mapa cada zona tiene un anillo: dorado las tuyas, rojo las del rival, con el nombre escrito una sola vez por grupo de zonas.
- **Medido con bots:** el cartel que se expande sostiene de 7 a 10 zonas y toma la capital en unas 4 de 24 partidas.

## Política internacional y diario

- **Focos** (`world/flashpoints.ts`): guerras, virus, crisis y bloqueos entre países que nacen solos, suben de 1 a 3 y se apagan. Cambian
  el dólar, la salud, la seguridad o el malestar, y traen sus cartas (`cards/globe.ts`), distintas para presidente y para el resto.
- **Diario:** el botón Diario muestra la tapa del turno, con el foco más grave, lo que pasó en el país y en el mundo.
- **Noticias reales** (`world/today.ts`): son una variante que se elige en "Punto de partida", al lado del mundo inventado (el de siempre) y de las épocas históricas. La partida arranca con los temas de los que hablan los medios ese día, según GDELT. El diario los
  marca y dice de qué fecha son. El tema y los países son reales; los titulares y cómo sigue son ficción. No entran en las épocas históricas.
- Lo que pasa en el país sale siempre de la partida.

## Quién sos

`conquest/characters.ts` define a quién se puede elegir. Todos juegan el mismo modo; cambia con qué arrancan.

- **Un presidente:** los 12 de hoy, o el de una época histórica (compra).
- **Alguien importante:** gobernador, diputado, intendente, general, comisario, líder sindical, empresario o jefe de espías.
- **Quien manda una organización armada:** jefe de cartel o comandante.
- **Un civil:** vecino, trabajador, docente, médico, fuera de la ley o la familia que vota.

## Carrera política

`conquest/elections.ts` (`openOffices`, `careerStage`) y `conquest/politics/section.ts`. El camino es partido, sección local, concejal,
intendente, gobernador y, al final, diputado, senador o presidente, a elección. `player.reached` guarda el cargo más alto que tuvo el
personaje: lo ya ganado queda abierto para volver o variar. Cartas propias: dos de quien preside la sección y dos del Senado.

## Vida en un país vecino

Código en `conquest/world/abroad/`. Se puede ir a Santiago, Montevideo, Asunción, Tarija y Porto Alegre, a pie, por agua o en avión, y hacerse un
nombre allá. Cada país guarda por separado tu fama, tu militancia y cuánto te miran las autoridades.

- **Qué se hace:** ocho acciones, en la pestaña «En este país»: conocer gente, trabajar por el día, militar, hablar en la plaza, pedir la residencia
  y presentarse a concejal, entre otras. Las que son de la Argentina (trabajar, marchar, ofrecerse) no se pueden hacer desde afuera.
- **Movimientos:** tres por país, de izquierda, centro y derecha, con nombres inventados. Una carta los presenta cuando ya te conocen.
- **Rangos:** visitante, militante, referente (30 de militancia), dirigente (70) y concejal. Un extranjero no llega a presidente.
- **Riesgo:** con 65 de atención llega un aviso y con 100 te expulsan y la frontera queda cerrada por 12 turnos. Tampoco se entra a un país en guerra
  con la Argentina.
- **Presidente:** no milita afuera; hace visitas de Estado.

## Campaña

`world/campaign/` da un rumbo sin poner un final: siete campañas de 4 o 5 capítulos, según el personaje. Una meta cumplida no se pierde y el último
capítulo no termina la partida.

## Punto de partida

Se elige al empezar, en "Punto de partida":

- **Hoy:** un mundo inventado, o los temas de las noticias reales del día.
- **Hoy, con problemas (o suerte):** ocho situaciones, para presidentes de hoy y civiles.
- **Otras épocas:** 20 escenarios, de 1930 a 2024. Los presidentes del pasado siempre empiezan en la suya.

| Situación | Cómo empieza |
|---|---|
| El país en default | Más inflación, dólar y desempleo; sin reservas ni confianza |
| El cartel manda en el río | Una organización ya maneja Rosario y Santa Fe, con bandas en la calle |
| El país partido | Cinco provincias del norte en manos rebeldes; siempre en guerra. La tuya nunca está entre ellas |
| Tensión en el Atlántico Sur | Relación rota con el Reino Unido |
| Al borde de la guerra nuclear | Estados Unidos y Rusia se amenazan; la alarma arranca alta |
| El mundo frenado | Epidemia grave, un canal cerrado y mala cosecha |
| Entre dos gigantes | Guerra comercial entre Estados Unidos y China |
| Viento de cola | Precios quietos y reservas llenas |

Cada época también arranca con lo que pasaba afuera: la crisis del petróleo en 1973, Irak y Kuwait en 1991, la epidemia en 2020.

**El año importa.** Pasan dos turnos por año. En una época vieja no hay países que no existían, ni tecnologías sin inventar (el árbol dice
en qué año llega cada una), ni bombas antes de 1945, ni ataques informáticos antes de 1995, ni influencers antes de 2006.

Los datos están en `world/beginningsData.ts`; los aplica `world/beginnings.ts`. Los años están en `world/nationsData.ts` y `world/tech.ts`.

## Inseguridad

Los asaltos empiezan en el turno 5: antes, nadie puede perder la partida en una esquina.


`conquest/crime.ts` la calcula por provincia, de 0 a 100. Sube con el malestar, la crisis, la desocupación, la guerra y las
provincias sin Estado. Baja con policía o gendarmería en la zona, toque de queda y policía comunitaria. Se ve arriba del mapa
(donde estás parado), en el panel de cada provincia y en el del personaje.

- **Asalto** (`world/robbery.ts`): la chance depende de la inseguridad del lugar, tu seguridad y tu cargo. Al presidente no lo
  asaltan. Pasan al menos 6 turnos entre uno y otro.
- Entregar todo sale bien el 94 % de las veces, correr el 75 % y resistirse el 50 %. Si sale mal hay un disparo, que mata el
  55 % de las veces, o el 30 % con seguridad de 60 o más.
- **Cartas:** `crime_alarm` (el barrio se organiza) y `crime_wave` (el gobierno tiene que responder).
- **Medido con bots que eligen al azar:** la inseguridad típica va de 27 a 44. Las partidas duraron de 36 a 243 turnos, unas 120 en
  promedio, y todas terminaron con la muerte del personaje. El guardado no pasó de 30 KB.

## Energía, seguridad y custodia

- **Energía** (`world/energy.ts`), de 0 a 100: trabajar, militar, hacer campaña o marchar la gastan. Cada noche devuelve 18, más 8
  por cada acción sin usar. «Descansar» gasta una acción y devuelve 35. Sin energía suficiente, la orden no se puede dar.
- **Seguridad:** qué tan a salvo está tu personaje. La tiene todo el mundo, con custodia o sin ella.
- **Custodia** (`guards.ts`): gente que te cuida. La contratás con plata o viene con el cargo de gobernador o presidente, y sube la
  seguridad. Un civil sin custodia nunca ve esa palabra en un costo.

## Personaje

- Camina por turno según quién es: a pie y en micro si es civil, en avión si es presidente.
- **Hay que estar en el lugar**: militar, hacer campaña, invertir, espiar o usar el trabajo pide estar en esa provincia.
- Llegar a un lugar puede traer un encuentro. Depende del lugar, del trabajo, del cargo y de cómo está la zona.
- En cada lugar hay cosas para hacer: estudiar en la universidad, embarcarse en el puerto, rezar, hablar con la tropa.
- **Fuera de la ley:** robar armas en un arsenal, llevarse un blindado de una base, sabotear, tomar una ciudad. Sube el
  calor policial, y el presidente (vos o la computadora) decide qué manda.

## Plata, cárcel y bandas

Reglas en `world/money.ts`, `world/jail.ts` y `world/turf.ts`.

- **Costo de vida:** entre 4 y 6 por turno según el cargo; un presidente no paga. Sube con la inflación y con lo que tenés de más de 40.
- **Deuda:** lo que falta se debe, con 4 % de interés por turno y un tope de 40. Se paga sola con lo que sobra.
- **Cinco estados:** en deuda, sin un peso (menos de un turno de gastos), justo (menos de 4), tranquilo y de sobra (140 o más).
- **Desesperación:** un civil en deuda o sin un peso recibe ofertas de robo. La probabilidad de que salga bien figura en la respuesta.
- **Cárcel:** quita cargo, candidatura y cartas pendientes, y baja el calor policial. La condena tiene un tope de 20 turnos. El respeto
  empieza en 5; con 35 se puede encabezar un cartel desde adentro.
- **Bandas:** nacen desde el turno 8 donde la inseguridad llega a 56, y desde 2010 ya hay una en Santa Fe. Con 46 o más crecen y pasan a
  la provincia vecina; con policía o gendarmería cerca, o con menos de 30, pierden esquinas. Todas son inventadas.

## Cartas

Hay unas 250. Contestar una gasta una acción de las que tenés en el turno. «No hacer nada» no gasta ninguna. Las que hay que responder sí o sí,
como una detención o un ultimátum, tampoco gastan.

Llegan por cinco caminos:

- **Encuentros:** al llegar a un lugar. Cada trabajo tiene además uno propio, tres veces más probable en los lugares donde se trabaja.
- **Crisis y países:** atentados, robos de armas, propuestas, quejas y guerras. Son lo primero que se ve al abrir el turno.
- **Momentos:** si la mesa quedó vacía al abrir el turno, puede salir una carta por cómo están las cosas: el cargo, una guerra, un
  toque de queda, tropas cerca, un invento terminado, una columna a tu mando o la clandestinidad. En un país tranquilo, sin nada de
  eso, no sale ninguna. Las que cuentan una primera vez (vuelve el tren, el pueblo del reactor) salen una vez por partida.
- **Leyes y tecnologías:** el voto en tu cámara y la próxima investigación.
- **Historias:** algunas respuestas dejan un asunto abierto. A los pocos turnos llega cómo terminó, y si volvés al lugar te enterás
  antes. Se ven en el panel Vos y con un signo de pregunta en el mapa. Hay hasta ocho a la vez, y se olvidan si ya no te tocan
  (por ejemplo, si dejaste la presidencia).

**Cada respuesta avisa lo que trae:** fondos, apoyo, relación o tensión con un país, ciencia, qué unidad sale, la probabilidad si
es una apuesta y si va a traer novedades. Una carta no se repite antes de nueve turnos.

Para sumar una carta: definirla en `cards/` (con al menos una respuesta que cualquiera pueda dar), escribir sus textos en los dos
idiomas y elegirle una escena en `worldCardScenes.ts`. Los tests avisan si falta algo.

## Tecnologías

Cinco ramas: Defensa, Economía, Estado y Ciencia, de seis cada una, y Atómica, de ocho. El presidente elige qué se investiga; si no sos vos, elige la
computadora y el árbol se mira. La ciencia por turno sale del presupuesto, de las universidades y de los acuerdos. Al
terminar una, sale una carta para elegir la siguiente.

## Congreso

- El presidente de la computadora manda leyes según su partido y cómo está el país, y negocia para que salgan: aprueba unas dos de cada tres.
- **Diputado o senador:** son dos cargos distintos y se eligen en las urnas; el cargo define en qué cámara votás. La ley te llega como carta. Leés qué hace, ves cómo vienen los bloques, negociás y votás. Después
  se ve la votación banca por banca. Cada bloque y cada legislador indeciso decide con su ideología, su lealtad y lo que le
  prometieron.
- **Presidente:** además de las cartas clásicas, mandás tus propias leyes y tratados.
- Los legisladores pesan qué tan bien le viene la ley al país, no solo de qué partido sale.

## Diplomacia

- Están todos los países, cada uno con peso, orientación, relación con la Argentina (−100 a 100) y tensión (0 a 7).
- Escalones: calma, queja, protesta formal, sanciones, embajadores afuera, ultimátum, choques, guerra. Se sube de a uno.
- Cada país decide por turno según su interés: proponer comercio, pedir apoyo, quejarse, ayudar, amenazar o negociar la paz.
- El presidente puede: tratado de libre comercio, pacto de defensa, préstamo, ayuda, visita de Estado, protesta, sanciones,
  expulsar al embajador, ultimátum, ataque, declarar la guerra y negociar la paz.
- En guerra la tensión no baja con cartas: solo la paz la corta. Si gobierna la computadora, firma sola cuando el rival
  está cansado, cuando todo está perdido o a los 12 turnos. Al terminar la última guerra, las ciudades ocupadas vuelven.
- Una gestión por país y por turno. Un ataque a distancia cuesta 6 de plata.
- Las potencias aguantan más: una guerra forzada dura unos 6 turnos contra Uruguay y unos 11 contra Estados Unidos o China.
- Los tratados pasan por el Congreso. En guerra llegan tropas por la frontera, buques por el mar y ataques a distancia.

## Fortuna

Pasados los 150 de plata, cuidar la fortuna cuesta el 6 % de lo que sobra por turno, y las donaciones bajan cuanto más tenés. El
panel Vos lo avisa. Antes la plata crecía sin techo y desde la mitad de la partida nada costaba.

## Religión

- Seis grupos por provincia: católicos, evangélicos, musulmanes, judíos, otras creencias y sin religión.
- Las comunidades crecen, abren templos y piden cosas por carta. Un movimiento puede proponer una religión oficial.
- El presidente puede declarar una religión oficial o el Estado laico. Imponer agrada a unos, enoja a los demás, mueve
  relaciones con otros países y puede dividir provincias.

## Atentados y sitios

- Los hace el Frente Ceniza cuando hay mucho malestar, o un país en los escalones altos.
- Tipos: bomba, toma de rehenes, sabotaje, ciberataque y toma de una ciudad con sitio. Se ven en el mapa donde pasan.
- El presidente responde en el momento: mandar policía, ejército o drones, negociar, evacuar o cerrar la frontera.

## Órdenes de último momento

Cerrar fronteras, cerrar el espacio aéreo, movilización general, toque de queda, cadena nacional y evacuación. Duran unos
turnos, cuestan aprobación y cambian lo que pasa esos turnos.

## Era nuclear

Todo es una abstracción de juego: no hay ningún dato técnico real sobre armas. Ningún país tiene un guion: lo único fijo es
quién ya la tiene hoy.

**El mundo.** Nueve países arrancan con la bomba. Hasta cinco más, con industria y miedo, pueden conseguirla. La alarma
nuclear va de 0 a 100 y sube con las crisis entre potencias, los países nuevos y las pruebas.

**Que se ataquen entre ellos** pide todo esto junto: dos potencias enfrentadas en el último de cinco escalones durante 4
turnos, alarma de 55 o más y, aun así, un 20 % por turno. Si cae una, casi siempre hay respuesta, y puede haber tandas. Desde
12 bombas es guerra mundial y le puede tocar a la Argentina.

**La bomba argentina.** Solo un presidente:

1. Investigar Minería de uranio y Enriquecimiento.
2. Arrancar el programa: 45 de plata. Avanza 4 puntos por turno y gasta 1,5 de reservas; se frena con menos de 8.
3. A los 50 puntos se frena hasta tener Diseño de ojivas.
4. A los 100, la prueba: 70 % de que salga. Si falla, contamina y se pierden 30 puntos.
5. Cada ojiva cuesta 28 de plata y reservas. Máximo, cinco.

La sospecha crece cada turno, el doble si se prometió no hacerla. Con 100 llegan las sanciones; desde 90 alguien puede
bombardear el laboratorio. Si se pierde la presidencia, el gobierno siguiente deja oxidar el programa: 10 puntos por turno,
hasta desarmarlo.

**Lanzarla** pide siete condiciones juntas: tener una ojiva, misiles que lleguen o ser vecinos, estar en guerra con ese país,
que lleve 3 turnos, alarma de 45, movilización decretada, e ir perdiendo o tener una ciudad destruida. Borra una capital. Un
país armado responde el 90 % de las veces; uno sin bomba puede tener un amigo que sí.

**Si apuntan a la Argentina** hay un turno de aviso, con sirena, marca en el mapa y carta: bajar a un refugio, escapar, avisar
a la ciudad o intentar derribarlo con Escudo antimisiles. La ciudad deja de existir: ruinas en el mapa, muertos, cuarteles
perdidos y economía golpeada. Si cae la Capital, el gobierno se muda.

**Tu personaje.** A un casillero o menos del impacto, muere salvo que esté bajo tierra (45 %; 80 % con refugio propio; 15
puntos más con Defensa civil). Hasta tres casilleros, quemaduras y dosis. Con dosis 100 también termina la historia. La dosis
baja con yodo, con Medicina nuclear o yéndose a una provincia limpia.

**Invierno nuclear.** Cada bomba suma 4 de hollín, que baja 1,5 por turno. Desde 15, 40 y 70 empieza cada etapa: cosechas
flojas, hambre y noche larga. Suben la inflación y el malestar, muere gente en el mundo y, en la peor, quien no tiene nada
guardado puede no pasar el turno. Cultivos sin sol reduce el golpe a la mitad.

**Cartas:** 28, con ilustración propia. **Acciones:** marchar contra la bomba, cavar un refugio, tomar yodo y buscar en las
ruinas. **En el mapa:** hongo, cráter, ruinas con nombre, ceniza por provincia, blanco del misil, luz y tierra según el
invierno.

**Medido** con un bot dedicado, 48 partidas de presidente: 5 arrancaron el programa y 3 probaron la bomba, entre los turnos 64
y 77.

## Código

`packages/game-engine/src/conquest/world/`: `types.ts`, `grid.ts`, `movement.ts`, `units.ts`, `battle.ts`, `hero.ts`, `forces` de la
computadora en `ai/`, `tech.ts`, `diplomacy/`, `religion.ts`, `congress.ts`, `cards/`, `orders.ts`, `turn.ts`, `validate.ts`. La era nuclear
está en `atom/`, `cards/atom/` y `cards/moments/atomic.ts`; en la web, en `world/atom/`.
Web: `apps/web/src/features/conquest/world/` y las piezas 3D en `components/country-map/map3d/units/`.
