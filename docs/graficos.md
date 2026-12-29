# Gráficos del mapa 3D

Qué técnica se usa, dónde está y qué ve cada equipo. Todo corre en el navegador con Three.js; no se agregó
ninguna dependencia. El código nuevo está en `apps/web/src/components/country-map/map3d/graphics/`.

## Dos calidades

| | Alta (computadora) | Liviana (celular) |
|---|---|---|
| Montañas, nieve, roca, musgo, playas | sí | sí |
| Árboles con hojas recortadas, viento, luz a través | sí | sí |
| Agua con olas, espuma, cáusticas y Fresnel; ríos que corren | sí | sí |
| Tono de película (ACES) | sí | sí |
| Sombras suaves del sol | sí | sombra pintada en el suelo |
| Reflejo del paisaje en el agua y corriente junto a la costa | sí | cielo reflejado |
| Oclusión ambiental, niebla y rayos de sol, brillo del fuego | sí | no |
| Pasto, relieve fino del suelo, cielo reflejado en vidrios | sí | no |

`quality.ts` elige al abrir: liviana en pantallas táctiles, con menos de cuatro núcleos o sin placa de video. Si al mover el mapa los cuadros tardan más de 45 ms durante 40 seguidos,
`QualityGuard` pasa a la liviana y lo recuerda hasta cerrar el navegador. Con movimiento reducido el reloj
(`SkyClock`) no corre: agua, nubes, hojas y humo quedan quietos.

## Rendimiento

El mapa sólo dibuja cuando algo se mueve. Lo que más costaba, y qué se hizo (diciembre de 2026):

| Costo | Arreglo | Archivo |
|---|---|---|
| El mar se calculaba también debajo de la tierra | Se dibuja después de la tierra, que tapa casi todo | `Sea.tsx` |
| Ruido calculado con cuentas en cada píxel de mar, cielo y niebla | Se lee de una textura de 256×256 hecha una sola vez | `noise.ts`, `seaShader.ts` |
| Ciudades, árboles y casas fuera de la pantalla | No se dibujan ni se mandan a la placa; sólo se sube lo que cambió | `crowdPlan.ts` |
| Cada provincia dibujaba sus casas por separado | Un solo lote para todo lo construido: un modelo se dibuja una vez, esté donde esté | `Buildings.tsx`, `Crowd.tsx` |
| Lugares apenas fuera de la pantalla | El recorte por cámara usa el tamaño real de cada lugar, no un radio fijo | `crowdPlan.ts` |
| Ciudades y bosques detrás de una montaña | No se dibujan si el terreno los tapa enteros | `occlusion.ts`, `heightGrid.ts` |
| Tirón al empezar a mover el mapa | El modelo de la placa se pregunta una vez y no con cada material; la peor pausa baja de unos 80 a 50 ms | `quality.ts` |
| Ciudades y árboles reescritos en cada cuadro al girar | Se dibuja también un margen de 5 % alrededor de la pantalla y se reescribe sólo cuando falta algo; la mitad de datos por cuadro | `crowdPlan.ts` |
| Dos imágenes intermedias con suavizado ×4 y profundidad | Sólo la que recibe la escena; la otra lleva efectos planos | `ScreenEffects.tsx` |
| Reflejo del agua rehecho en cada cuadro | Diez veces por segundo mientras se mueve la cámara | `mirror.ts` |
| Demasiados píxeles para la placa | Si baja de 45 cuadros, dibuja más grueso mientras se mueve y vuelve a nítido al parar | `useSharpness.ts` |
| Bruma que tapaba el mapa desde arriba | Sólo aparece con la cámara cerca del suelo | `AtmospherePass.ts` |

Arrastrando el mapa, en cuadros por segundo, antes y después (Core Ultra 9 275HX, Chromium, compilación final):

| Equipo | Vista inicial | De cerca | De lejos |
|---|---|---|---|
| Placa integrada Intel, 1707×960 a 1,5 | 29 → 55 a 68 | 34 → 91 a 98 | 35 → 93 a 101 |
| La misma placa, tamaño y calidad de celular | 99 → 158 | 44 → 203 | 75 → 202 |
| NVIDIA RTX 5070 Ti Laptop | 137 → 133 | 126 → 139 | 170 → 157 |

Lotes, recorte por cámara y oclusión (28 de diciembre de 2026), alternando las dos compilaciones, mediana de tres corridas:

| Placa integrada Intel | Vista inicial | De cerca | De lejos |
|---|---|---|---|
| Llamadas de dibujo por cuadro | 316 → 212 | 195 → 140 | 189 → 130 |
| Cuadros por segundo, 1707×960 a 1,5 | 82 → 80 | 107 → 125 | 118 → 134 |
| Cuadros por segundo, tamaño de celular | 274 → 294 | 329 → 362 | 377 → 395 |

La vista inicial no mejora porque ahí el límite son los píxeles y no las llamadas. En la RTX 5070 Ti las corridas varían
demasiado entre sí para dar un número. Con la pantalla a 60 Hz, la Intel se mantiene en 60 en todas las vistas.

Margen y una sola imagen con suavizado (28 de diciembre de 2026), misma placa Intel, mediana de tres corridas:

| Medida | Vista inicial | De cerca | De lejos |
|---|---|---|---|
| Cuadros por segundo, sin tope | 82 → 104 | 128 → 158 | 135 → 177 |

A 60 Hz, girando 5 segundos desde la vista inicial, los cuadros de más de 25 ms pasan de 11 a 15 a ninguno (cinco
corridas). Ya no hace falta bajar la nitidez a mitad del giro, que era la pausa de 50 ms: cambiar de resolución recrea
las imágenes intermedias. En tamaño de celular la diferencia queda dentro del ruido.

Probado y descartado: una versión de los edificios sólo con sus caras grandes para la vista media. Un 12 % menos de
triángulos y los mismos cuadros por segundo.

La oclusión compara la línea de la cámara al lugar con una grilla de alturas que se calcula una vez. Calcular la altura en
cada paso costaba hasta 12 ms por cuadro; con la grilla, 0,6 ms. Con la cámara alta casi no tapa nada: rinde al mirar los
Andes de costado.

No se midió en un celular real. En una notebook con dos placas, Windows puede darle al navegador la integrada:
Configuración, Pantalla, Gráficos, elegir el navegador y "Alto rendimiento".

## Cielo, nubes y color (2026-12-29)

- `graphics/skyShaders.ts` y `Heavens.tsx`: cielo de fondo y nubes con volumen iluminadas por el sol. Nunca tapan el país: se abren sobre una elipse alrededor de él y cerca de la cámara.
- Neblina del color del cielo a lo lejos, praderas más ricas de cerca, banda partidaria más fina y línea de marcha más lisa.
- Costo medido: ninguno por encima de la variación entre corridas. RTX en calidad alta, 163 y 162 fps antes, 153 y 159 después. Intel a 1707×960, 63 a 92 antes y 70 a 95 después.

## Pedido por pedido

| Pedido | Cómo quedó | Archivo |
|---|---|---|
| Displacement mapping | Crestas y quebradas sumadas a la altura real, con malla más densa en la montaña | `crags.ts`, `terrainMesh.ts` |
| Costas | La playa baja hasta quedar bajo el agua; al lado de una ciudad hay un muelle | `terrainMesh.ts`, `townGround.ts` |
| Ruido procedural: piedra, nieve, musgo | Estratos de roca, línea de nieve según latitud, musgo en laderas húmedas | `groundDetail.ts` |
| Normal, textura y rugosidad | Grano proyectado desde tres lados, relieve por derivadas y rugosidad por material | `relief.ts`, `surface.ts` |
| Árboles fractales | Cada rama se divide en tres, hechos en Blender | `art/blender/mapkit/foliage.py` |
| Alpha cut: hojas, helechos, enredaderas | Una lámina de ocho recortes pintada por código | `art/blender/foliage_atlas.py`, `foliage.ts` |
| Instancing de pasto | Hasta 46.000 matas alrededor de donde se mira, con el color del suelo | `grassField.ts`, `Grass.tsx` |
| Sombras suaves y direccionales | Mapa de sombras del sol con borde ancho, más sombra de nubes | `Sun.tsx`, `sky.ts` |
| Oclusión ambiental | Pase de media resolución sobre la profundidad | `atmosphereShaders.ts` |
| Subsurface scattering | Aproximación: las hojas brillan a contraluz | `foliage.ts` |
| Luz y niebla volumétricas | El mismo pase recorre el aire y mira la sombra del sol en cada paso | `atmosphereShaders.ts` |
| Reflejo plano, Fresnel, cáusticas, flow map | Espejo a 768 px sólo con la cámara baja; corriente a lo largo de la costa y del río | `mirror.ts`, `seaShader.ts`, `riverMaterial.ts` |
| Partículas: bruma y rocío | Cataratas del Iguazú, Yacyretá y El Chocón | `Rivers.tsx`, `fireMaterial.ts` |
| Brillo emisivo | Fuego, explosiones y hongo nuclear más claros que el sol, con halo | `ablaze.ts`, `ScreenEffects.tsx` |
| ACES | En la salida del compositor, o en cada material sin él | `ScreenEffects.tsx` |

La dispersión bajo la superficie es una aproximación barata, no una simulación.

## Arranque del mapa 3D

### El mapa en un solo archivo (2026-12-29)

Medido con Chrome sin ventana, teléfono simulado de 390 px (procesador cuatro veces más lento), 4G de 9 Mbps y 80 ms, gráficos Intel, partida guardada. Dos corridas de cada uno,
alternadas; entre corridas hay hasta un segundo de diferencia.

| | Antes | Después |
|---|---|---|
| Desde abrir `/jugar` hasta ver el mapa | 12,9 y 13,9 s | 7,4 y 7,9 s |
| Botón de `/jugar` a la vista, 4 Mbps | 3,8 a 4,1 s | 3,6 s |
| Título de la portada, 4 Mbps | 3,1 s | 2,2 s |
| Congelamiento más largo mientras se arma | 1,6 y 1,7 s | 1,2 y 1,3 s |
| Descarga de la portada | 732 KB | 429 KB |

- `bundling/mapPack.ts` junta al compilar los 56 modelos y el terreno ya triangulado en `assets/map-<hash>.pack` (1,9 MB). Los `.glb` sueltos pesaban 3,3 MB y Cloudflare no comprime ese tipo de archivo.
- El teléfono ya no triangula provincias y vecinos. `pack/surface.ts` guarda cada pieza en pasos de menos de una milésima de unidad de la escena.
- El navegador lo abre con `DecompressionStream`. Si no existe o la descarga falla, vuelve a los `.glb` y arma el terreno como antes. En desarrollo siempre usa ese camino.
- Mientras baja el paquete se pintan el relieve y las fronteras (`prepare.ts`).
- Los textos vienen en dos partes: `i18n/front.ts` tiene los de la portada y las cuentas; el resto lo pide cada pantalla del juego (`withGameTexts`). Una pantalla sin `withGameTexts`
  solo puede usar textos de `front.ts`; `frontTexts.test.tsx` lo revisa.

### Congelamientos (2026-12-27)

Medido con Chrome sin ventana, gráficos Intel integrados y servidor local. El teléfono es simulado, con el procesador cuatro veces más lento.

| | Antes | Después |
|---|---|---|
| Congelamiento más largo, computadora | 1,3 s | 0,5 s |
| Congelamiento más largo, teléfono simulado | 6,9 a 7,9 s | 1,8 a 2,0 s |

- `prepare.ts` arma terreno, ciudades y texturas de relieve en porciones de 12 ms (`steps.ts`), mientras bajan los modelos.
- La pantalla de elegir personaje ya lo empieza cuando la página está libre (`loadMap3D.ts`).
- Cada ciudad y cada campo se planean una sola vez.
- `FirstFrame.tsx` no dibuja hasta que la placa compiló los shaders de la escena; `compile.ts` adelanta los de los efectos.
- Las fotos del suelo se decodifican fuera del hilo principal (`relief.ts`).

Lo que queda: montar la escena entera de una vez y los shaders de sombras, que recién se compilan al primer dibujo.

## Repositorios sugeridos

Ninguno se incorporó. La mayoría no corre en un navegador y lo que aportan ya está resuelto acá.

| Repositorio | Por qué no |
|---|---|
| Terrain3D, Voxel Tools | Son extensiones de Godot |
| The-Forge | Motor nativo en C++: habría que rehacer el juego |
| FastNoise2, Ozz-animation | C++ nativo. El ruido que hace falta son 30 líneas; las figuras no tienen esqueleto |
| Material Maker | Programa de escritorio. Las texturas se pintan por código, sin archivos pesados |
| JoltPhysics | Tiene versión web, pero nada choca en el mapa: las reglas deciden, no la física |
| Recast Navigation | Ídem: el camino por casilleros lo decide el motor del juego y debe dar siempre igual |
| Effekseer | Tiene versión web; suma peso para efectos que ya hace un shader propio |
| meshoptimizer | El único con posible uso futuro: hoy los modelos ya van en 16 a 20 bytes por vértice y dos niveles de detalle |

## Rehacer los modelos

```bash
python art/blender/foliage_atlas.py apps/web/public/textures/foliage.webp
blender -b --factory-startup --python art/blender/foliage_models.py -- apps/web/public/models
```
