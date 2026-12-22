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

## Fase 0: Arreglos detectados en la revisión del código

Salen de [funcionalidad-actual.md](funcionalidad-actual.md), sección 9.

| Ítem | Estado |
|---|---|
| Recuperar contraseña con código de recuperación (sin mail, no hay dominio) | ✅ PR #177 |
| Selector de idioma (faltan traducir biografías, modo clásico, historial y privacidad) | ✅ PR #184 |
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
| Elegir al empezar: presidente histórico o civil desde abajo | ✅ (existe; falta pulir el nombre "modo historia / leyenda") |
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

## Ideas por ubicar

- Mapa del mundo: a decidir si vale el costo frente a Sudamérica completa.
- Modo "simple votante": jugar solo como ciudadano que vota y vive las consecuencias.

## Cómo seguimos

1. Cerrar los PRs abiertos: #174 (oficios) y #175 (edificios).
2. Arreglos de la Fase 0 que más se notan: recuperar contraseña, selector de idioma, Turno X/50.
3. Que el mapa muestre el efecto de las cartas.
4. Tipos de fuerza y selección de tropas en el mapa.
5. Votar en elecciones y candidatos de la IA.
6. Economía visible y medidas económicas.
