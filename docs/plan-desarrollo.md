# Plan de desarrollo: República en Llamas

Documento vivo, al día al 28 de diciembre de 2026. Junta todo lo que pediste para el juego, ordenado en fases. Cada ítem tiene un estado:

- ✅ hecho y en producción
- 🔄 en curso (PR abierto o en desarrollo)
- ⏳ pendiente

Las ideas nuevas van al final, en "Ideas por ubicar", y después las movemos a su fase.

La descripción de lo que el juego hace hoy está en [funcionalidad-actual.md](funcionalidad-actual.md).

## Visión

Un juego de rol de estrategia sobre la vida política argentina, como un rol de mundo abierto pero por turnos y en un mapa.

El juego es uno solo, "Tu historia", y cambia según a quién elegís (ver [mundo vivo](mundo-vivo.md)):

- **Un presidente:** uno de hoy o el de una época histórica.
- **Alguien importante:** un gobernador, un general, un empresario o quien dirige un cartel o una guerrilla (inventados).
- **Un civil:** arrancás de cero y armás tu vida, o solo trabajás, votás y vivís lo que deciden otros.

La partida no tiene un último turno: dura mientras sigas con vida. Aparte quedan las partidas online, de 1 a 6 personas, y las
partidas cortas solo con cartas: presidente, carrera política, épocas históricas, desafío del día y debate.

Cada turno te toca una carta, que puede ser una desgracia o una oportunidad. Lo que decidís cambia tu popularidad, tu plata, el país y el mapa. Si el país se desmadra hay protestas, represión, golpes y hasta guerra civil. Si el país aguanta, la partida sigue tranquila.

## Fase 0: Arreglos detectados en la revisión del código

Salen de [funcionalidad-actual.md](funcionalidad-actual.md), sección 9.

| Ítem | Estado |
|---|---|
| Recuperar contraseña con código de recuperación (sin mail, no hay dominio) | ✅ PR #177 |
| Selector de idioma y juego completo en inglés | ✅ PRs #184 y #197 |
| "Turno X/50" cuando ninguna partida llega a 50 | ✅ PR #179 |
| Finales de Malvinas y nuclear, y otras seis cartas que nunca salían | ✅ PRs #179 y #183 |
| Historial con títulos de cartas en vez de identificadores | ✅ PR #179 |
| Textos rotos: titular de deflación, "colapsó por mandato cumplido", personajes inexistentes | ✅ PR #179 |
| Botones "Comprar": van a Impultienda | ✅ PR #184 |
| Pack Oposición y "Sin Publicidad": ya no se ofrecen en la web | ✅ PR #184 |
| Conquista online: mapa 3D y bots | ✅ PR #190 |
| Conquista: guardado en la nube y ranking | ✅ PR #185 |
| App de celular que no compila (falta probarla en un teléfono) | ✅ PR #182 |
| App instalable, términos (a revisar por el dueño) y enlace a privacidad | ✅ PR #184 |

## Fase 1: Mapa realista (Rome Total War / TEG, pero moderno)

| Ítem | Estado |
|---|---|
| Mapa 3D con relieve, Andes nevados, mar, ríos y rutas | ✅ |
| Modelos hechos en Blender (`art/blender/map_models.py`): casas, rascacielos, edificios de gobierno, árboles, buques, soldados, tanques, molinos, aerogeneradores, silos, petróleo y grúas | ✅ |
| Época moderna: sin castillos ni veleros; casas con terraza, torres vidriadas, portacontenedores y tanques | ✅ |
| Casa Rosada, Congreso y Obelisco en la Capital | ✅ |
| Animaciones: molinos, aerogeneradores y barcos que se mecen | ✅ |
| Ciudades más chicas y densas, que cambian de tamaño con el zoom: compactas y con detalle de cerca, legibles de lejos | ✅ |
| Zoom mucho más amplio, tanto para acercar como para alejar | ✅ |
| Nombre en todas las ciudades: 23 capitales, 24 ciudades argentinas grandes y 24 de países vecinos | ✅ |
| Países vecinos con sus ciudades: Chile, Uruguay, Paraguay, Bolivia y Brasil | ✅ |
| Tropas que marchan en columna por rutas curvas, con un tanque o una tanqueta adelante, en lugar de una flecha recta | ✅ |
| Patrulleros en provincias con malestar | ✅ |
| Terreno más realista con Blender: textura satelital horneada con luz, sombras y biomas | ✅ PR #173 |
| Más variedad de edificios: chalets con techo de teja, edificios de departamentos y árboles más frondosos | ✅ PR #175 |
| Modelos por región: estancias, ranchos del norte, cabañas patagónicas | ✅ PR #181 |
| El mapa muestra el efecto de cada carta: resalta la provincia afectada y el malestar se ve en escalones | ✅ PR #181 |
| Mapa más grande: Sudamérica completa | ✅ PR #189 |

## Fase 2: Partida tranquila, la guerra solo si se desmadra

| Ítem | Estado |
|---|---|
| La partida arranca en paz salvo que marques "Empezar en guerra" | ✅ PR #171 |
| La guerra estalla sola en caso de crisis: 5 provincias al borde de la rebelión o la Capital al borde del golpe | ✅ PR #171 |
| Lo mismo para partidas online: guerra por crisis, con aviso de cinco turnos | ✅ PR #190 |
| Niveles intermedios antes de la guerra: protesta, represión policial y estado de sitio | ✅ PR #180 |
| La crisis económica también empuja a la guerra (inflación y estabilidad de la presidencia) | ✅ PR #180 |

## Fase 3: Modo historia / leyenda, la vida de un civil

| Ítem | Estado |
|---|---|
| Elegir al empezar: presidente histórico o civil desde abajo | ✅ |
| Elegir oficio: trabajador, empresario, militar, policía, espía (curso en la SIDE) o delincuente | ✅ PR #174 |
| Rango dentro de cada oficio y fama en lo que hagas | ✅ PR #174 |
| Delincuente: robos que dan plata y fama entre ladrones, y "calor" policial que termina en arresto | ✅ PR #174 |
| Empresario: invertir capital que baja el malestar y mueve la economía | ✅ PR #174 |
| Espía: el curso en la SIDE y después espiar o hundir a rivales | ✅ PR #174 |
| Cartas según tu oficio: ascensos, grandes negocios y arrestos | ✅ PR #174 |
| Más oficios y rubros (médico, docente, sindicalista, periodista, deportista, influencer…) | ✅ PR #194 |
| Cambiar de oficio a lo largo de la vida, con historial | ✅ PR #194 |

## Fase 4: Tropas según quién sos

| Ítem | Estado |
|---|---|
| Presidente y gobernador: entrenan y mueven el ejército | ✅ |
| Militar con rango: comanda tropas de su provincia aunque sea civil, y puede sacar tanques a la calle | ✅ PR #174 |
| Policía con rango: mueve a la policía | ✅ PR #187 |
| Civil con mucho poder (renombre y partido): entrena rebeldes | ✅ PR #174 |
| Tipos de fuerza separados (ejército, policía, gendarmería, rebeldes), cada uno con su modelo: tanque, tanqueta o patrullero | ✅ PR #187 |
| Seleccionar tropas en el mapa y darles órdenes desde ahí | ✅ PR #187 |
| Usar la policía o el ejército contra una protesta, con costo de popularidad | ✅ PR #180 |

## Fase 5: Partido propio

| Ítem | Estado |
|---|---|
| Fundar partido con nombre y color | ✅ |
| Foto o logo propio del partido (queda solo en el dispositivo) | ✅ PR #188 |
| Manejar el partido: línea ideológica, alianzas, internas y candidatos | ✅ PR #188 |

## Fase 6: Economía para todos

| Ítem | Estado |
|---|---|
| Como presidente: inflación, déficit, reservas, mercados (mediante las cartas del modo clásico) | ✅ |
| Medidas económicas directas como presidente: tasas, emisión, cepo, subsidios y obra pública | ✅ PR #180 |
| Economía nacional visible fuera de la presidencia: inflación, dólar y desempleo que afectan a todos | ✅ PR #180 |
| Un empresario grande puede inyectar o sacar capital y mover la economía | ✅ PR #180 |

## Fase 7: Elecciones donde votás

| Ítem | Estado |
|---|---|
| Elecciones periódicas donde competís por cargos | ✅ |
| Votar como civil y como presidente | ✅ PR #188 |
| Candidatos de la IA a presidente: si no competís, alguien gana igual | ✅ PR #188 |
| Campaña, debates y encuestas | ✅ PR #188 |

## Fase 8: Conflictos a gran escala

| Ítem | Estado |
|---|---|
| Rebeliones, incursiones extranjeras, golpes, resistencia y guerra civil | ✅ (con guerra activa) |
| Protestas con gente en la calle, piquetes y represión | ✅ PRs #180 y #181 |
| Guerra civil: dividir el país o pasar de un partido a otro | ✅ (solo y online) |
| Países vecinos que reaccionan: refugiados, apoyo o invasión | ✅ PR #180 |

## Fase 9: Balance

| Ítem | Estado |
|---|---|
| Simulaciones de bots por escenario (`simulation.ts`) | ✅ |
| Simulaciones por oficio: que cada camino pueda llegar lejos sin ser trivial | ✅ PR #180 |
| Delincuente: ganaba 18 fondos por turno sin riesgo; ahora los robos pueden salir mal | ✅ PR #180 |
| Ajuste de cartas buenas y malas por oficio y por época | ✅ PR #194 |

## Fase 10: Un solo juego, con mapa y cartas en todos lados

| Ítem | Estado |
|---|---|
| Conquista con cartas ilustradas desde el primer turno, al lado del mapa | ✅ PRs #207 y #211 |
| El modo presidente muestra el mapa y cómo va cada provincia | ✅ PR #211 |
| Decretos, compra de legisladores y consulta popular dentro de Conquista | ✅ PR #212 |
| Prensa: conferencias, pauta y peleas con los medios | ✅ PR #212 |
| Menú de inicio por modos, con una partida guardada en cada uno | ✅ PR #212 |
| Jugar sin conexión, solo | ✅ PR #212 |

## Fase 11: Conquista online completa

| Ítem | Estado |
|---|---|
| Las mismas reglas que jugando solo: cartas, economía, presidencia y guerra | ✅ PR #206 |
| Salas públicas, presidente histórico, bots que se sublevan y sacar jugadores | ✅ PR #212 |
| Ranking online entre cuentas | ✅ PR #212 |
| Tu fila marcada en la tabla online | ✅ PR #218 |

## Fase 12: Realismo y diseño

| Ítem | Estado |
|---|---|
| Relieve y color con datos satelitales reales | ✅ PR #216 |
| Modelos nuevos en Blender y nada flotando sobre el mapa | ✅ PRs #205 y #216 |
| Diseño nuevo en todas las pantallas, para celular y compu, con escenas hechas en Blender | ✅ PR #217 |
| Maqueta animada de la Casa Rosada: se queda, con un botón para cambiar entre foto y maqueta | ✅ PR #218 |

## Fase 13: Ciudadano de a pie

| Ítem | Estado |
|---|---|
| Jugar como alguien que trabaja, paga las cuentas y vota, sin partido ni cargos | ✅ PR #218 |
| Marchar contra el gobierno o ayudar en el comedor del barrio | ✅ PR #218 |
| Final propio: si no llegás a fin de mes cuatro turnos seguidos, te vas del país | ✅ PR #218 |

## Mundo vivo (fases 14 a 21)

El juego pasa a ser un mundo donde sos un personaje en el mapa, las unidades se desplazan y los demás
deciden solos. El diseño completo está en [mundo-vivo.md](mundo-vivo.md).

## Fase 14: Unidades que se mueven

| Ítem | Estado |
|---|---|
| Grilla de terreno real, con rutas, sierras, montañas y mar | ✅ PR 219 |
| Infantería, blindados, artillería, buques, submarinos, drones y enjambres | ✅ PR 219 |
| Las columnas caminan, siguen un rumbo y pelean donde se encuentran | ✅ PR 219 |
| Sitios: rodear una ciudad la desgasta | ✅ PR 219 |
| La computadora mueve rebeldes, invasores y al Estado | ✅ PR 219 |

## Fase 15: Tu personaje

| Ítem | Estado |
|---|---|
| Un muñeco en el mapa, en una ciudad o en medio del campo | ✅ PR 219 |
| Cartas según el lugar al que llegás, tu oficio y tu cargo | ✅ PR 219 |
| Hay que estar en el lugar para actuar ahí | ✅ PR 219 |
| Rebelde: robar armas, llevarse un blindado, sabotear y tomar ciudades | ✅ PR 219 |

## Fase 16: Árbol de tecnologías

| Ítem | Estado |
|---|---|
| 24 tecnologías en cuatro ramas, que elige el presidente | ✅ PR 219 |
| Las tecnologías abren unidades y mejoran al país | ✅ PR 219 |

## Fase 17: Congreso con vida propia

| Ítem | Estado |
|---|---|
| El presidente de la computadora manda leyes y tratados | ✅ PR 219 |
| Como diputado o senador votás cada ley, y se ve la votación | ✅ PR 219 |
| Bloques y legisladores que deciden por su cuenta | ✅ PR 219 |

## Fase 18: Todos los países

| Ítem | Estado |
|---|---|
| Relación y tensión con cada país del mundo, con un mapa mundial | ✅ PR 219 |
| Países que proponen, piden, sancionan, amenazan y negocian | ✅ PR 219 |
| Guerra solo después de escalar, con invasión, buques y bombardeos | ✅ PR 219 |
| Paz, tratados, préstamos y visitas | ✅ PR 219 |

## Fase 19: Religión

| Ítem | Estado |
|---|---|
| Comunidades por provincia que crecen y piden cosas | ✅ PR 219 |
| Religión oficial o Estado laico, con consecuencias | ✅ PR 219 |

## Fase 20: Atentados y órdenes de último momento

| Ítem | Estado |
|---|---|
| Bombas, rehenes, sabotajes y sitios que se ven en la ciudad | ✅ PR 219 |
| El presidente decide qué manda | ✅ PR 219 |
| Fronteras, espacio aéreo, movilización, toque de queda y cadena nacional | ✅ PR 219 |

## Fase 21: Que se vea y se sienta bien

| Ítem | Estado |
|---|---|
| Modelos nuevos en Blender para cada unidad y el personaje | ✅ PR 219 |
| Paneles de tecnologías, mundo y Congreso, en compu y celular | ✅ PR 219 |
| Equilibrio medido con partidas simuladas | ✅ PR 219 |

## Fase 22: Cartas con memoria

| Ítem | Estado |
|---|---|
| Historias que vuelven turnos después, con su lista y su marca en el mapa | ✅ PR 220 |
| Cartas por cargo, oficio, guerra, decretos, inventos, columnas y clandestinidad (72 nuevas) | ✅ PR 220 |
| Cada respuesta avisa qué trae: relación, tensión, ciencia, unidades y probabilidad | ✅ PR 220 |
| Ilustraciones propias: 41 escenas nuevas hechas en Blender | ✅ PR 221 |

## Fase 23: Un solo juego, sin límite de turnos

| Ítem | Estado |
|---|---|
| Elegir personaje: presidente, alguien importante o un civil (28 de hoy y 14 de otras épocas) | ✅ PR 222 |
| Partida sin último turno: termina si te matan, te echan o te retirás | ✅ PR 222 |
| Inseguridad por provincia, a la vista arriba del mapa, en cada provincia y en tu ficha | ✅ PR 222 |
| Asaltos que te pueden matar, y cartas del barrio y del gobierno sobre la inseguridad | ✅ PR 222 |
| Las 41 ilustraciones del mundo vivo rehechas con gente con cara, 3 nuevas y 14 retratos | ✅ PR 222 |
| Ranking: tres tablas (civil, alguien importante, presidente), con el puntaje que calcula el servidor | ✅ PR 223 |
| Ranking para quien solo trabaja y vota: es la "Familia que vota" y entra en la tabla de civiles | ✅ PR 223 |

## Fase 24: Era nuclear

| Ítem | Estado |
|---|---|
| Programa nuclear argentino: tecnologías, plata, reservas, sospecha, sanciones, prueba y ojivas | ✅ PR 225 |
| Nueve países ya la tienen y otros pueden conseguirla | ✅ PR 225 |
| Crisis entre potencias que solo terminan en bombas si se juntan muchas condiciones | ✅ PR 225 |
| Ciudades que dejan de existir, ruinas, ceniza, dosis y muerte del personaje | ✅ PR 225 |
| Invierno nuclear en tres etapas, con hambre y muertos en el mundo | ✅ PR 225 |
| 8 tecnologías, 28 cartas ilustradas en Blender y 4 acciones del personaje | ✅ PR 225 |
| Hongo, cráter, blanco del misil, luz y nieve gris en el mapa 3D, y su versión en 2D | ✅ PR 225 |

## Fase 25: Organizaciones armadas, ejércitos reales y diario

| Ítem | Estado |
|---|---|
| Fundar un cartel o una guerrilla inventados y tomar ciudades, puertos, pasos y pozos | ✅ PR 227 |
| Un Estado que reacciona y otra organización que compite por las mismas zonas | ✅ PR 227 |
| Unidades argentinas con nombres y armas reales, y armas reales para los otros 193 países | ✅ PR 227 |
| Guerras, epidemias, crisis y bloqueos entre países, con cartas y un diario por turno | ✅ PR 227 |

## Fase 26: Gráficos realistas del mapa 3D

El detalle, técnica por técnica, está en [graficos.md](graficos.md).

| Ítem | Estado |
|---|---|
| Montañas con roca y nieve, costas, ríos que corren y agua con olas | ✅ PR 227 |
| Árboles con hojas y viento, sombras, niebla y luz de sol | ✅ PR 227 |
| Dos calidades: alta en la compu y liviana en el celular | ✅ PR 227 |

## Fase 27: Revisión completa

| Ítem | Estado |
|---|---|
| Errores de reglas, sincronización y online encontrados jugando | ✅ PR 226 |
| Portada que pregunta quién querés ser, sin menú de modos | ✅ PR 227 |
| Decisiones sin una respuesta que gane en todo, y personajes que recuerdan lo que les contestaste | ✅ PR 227 |

## Fase 28: Noticias reales

| Ítem | Estado |
|---|---|
| Una tarea diaria lee de qué hablan los medios del mundo (GDELT, gratis) y saca los temas y países | ✅ PR 228 |
| La partida empieza con esos temas; el diario los marca, con fecha y fuente | ✅ PR 228 |
| El ranking juzga cada partida con las noticias con las que empezó | ✅ PR 228 |
| Se eligen al empezar, como una variante más junto al mundo inventado y las épocas | ✅ PR 230 |

## Fase 29: Más puntos de partida

| Ítem | Estado |
|---|---|
| Seis épocas nuevas: 1930, 1946, 1958, 1973, 2002 y 2015, con presidente, partidos, economía y cartas propias | ✅ PR 231 |
| Ocho maneras de empezar hoy: default, cartel, país partido, Malvinas, borde nuclear, epidemia, guerra comercial y viento de cola | ✅ PR 231 |
| Cada época arranca con lo que pasaba en el mundo (el petróleo de 1973, Malvinas, la crisis del 30) | ✅ PR 231 |
| 36 cartas de época, por año: una partida larga las va cruzando | ✅ PR 231 |
| Nada del futuro en una época vieja: países, tecnologías, bombas, drones, influencers y partidos | ✅ PR 231 |
| Los asaltos recién empiezan en el turno 5 | ✅ PR 231 |

## Fase 30: Campañas

| Ítem | Estado |
|---|---|
| Siete campañas según quién seas: 4 o 5 capítulos, cada uno con metas que se ven con su avance | ✅ PR de campañas |
| Premio al cerrar un capítulo (plata, renombre y puntos), con festejo y sonido, y medalla al terminar | ✅ PR de campañas |
| La historia sigue después del último capítulo: no hay último turno | ✅ PR de campañas |
| Pantalla de juego que se explica sola: cada número, paso y botón | ✅ PR 236 |
| Cerrar sesión corta la sala online en segundos | ✅ PR de campañas |
| Un reembolso de Stripe anterior a la compra terminada ya no entrega el contenido | ✅ PR de campañas |

## Límites conocidos

- **Épocas viejas:** los nombres de las unidades, las armas y las fronteras del mapa son los de hoy.
- **Noticias:** el tema y los países son reales; los titulares y lo que sigue son ficción. Los golpes de Estado son siempre
  inventados, porque un título no alcanza para saber si es de hoy. Las épocas históricas no usan noticias.
- **Armas de cada país:** una parte se cotejó con Wikipedia y otra no. Lo menos seguro son fusiles, drones y buques de países chicos.
- **Pagos:** falta la primera venta real.

## Ideas por ubicar

No queda ninguna.

Las ilustraciones de las cartas clásicas no se rehacen: se compararon con las escenas de Blender y las que están quedan mejor.

## Lo que depende de vos

| Qué | Para qué |
|---|---|
| Probarlo en tu celular y jugar una partida online con gente | Es lo principal que falta probar: se miró con un Android emulado y con jugadores de prueba |
| Un dominio propio | Recuperar la contraseña por mail |
| Cuentas de desarrollador de Google y Apple (son pagas) | Publicar la app en las tiendas |
| Que alguien de derecho lea los términos | Hoy están escritos, sin revisión legal |
