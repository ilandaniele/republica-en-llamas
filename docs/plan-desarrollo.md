# Plan de desarrollo: República en Llamas

Documento vivo. Junta todo lo que pediste para el juego, ordenado en fases. Cada ítem tiene un estado:

- ✅ hecho y en producción
- 🔄 en curso (PR abierto o en desarrollo)
- ⏳ pendiente

Las ideas nuevas van al final, en "Ideas por ubicar", y después las movemos a su fase.

La descripción de lo que el juego hace hoy está en [funcionalidad-actual.md](funcionalidad-actual.md).

## Visión

Un juego de rol de estrategia sobre la vida política argentina, como un rol de mundo abierto pero por turnos y en un mapa.

Podés empezar de dos formas:

- **Presidente:** tomás un presidente de una época histórica.
- **Modo historia / modo leyenda:** arrancás como un civil cualquiera y armás tu vida según lo que hacés.

Cada turno te toca una carta, que puede ser una desgracia o una oportunidad. Lo que decidís cambia tu popularidad, tu plata, el país y el mapa. Si el país se desmadra hay protestas, represión, golpes y hasta guerra civil. Si el país aguanta, la partida sigue tranquila.

## Fase 1: Mapa realista (Rome Total War / TEG, pero moderno)

| Ítem | Estado |
|---|---|
| Mapa 3D con relieve, Andes nevados, mar, ríos y rutas | ✅ |
| Modelos hechos en Blender (`art/blender/map_models.py`): casas, rascacielos, edificios de gobierno, árboles, buques, soldados, tanques, molinos, aerogeneradores, silos, petróleo y grúas | ✅ |
| Época moderna: sin castillos ni veleros; casas con terraza, torres vidriadas, portacontenedores y tanques | ✅ |
| Casa Rosada, Congreso y Obelisco en la Capital | ✅ |
| Animaciones: molinos, aerogeneradores y barcos que se mecen | ✅ |
| Ciudades más chicas y densas, que cambian de tamaño con el zoom: compactas y con detalle de cerca, legibles de lejos | 🔄 PR #170 |
| Zoom mucho más amplio, tanto para acercar como para alejar | 🔄 PR #170 |
| Nombre en todas las ciudades: 23 capitales, 24 ciudades argentinas grandes y 24 de países vecinos | 🔄 PR #170 |
| Países vecinos con sus ciudades: Chile, Uruguay, Paraguay, Bolivia y Brasil | 🔄 PR #170 |
| Tropas que marchan en columna por rutas curvas, con un tanque o una tanqueta adelante, en lugar de una flecha recta | 🔄 PR #172 |
| Patrulleros en provincias con malestar | 🔄 PR #172 |
| Terreno más realista con Blender: textura satelital horneada con luz, sombras y biomas | ⏳ |
| Modelos aún más detallados, con más variedad de casas y edificios por región | ⏳ |
| El mapa muestra el efecto de cada carta: resalta la provincia afectada y el malestar se ve en escalones | ⏳ |
| Mapa más grande: Sudamérica completa y, más adelante, el mundo | ⏳ (a decidir) |

## Fase 2: Partida tranquila, la guerra solo si se desmadra

| Ítem | Estado |
|---|---|
| La partida arranca en paz salvo que marques "Empezar en guerra" | 🔄 PR #171 |
| La guerra estalla sola en caso de crisis: 5 provincias al borde de la rebelión o la Capital al borde del golpe | 🔄 PR #171 |
| Lo mismo para partidas online, que hoy fijan la guerra al crear la sala | ⏳ |
| Niveles intermedios antes de la guerra: protesta, represión policial y estado de sitio | ⏳ |
| La crisis económica también empuja a la guerra (inflación y estabilidad de la presidencia) | ⏳ |

## Fase 3: Modo historia / leyenda, la vida de un civil

| Ítem | Estado |
|---|---|
| Elegir al empezar: presidente histórico o civil desde abajo | ✅ (existe; falta pulir el nombre "modo historia / leyenda") |
| Elegir oficio: trabajador, empresario, militar, policía, espía (curso en la SIDE) o delincuente | 🔄 en desarrollo |
| Rango dentro de cada oficio y fama en lo que hagas | 🔄 en desarrollo |
| Delincuente: robos que dan plata y fama entre ladrones, y "calor" policial que termina en arresto | 🔄 en desarrollo |
| Empresario: invertir capital que baja el malestar y mueve la economía | 🔄 en desarrollo |
| Espía: el curso en la SIDE y después espiar o hundir a rivales | 🔄 en desarrollo |
| Cartas según tu oficio: ascensos, grandes negocios y arrestos | 🔄 en desarrollo |
| Más oficios y rubros (médico, docente, sindicalista, periodista, deportista, influencer…) | ⏳ |
| Cambiar de oficio a lo largo de la vida, con historial | ⏳ |

## Fase 4: Tropas según quién sos

| Ítem | Estado |
|---|---|
| Presidente y gobernador: entrenan y mueven el ejército | ✅ |
| Militar con rango: comanda tropas de su provincia aunque sea civil, y puede sacar tanques a la calle | 🔄 en desarrollo |
| Policía con rango: mueve a la policía | 🔄 (primera versión: comanda tropas de su provincia) |
| Civil con mucho poder (renombre y partido): entrena rebeldes | 🔄 en desarrollo |
| Tipos de fuerza separados (ejército, policía, gendarmería, rebeldes), cada uno con su modelo: tanque, tanqueta o patrullero | ⏳ |
| Seleccionar tropas en el mapa y darles órdenes desde ahí | ⏳ |
| Usar la policía o el ejército contra una protesta, con costo de popularidad | ⏳ |

## Fase 5: Partido propio

| Ítem | Estado |
|---|---|
| Fundar partido con nombre y color | ✅ |
| Foto o logo propio del partido | ⏳ (requiere subir imagen y guardarla) |
| Manejar el partido: línea ideológica, alianzas, internas y candidatos | ⏳ |

## Fase 6: Economía para todos

| Ítem | Estado |
|---|---|
| Como presidente: inflación, déficit, reservas, mercados (mediante las cartas del modo clásico) | ✅ |
| Medidas económicas directas como presidente: tasas, emisión, cepo, subsidios y obra pública | ⏳ |
| Economía nacional visible fuera de la presidencia: inflación, dólar y desempleo que afectan a todos | ⏳ |
| Un empresario grande puede inyectar o sacar capital y mover la economía | 🔄 (primer paso: invertir) |

## Fase 7: Elecciones donde votás

| Ítem | Estado |
|---|---|
| Elecciones periódicas donde competís por cargos | ✅ |
| Votar como civil y como presidente | ⏳ |
| Candidatos de la IA a presidente: si no competís, alguien gana igual | ⏳ |
| Campaña, debates y encuestas | ⏳ |

## Fase 8: Conflictos a gran escala

| Ítem | Estado |
|---|---|
| Rebeliones, incursiones extranjeras, golpes, resistencia y guerra civil | ✅ (con guerra activa) |
| Protestas con gente en la calle, piquetes y represión | ⏳ |
| Guerra civil: dividir el país o pasar de un partido a otro | ✅ (solo y online) |
| Países vecinos que reaccionan: refugiados, apoyo o invasión | ⏳ |

## Fase 9: Balance

| Ítem | Estado |
|---|---|
| Simulaciones de bots por escenario (`simulation.ts`) | ✅ |
| Simulaciones por oficio: que cada camino pueda llegar lejos sin ser trivial | ⏳ |
| Ajuste de cartas buenas y malas por oficio y por época | ⏳ |

## Ideas por ubicar

- Mapa del mundo: a decidir si vale el costo frente a Sudamérica completa.
- Modo "simple votante": jugar solo como ciudadano que vota y vive las consecuencias.

## Cómo seguimos

1. Cerrar los PRs abiertos: #170, #171, #172 y el de oficios.
2. Terreno horneado en Blender y modelos más detallados.
3. Que el mapa muestre el efecto de las cartas.
4. Tipos de fuerza y selección de tropas en el mapa.
5. Votar en elecciones y candidatos de la IA.
6. Economía visible y medidas económicas.
