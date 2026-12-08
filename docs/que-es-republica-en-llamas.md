# República en Llamas: qué es, cómo funciona y a quién se puede vender

Documento de producto, actualizado al 8 de diciembre de 2026. Describe la app tal como está en `main`.

- Versión en vivo: https://republica-en-llamas.ilandaniele.workers.dev
- Datos técnicos de detalle: `README.md` y `docs/CLAUDE-HANDOFF.md`

---

## 1. Qué es, en una frase

**República en Llamas es un juego de cartas de supervivencia política y económica.** El jugador es presidente de la Argentina y tiene que llegar vivo al final del mandato. En cada turno aparece una crisis y hay que tomar una decisión.

Combina tres cosas:

- **Juego de decisiones por cartas.** En cada turno elegís una de las 2 a 4 opciones de una carta.
- **Simulador económico y político.** Inflación, déficit, reservas, Congreso, medios, provincias y contexto mundial.
- **Sátira argentina.** Los personajes son presidentes y figuras reales. Las cartas usan humor local: el dólar, el corralito, la hiperinflación, los piquetes, el FMI.

La estética es pixel-art retro (fuente Pixelify Sans), con sonido, vibración en el celular, ilustraciones por carta y un diario de cierre, "La Gaceta", que resume tu gobierno.

---

## 2. Qué hace: modos de juego

| Modo | Qué es | Acceso |
|---|---|---|
| **Mandato clásico** | 50 turnos como presidente. Sobrevivir y terminar con buen puntaje. | Gratis |
| **Dificultades** | Fácil, Normal y Difícil son gratis. "Crisis" es el modo más duro. | Fácil, Normal y Difícil gratis |
| **Crisis Express** | Partida corta que termina en el turno 15. Pensada para jugar en el colectivo. | Pago (USD 1,99) |
| **Escenarios históricos** | 10 escenarios: Rodrigazo 1975, Malvinas 1982, Primavera 1983, Hiperinflación 1989, Convertibilidad, Corralito 2001, Boom kirchnerista, Guerra de Ucrania 2022, La Libertad Avanza 2023 y Conflicto con Irán 2024. | Pago (USD 1,99) |
| **Desafío diario** | Todos los jugadores juegan la misma partida del día, con la misma semilla, y compiten en ranking. | Gratis |
| **Carrera política** | Empezás como intendente, gobernador o ministro y tenés que subir hasta presidente. | Gratis. Se guarda en el dispositivo y no entra al ranking. |
| **Debate y elecciones** | Entre los turnos 36 y 40 hay campaña, debate presidencial contra 3 rivales y una noche electoral con mapa. | Incluido en el mandato |

### Personajes (presidentes jugables)

Hay 12 presidentes, cada uno con unas 100 cartas de historia propias en español y en inglés.

- **Gratis:** 3 perfiles (el "ingeniero", el "populista" y Kicillof).
- **Pack Presidentes:** desbloquea los otros 9.
- **Pack Oposición:** suma figuras de la oposición.

Cada presidente arranca con indicadores distintos y tiene eventos exclusivos.

---

## 3. Cómo funciona en detalle

### 3.1 El turno

1. Aparece una **carta de evento**: título, ilustración, texto y entre 2 y 4 opciones. Las opciones se eligen con el mouse, tocando la pantalla o con las teclas A, B, C y D.
2. Cada opción cambia los indicadores. Algunos efectos son inmediatos y otros quedan diferidos para turnos futuros.
3. El **gabinete aconseja**: los ministros recomiendan una opción y no siempre tienen razón.
4. Después corren las simulaciones de fondo: inflación, medios, crisis, Congreso, provincias y el resto del mundo.
5. Si un indicador cruza un límite, la partida termina. Ejemplos: inflación arriba de 150 o popularidad en el piso.

### 3.2 Indicadores

| Grupo | Indicadores |
|---|---|
| Político | Popularidad, Estabilidad social, Credibilidad mediática |
| Económico | Inflación, Déficit, Confianza de los mercados, Tipo de cambio, Reservas |

Los indicadores se afectan entre sí. Emitir para cubrir déficit sube la inflación. La inflación baja la popularidad. La baja popularidad hace más fácil un piquete o un juicio político.

### 3.3 Las 5 crisis con cuenta regresiva

Cada una de estas crisis se activa cuando sus indicadores entran en zona roja:

- Deuda
- Hiperinflación
- Estallido social
- Rebelión legislativa
- Juicio político

Una vez activa, la crisis arranca un contador. Si no la desactivás antes de que llegue a cero, perdés.

### 3.4 Congreso

Las leyes necesitan votos, y para conseguirlos tenés cuatro caminos:

| Camino | Qué hace | Costo |
|---|---|---|
| Acuerdo político | Negociás con otros bloques. | Capital político |
| Concesión presupuestaria | Comprás votos con fondos. | Déficit |
| Decreto de emergencia | Saltea al Congreso. | Resta puntaje y suma riesgo de juicio |
| Coalición | Alianza estable. | Condiciones a futuro |

Cada ley aprobada suma puntaje y cada decreto lo resta.

### 3.5 Simulación del mundo

Hay eventos y módulos que no dependen de tus decisiones:

- Pandemia
- Guerra internacional
- Crimen e inseguridad
- Diplomacia
- Provincias con demandas propias
- Malvinas
- Conspiraciones y escándalos

Además, cada escenario histórico mete sus propios "shocks", como el corralito o una corrida cambiaria.

### 3.6 Elecciones (turnos 36 a 40)

1. **Campaña.**
2. **Debate en 3 rondas:** ataques personales, economía y credibilidad. Los 3 rivales salen de la semilla de la partida. En cada ronda elegís uno de 4 tipos de respuesta.
3. **Noche electoral (turno 40):** un mapa pixel-art de los 24 distritos se va llenando de votos en tiempo real.
   - Hay 5 fuerzas políticas, cada una con su color.
   - El escrutinio se puede pausar, acelerar a 2× o exportar a CSV.
   - La geografía es real (Georef/IGN, licencia CC BY 4.0). Los votos son simulados.
4. **Resultado:** para ganar hacen falta popularidad mayor a 45 y confianza mayor a 35.

### 3.7 Carrera política

Hay tres cargos de entrada: intendente, gobernador y ministro nacional. Cada cargo tiene 4 cartas de gestión y una evaluación al final. Los recursos de este modo son:

- Gestión
- Alianzas
- Presupuesto
- Integridad
- Apoyo

Si superás los umbrales, ascendés. Si caés por corrupción o por quedarte sin presupuesto, hay finales alternativos.

### 3.8 Puntaje y ranking anti-trampa

```
puntaje = turno×100 + popularidad×2 + estabilidad×1,5 + confianza×1,5
        + leyes×50 − decretos×75 − inflación×10 − déficit×5
```

El servidor **nunca confía en el puntaje que manda el cliente**. Recibe la semilla y la lista de decisiones, vuelve a jugar la partida completa con el mismo motor y recién ahí registra el resultado. Por eso modificar el navegador no sirve para subir en el ranking.

Hay dos rankings separados: el global y el del desafío diario.

### 3.9 Al terminar

- **La Gaceta:** un diario ficticio con las portadas de tu gobierno.
- **Post-mortem:** qué te hundió.
- **Contrafactual:** qué hubiera pasado con otra decisión clave.
- **Logros desbloqueados.**
- **Historial de partidas.**

### 3.10 Cuenta y guardado

- Se puede entrar como invitado anónimo, con email y contraseña, o con Google si está configurado.
- Las compras quedan asociadas a la cuenta y las verifica el servidor.
- La carrera política se guarda en el dispositivo.

---

## 4. Contenido actual

- Unas **1.640 cartas** de evento, todas en español y en inglés.
- **355 ilustraciones** pixel-art.
- 12 presidentes, 10 escenarios históricos, 4 dificultades y desafío diario.
- Accesibilidad: movimiento reducido y control completo por teclado.

---

## 5. Modelo de negocio

El modelo es **freemium**: se puede jugar gratis y las expansiones se compran una sola vez, sin suscripción.

| Producto | Precio | Desbloquea |
|---|---|---|
| Gratis | USD 0 | 3 presidentes; modos Fácil, Normal y Difícil; límite de 3 partidas por día |
| Pack Presidentes | USD 2,99 | Los 9 presidentes restantes |
| Pack Oposición | USD 1,99 | Figuras de la oposición |
| Crisis Express | USD 1,99 | Modo rápido de 15 turnos |
| Escenarios Históricos | USD 1,99 | Los 10 escenarios |
| Sin Publicidad | USD 2,99 | Saca los anuncios |
| **Acceso Total** | **USD 5,99** | Todo lo anterior |

- **Web:** los pagos pasan por Stripe Checkout y se confirman con un webhook en el servidor.
- **Móvil:** los identificadores de RevenueCat ya están preparados para las tiendas.
- Los precios y los permisos los decide siempre el servidor, nunca el cliente.

---

## 6. Plataformas y tecnología

| Capa | Tecnología |
|---|---|
| Motor del juego | TypeScript puro y determinista: la misma semilla y las mismas decisiones dan siempre el mismo resultado. Es el mismo código en web, móvil y servidor. |
| Web | React 19 + Vite + Tailwind. Se puede instalar como app desde el navegador. |
| Móvil | Expo (iOS y Android). |
| Backend | Cloudflare Workers + base de datos D1, Better Auth para cuentas. |
| Analítica | PostHog, cargado solo cuando hace falta y con feature flags. |
| Calidad | Tests unitarios y E2E con Playwright, tests de seguridad, deploy automático desde GitHub. |

**Costo de operación:** muy bajo. Cloudflare cobra por uso y el juego corre casi todo en el dispositivo. El servidor solo valida partidas, compras y rankings.

---

## 7. A quién está dirigida

### Público principal

**Argentinos de 18 a 45 años que siguen la política y la economía**, consumen memes políticos y viven en carne propia la inflación y el dólar. El juego les permite "ser presidente" y reírse de lo que ya conocen. Son jugadores casuales a medios, que juegan en el celular en ratos cortos, y para ellos están Crisis Express y el desafío diario.

### Públicos secundarios

| Segmento | Por qué le interesa |
|---|---|
| **Estudiantes y docentes** de economía, ciencia política e historia | Los escenarios históricos y la simulación de inflación, déficit y reservas sirven como material didáctico interactivo. |
| **Streamers y creadores de contenido** | Las decisiones polémicas, la noche electoral y La Gaceta generan clips y capturas para compartir. |
| **Fans de los simuladores políticos** (el género de *Democracy*, *Suzerain* o *Reigns*) | Encuentran un simulador con un país real y un contexto muy distinto al europeo o estadounidense. |
| **Diáspora argentina** | Nostalgia, humor de casa, y suelen pagar en moneda fuerte. |
| **Periodistas y analistas** | Lo pueden usar como curiosidad o recurso en notas de coyuntura, sobre todo en épocas de elecciones. |

### A quién no apunta

- **Público infantil:** hay sátira política, corrupción y crisis sociales. La clasificación sugerida es 12+ o 16+, según la tienda.
- **Quien busca un juego de acción o de estrategia en tiempo real.**

---

## 8. En qué países se podría vender

La pregunta clave es **a quién le resulta familiar y graciosa la temática**. El juego es muy argentino, pero la inflación, el FMI, las devaluaciones, los piquetes y el populismo se entienden en casi toda la región. Además, el texto completo ya está en inglés.

### Nivel 1: mercado principal

| País | Por qué | Observaciones |
|---|---|---|
| **Argentina** | Es el público natural y el humor es 100 % local. | El poder adquisitivo en dólares es bajo, así que conviene cobrar en pesos y con precios regionales: por ejemplo, Acceso Total a un precio equivalente a USD 2-3. Stripe no opera de forma directa con cuentas argentinas, por lo que conviene evaluar Mercado Pago o las tiendas de apps, que ya cobran en moneda local. |

### Nivel 2: diáspora y vecinos con historia similar

| País | Por qué |
|---|---|
| **Uruguay** | Comparte cultura y medios y sigue la política argentina de cerca. Tiene buen poder adquisitivo. |
| **España** | Hay una gran comunidad argentina, el idioma es el mismo y el poder adquisitivo es alto. Además, la sátira política tiene su propio público. |
| **Estados Unidos** | Está la diáspora argentina y latina y es el mercado más grande para juegos pagos. Se puede entrar con la versión en inglés como "simulador de crisis latinoamericana". |
| **Chile** | Es vecino, sigue la coyuntura argentina y tiene un mercado móvil sólido. |
| **Paraguay y Bolivia** | Tienen alta exposición a la economía y la cultura argentinas. Son mercados chicos. |

### Nivel 3: Latinoamérica hispanohablante con temas en común

| País | Puntos de contacto |
|---|---|
| **Venezuela** | Hiperinflación, controles cambiarios y populismo. Cuidado: es un tema sensible y el mercado de pagos es difícil. |
| **México** | Es el mercado de habla hispana más grande, con devaluaciones históricas y un público grande de juegos móviles. |
| **Colombia, Perú y Ecuador** | Inestabilidad política, juicios políticos y crisis de deuda o dolarización. Hay mucho público móvil. |
| **Centroamérica y Caribe hispano** | Mercados más chicos, pero el idioma y los temas son comunes. |

Para estos países conviene evaluar, a futuro, un **"pack de su país"**: presidentes y crisis locales que reutilicen el mismo motor. Así el producto deja de ser "un juego argentino" y pasa a ser "la serie República en Llamas".

### Nivel 4: nicho global en inglés

| Región | Enfoque |
|---|---|
| EE. UU., Reino Unido, Canadá, Australia y Europa del norte | Venderlo como **"un simulador satírico de crisis económica"** a fans de *Reigns*, *Suzerain* y *Democracy*. La curiosidad por Argentina (Milei, la inflación, el FMI) fue noticia mundial. La mejor vía es Steam y las tiendas móviles, con precio de juego indie. |
| Brasil | Es un mercado enorme, con rivalidad y cercanía con Argentina y también con inflación histórica. **Falta la traducción al portugués**, que sería la siguiente inversión con más retorno. |

### Resumen de prioridades

1. **Argentina**, con precio local.
2. **Diáspora y alto poder adquisitivo**: España, Estados Unidos y Uruguay.
3. **México, Chile y Colombia**, idealmente con un pack local.
4. **Global en inglés**, a través de Steam y las tiendas.
5. **Brasil**, cuando exista la traducción al portugués.

---

## 9. Riesgos y temas pendientes antes de vender

1. **Uso de personas reales.** El juego usa nombres y caricaturas de políticos reales en clave satírica. En Argentina la parodia política tiene amplia protección, pero:
   - Apple y Google pueden rechazar apps que "difamen o ataquen" a personas reales. Conviene revisar sus políticas y preparar el argumento de sátira.
   - Para vender en otros países hace falta asesoramiento legal local, porque el derecho a la imagen varía mucho entre España, México y Estados Unidos.
   - Alternativa segura: versiones con nombres paródicos, como el perfil "ingeniero" o el "populista".
2. **Cobros en Argentina.** Stripe sirve para la web internacional. Para Argentina hace falta Mercado Pago o las compras dentro de las tiendas de apps, con precios regionales.
3. **Anuncios.** El producto "Sin Publicidad" ya existe, pero antes de prometerlo hay que confirmar que haya una red de anuncios activa.
4. **Clasificación por edad** en las tiendas. Sugerencia: 12+ o 16+.
5. **Sensibilidad del contenido** sobre Malvinas, dictadura y Venezuela. Puede generar rechazo fuera de Argentina, así que conviene revisarlo por mercado.
6. **Localización.** El español rioplatense, con voseo y modismos, puede sonar extraño en México o España. Se puede mantener como rasgo distintivo o neutralizar las cartas genéricas.
7. **App móvil.** Expo SDK 51 necesita una actualización antes de publicarla en las tiendas.

---

## 10. Pitch de 30 segundos

> **"¿Te animás a gobernar la Argentina?"** Sos presidente y cada carta es una crisis: el dólar se dispara, el FMI te llama, el Congreso se rebela y la calle arde. Decidí rápido, sobreviví 50 turnos, ganá el debate y las elecciones, y compará tu gestión en el ranking. Son más de 1.600 cartas, 12 presidentes, 10 momentos históricos y un desafío nuevo cada día. Gratis para empezar, en el navegador y en el celular.
