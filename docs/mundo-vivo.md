# Mundo vivo: diseño

Contrato de las fases 14 a 21 del [plan](plan-desarrollo.md). Quien programe una parte lee esto primero.

## Idea

La Conquista de un jugador deja de ser un tablero de provincias. Sos **un personaje parado en un punto del mapa**. Caminás,
te cruzás con gente y lugares, y eso te trae cartas. Las unidades son piezas que se desplazan por el terreno, como en Rome:
Total War o Civilization. Los demás políticos, los grupos armados y los países deciden por su cuenta.

Todo pasa por el mismo circuito:

1. **Algo pasa** en un lugar: caminaste hasta ahí, una unidad llegó, un país se enojó, el Congreso recibió una ley.
2. **Sale una carta** que lo cuenta, con el mapa a la vista y marcado el lugar.
3. **Decidís**, y la decisión mueve cosas que se ven: columnas, humo, relaciones, malestar, votos.
4. **El mundo responde** al cerrar el turno, y de ahí nace la carta siguiente.

Ninguna función existe suelta: cada sistema produce cartas y recibe sus efectos.

## Decisiones tomadas

- **Es una capa sobre Conquista** (`ConquestState.world`). Economía, partidos, elecciones, oficios, votante y presidencia siguen
  igual y se suman. Las partidas viejas y las online no tienen `world` y se juegan como siempre.
- **Es el único modo de un jugador.** La Conquista clásica (40 turnos) ya no se puede empezar; las partidas guardadas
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
- Se pelea contra lo que hay en la celda de destino. Una ciudad cae cuando cae su guarnición.
- Una ciudad con enemigos al lado está **sitiada**: pierde gente y le sube el malestar.
- Manda quien corresponde: el presidente a todas las del Estado, el gobernador a las de su provincia, el oficial a las de su
  zona y el rebelde a las suyas.

## Quién sos

`conquest/characters.ts` define a quién se puede elegir. Todos juegan el mismo modo; cambia con qué arrancan.

- **Un presidente:** los 12 de hoy, o el de una época histórica (compra).
- **Alguien importante:** gobernador, diputado, intendente, general, comisario, líder sindical, empresario o jefe de espías.
- **Un civil:** vecino, trabajador, docente, médico, fuera de la ley o la familia que vota.

## Inseguridad

`conquest/crime.ts` la calcula por provincia, de 0 a 100. Sube con el malestar, la crisis, la desocupación, la guerra y las
provincias sin Estado. Baja con policía o gendarmería en la zona, toque de queda y policía comunitaria. Se ve arriba del mapa
(donde estás parado), en el panel de cada provincia y en el del personaje.

- **Asalto** (`world/robbery.ts`): la chance depende de la inseguridad del lugar, tu custodia y tu cargo. Al presidente no lo
  asaltan. Pasan al menos 6 turnos entre uno y otro.
- Entregar todo sale bien el 94 % de las veces, correr el 75 % y resistirse el 50 %. Si sale mal hay un disparo, que mata el
  55 % de las veces, o el 30 % con seguridad de 60 o más.
- **Cartas:** `crime_alarm` (el barrio se organiza) y `crime_wave` (el gobierno tiene que responder).
- **Medido con bots que eligen al azar:** la inseguridad típica va de 27 a 44. Las partidas duraron de 36 a 243 turnos, unas 120 en
  promedio, y todas terminaron con la muerte del personaje. El guardado no pasó de 30 KB.

## Personaje

- Camina por turno según quién es: a pie y en micro si es civil, en avión si es presidente.
- **Hay que estar en el lugar**: militar, hacer campaña, invertir, espiar o usar el oficio pide estar en esa provincia.
- Llegar a un lugar puede traer un encuentro. Depende del lugar, del oficio, del cargo y de cómo está la zona.
- En cada lugar hay cosas para hacer: estudiar en la universidad, embarcarse en el puerto, rezar, hablar con la tropa.
- **Fuera de la ley:** robar armas en un arsenal, llevarse un blindado de una base, sabotear, tomar una ciudad. Sube el
  calor policial, y el presidente (vos o la computadora) decide qué manda.

## Cartas

Hay unas 140. Llegan por cinco caminos:

- **Encuentros:** al llegar a un lugar. Cada oficio tiene además uno propio, tres veces más probable en los lugares donde se trabaja.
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

Cuatro ramas de seis: Defensa, Economía, Estado y Ciencia. El presidente elige qué se investiga; si no sos vos, elige la
computadora y el árbol se mira. La ciencia por turno sale del presupuesto, de las universidades y de los acuerdos. Al
terminar una, sale una carta para elegir la siguiente.

## Congreso

- El presidente de la computadora manda leyes según su partido y cómo está el país.
- **Diputado o senador:** la ley te llega como carta. Leés qué hace, ves cómo vienen los bloques, negociás y votás. Después
  se ve la votación banca por banca. Cada bloque y cada legislador indeciso decide con su ideología, su lealtad y lo que le
  prometieron.
- **Presidente:** además de las cartas clásicas, mandás tus propias leyes y tratados.

## Diplomacia

- Están todos los países, cada uno con peso, orientación, relación con la Argentina (−100 a 100) y tensión (0 a 7).
- Escalones: calma, queja, protesta formal, sanciones, embajadores afuera, ultimátum, choques, guerra. Se sube de a uno.
- Cada país decide por turno según su interés: proponer comercio, pedir apoyo, quejarse, ayudar, amenazar o negociar la paz.
- El presidente puede: tratado de libre comercio, pacto de defensa, préstamo, ayuda, visita de Estado, protesta, sanciones,
  expulsar al embajador, ultimátum, ataque, declarar la guerra y negociar la paz.
- En guerra la tensión no baja con cartas: solo la paz la corta. Si gobierna la computadora, firma sola cuando el rival
  está cansado, cuando todo está perdido o a los 12 turnos. Al terminar la última guerra, las ciudades ocupadas vuelven.
- Los tratados pasan por el Congreso. En guerra llegan tropas por la frontera, buques por el mar y ataques a distancia.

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

## Código

`packages/game-engine/src/conquest/world/`: `types.ts`, `grid.ts`, `movement.ts`, `units.ts`, `battle.ts`, `hero.ts`, `forces` de la
computadora en `ai/`, `tech.ts`, `diplomacy/`, `religion.ts`, `congress.ts`, `cards/`, `orders.ts`, `turn.ts`, `validate.ts`.
Web: `apps/web/src/features/conquest/world/` y las piezas 3D en `components/country-map/map3d/units/`.
