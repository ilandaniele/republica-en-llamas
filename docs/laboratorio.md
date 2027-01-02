# Laboratorio

Prueba el juego de verdad, sin copias: los escenarios llaman al mismo motor y montan el mismo mapa que se publica. Vive en `packages/game-engine/lab/` y `apps/web/lab/`, no entra en la versión de producción y ESLint impide que el juego importe algo de ahí.

## Cómo se usa

```bash
npm run lab -- all                          # los cinco escenarios del motor, unos 45 s
npm run lab -- crowd --set turns=20         # uno solo, con una opción cambiada
npm run lab:map                             # el mapa 3D en la placa integrada, unos 70 s
npm run lab:map -- --strong                 # el mapa en la placa dedicada
```

Cada escenario imprime una tabla y sus controles. Si uno falla, el comando termina con error. El del mapa se corre solo, sin nada más abierto, porque mide la placa de video.

## Qué controla cada escenario

| Escenario | Pregunta | Controles |
|---|---|---|
| `lives` | ¿Algún personaje se traba, rompe el guardado o se repite distinto? | Los 28 personajes, dos semillas y hasta 100 turnos: nunca se traban, siempre se pueden guardar y la repetición termina igual |
| `orders` | ¿Una orden fuera de lugar rompe el juego o sale gratis? | 24.000 órdenes al azar: ninguna lo cuelga, todas dejan una partida que se puede guardar y ninguna devuelve acciones |
| `crowd` | ¿Cuántos ejércitos entran en un turno? | Con 64 (el tope de las reglas) menos de 25 ms; con cuatro veces más, menos de 50 ms |
| `battle` | ¿Las peleas terminan y la pantalla dice la verdad? | Terminan en 40 golpes como mucho; el daño anunciado está a 1,2 del real |
| `abroad` | ¿Se puede hacer carrera en un país vecino? | Con cuidado se llega a la banca en los cinco países; gritando, tarde o temprano te expulsan |
| mapa | ¿El mapa aguanta una multitud? | 64 ejércitos en marcha entran en 16,7 ms de placa; ningún cuadro repetido; entrar y salir no acumula memoria |

Cada control se vio fallar al menos una vez, rompiendo algo a propósito o con una exigencia imposible. Un control que nunca falló no prueba nada.

## Medidas del 2027-01-01

Equipo: Intel Core Ultra 9 275HX, Windows 11. El mapa corre en la placa integrada (Intel Graphics), que es la más parecida a la de la mayoría de los jugadores, a 1440×900 con densidad 1,25.

**Turno según los ejércitos**

| Ejércitos al empezar | Turno, mediana (ms) | Turno, el peor (ms) |
|---|---|---|
| 16 | 1,9 | 5,1 |
| 32 | 1,8 | 6,6 |
| 64 | 3,9 | 10 |
| 128 | 3,9 | 6,9 |
| 256 | 9,3 | 19 |

**Mapa con ejércitos en marcha**

| Ejércitos | Placa, mediana (ms) | Placa, p95 (ms) | Procesador, mediana (ms) | Dibujos por cuadro | Miles de triángulos |
|---|---|---|---|---|---|
| 16 | 13,3 | 15,4 | 2,8 | 364 | 1833 |
| 64 | 14,2 | 15,9 | 5,0 | 619 | 1927 |
| 128 | 15,0 | 16,9 | 7,4 | 961 | 2056 |

Lo primero que se agota es la placa de video: con 128 ejércitos, el doble del tope, los cuadros más caros ya pasan de 16,7 ms. El suelo y el aire pesan mucho más que las piezas, porque pasar de 16 a 128 ejércitos suma menos de 2 ms.

**Batallas**: victorias del que ataca, en porcentaje. Blindados 100, artillería 83, infantería 68, gendarmería 46, rebeldes 37, policía 9. Terminan en 2 o 3 golpes.

## Agregar algo nuevo

- Un escenario del motor es un archivo en `packages/game-engine/lab/scenarios/` con su pregunta, sus opciones, sus filas y sus controles. Se suma a `SCENARIOS` en `run.ts`.
- Una mecánica nueva o rehecha se prueba primero en `lab/proposals/`. Entra al juego recién cuando pasa los controles y la persona dueña del juego la aprueba.
