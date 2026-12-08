# República en Llamas: qué es, cómo funciona y a quién se puede vender

Documento de producto, actualizado al 8 de diciembre de 2026. Describe la app tal como está en `main`.

- Versión en vivo: https://republica-en-llamas.ilandaniele.workers.dev
- Cómo usar la app: sección 10. Upsells: sección 11. Venta por Impultienda: sección 12.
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

## 10. Instructivo: cómo usar la app

### 10.1 Entrar

1. Abrí https://republica-en-llamas.ilandaniele.workers.dev desde el navegador de la computadora o del celular.
2. En la pantalla de inicio elegí cómo entrar:
   - **Jugar como invitado:** entrás al toque, sin datos. Sirve para probar, pero si borrás el navegador perdés el progreso.
   - **Registrarse:** con nombre de usuario, email y contraseña. Guarda compras, historial y ranking.
   - **Iniciar sesión:** si ya tenés cuenta. También se puede entrar con Google si está habilitado.
3. Si querés tenerla como app en el celular, usá "Agregar a pantalla de inicio" en el menú del navegador.

### 10.2 Arrancar una partida

1. Tocá **Nueva Partida**.
2. Elegí la **dificultad**:
   - **Fácil:** para aprender.
   - **Normal:** la experiencia estándar.
   - **Difícil:** se recomienda después de la primera partida.
   - **Crisis:** el modo más duro.
3. Elegí el **presidente**. Cada uno tiene un lema, una prioridad (por ejemplo "Inversión privada y apertura" o "Derechos laborales y crédito público") e indicadores iniciales distintos. Los que tienen candado se desbloquean con un pack.
4. Otras opciones desde el inicio:
   - **Desafío diario:** la misma partida para todos ese día.
   - **Escenario histórico:** 1989, 2001, Malvinas y otros.
   - **Carrera política:** arrancás como intendente, gobernador o ministro.

### 10.3 Jugar un turno

En la primera partida aparece un tutorial de 4 pasos con el botón **SIGUIENTE ▶**.

1. **Leé el panel de variables.** Está a la izquierda en la computadora y arriba en el celular. Cuidá popularidad, estabilidad, inflación, déficit, reservas y confianza.
2. **Leé la carta del centro.** Tiene la situación del turno y entre 2 y 4 opciones.
3. **Mirá qué aconseja el gabinete.** Puede servir, pero no siempre acierta.
4. **Elegí una opción.** Podés tocarla o usar las teclas **A, B, C, D** en la computadora.
5. **Fijate el resultado.** Las flechas muestran qué subió y qué bajó. Algunos efectos se ven recién en turnos posteriores.
6. **Atendé las alertas.** Si aparece una **alerta de crisis** con cuenta regresiva, priorizá las decisiones que bajen ese riesgo antes de que el contador llegue a cero.
7. **Negociá en el Congreso.** Cuando hay una sesión, elegí cómo conseguir los votos: acuerdo, concesión, decreto o coalición.
8. **Encará las elecciones.** Del turno 36 al 40 hay campaña y debate, en el que elegís cómo responder a cada rival, y después la noche electoral con el mapa.

### 10.4 Al terminar

- Vas a ver tu **puntaje**, la portada de **La Gaceta** y el análisis de qué salió mal.
- Botones disponibles:
  - **Guardar** en el ranking (requiere cuenta).
  - **Compartir** la imagen del resultado.
  - **Jugar de nuevo.**
- En **Historial** quedan tus partidas y logros, y en **Ranking** el global y el diario.

### 10.5 Comprar un pack

1. Tocá el candado de un presidente o modo, o el aviso de límite diario de partidas.
2. Elegí el producto. Se abre el pago seguro y, al volver, el contenido queda desbloqueado en tu cuenta.
3. Las compras se asocian a la cuenta. Si jugaste como invitado, conviene registrarte antes de comprar.

### 10.6 Consejos para durar más

- No financies todo con déficit: la inflación llega dos o tres turnos después.
- La popularidad se recupera más rápido que la confianza de los mercados.
- Los decretos salvan una semana, pero restan 75 puntos cada uno y suman riesgo de juicio político.
- Antes del turno 36 llevá la popularidad arriba de 45, o vas a perder la elección.

---

## 11. Ventas dentro de la app: upsells post compra

**Punto de partida.** Hoy la app ya ofrece "Acceso Total" cuando se alcanza el límite de 3 partidas diarias gratis, y vende packs sueltos. Las ideas de abajo apuntan a quien **ya compró algo**: es el usuario con más probabilidad de volver a comprar.

### 11.1 Reglas para que no moleste ni rompa el juego

1. **Nunca en medio de un turno.** Las ofertas aparecen solo al terminar la partida, en el inicio o al tocar un candado.
2. **Una oferta por pantalla**, que se pueda cerrar con un toque.
3. **Nada que dé ventaja en el ranking**, o el ranking pierde valor. Se vende contenido, modos y cosméticos, no puntos.
4. **Precio y oferta los decide el servidor**, igual que hoy.
5. **Medir cada oferta** con PostHog (`track*` en `lib/analytics.ts`): cuántas veces se vio, cuántos tocaron y cuántos compraron.

### 11.2 Ideas, ordenadas por esfuerzo y retorno

| # | Upsell | Cuándo aparece | Precio sugerido | Esfuerzo |
|---|---|---|---|---|
| 1 | **Upgrade a Acceso Total pagando la diferencia.** Quien compró un pack suelto paga solo lo que falta (por ejemplo, USD 3,00 si ya tiene el Pack Presidentes). | Pantalla de "¡Gracias por tu compra!" y en el inicio | Diferencia contra USD 5,99 | Bajo |
| 2 | **Oferta contextual al perder.** Si perdiste por hiperinflación, se ofrece "Reviví Hiperinflación 89" (Escenarios Históricos). Si perdiste la elección, "Probá con otro presidente" (Pack Presidentes). | Fin de partida | Precio del pack | Bajo |
| 3 | **Prueba de un presidente pago.** Una partida gratis con un presidente bloqueado y, al terminar, "Desbloquealo para siempre". | Selección de presidente | USD 2,99 | Bajo |
| 4 | **Regalar a un amigo.** Comprás un código de Acceso Total o de un pack para regalar. Aprovecha que el juego se comparte entre amigos. | Después de compartir el resultado | Igual al pack | Medio, porque requiere códigos canjeables (sección 12) |
| 5 | **Cosméticos.** Temas visuales de La Gaceta, dorsos de carta, marcos para la imagen que se comparte, banda presidencial pixel-art. No afectan el juego. | Fin de partida y perfil | USD 0,99 a 1,99 | Medio |
| 6 | **Pack Actualidad.** Cartas nuevas sobre las noticias del mes: elecciones, dólar, FMI. Es el contenido con más ganas de compartirse. | Inicio ("Nuevo: …") | USD 0,99 por pack o pase anual de USD 4,99 | Medio y continuo, porque hay que escribir cartas |
| 7 | **Packs de país.** México, Chile, Colombia y otros, con sus presidentes y crisis sobre el mismo motor (ver sección 8). | Inicio y fin de partida | USD 2,99 por país | Alto |
| 8 | **Licencia para el aula.** Un docente compra N códigos para sus alumnos, con escenarios históricos y una guía didáctica. | Web y tienda, no dentro de la partida | USD 15 a 30 por curso | Medio |
| 9 | **Merchandising físico.** Portadas de La Gaceta impresas con tu partida, stickers pixel-art, remeras con frases de las cartas. Encaja muy bien con una tienda online (sección 12). | Fin de partida ("Imprimí tu portada") | Según el producto | Medio, porque hay que coordinar con impresión y envío |
| 10 | **Propina al desarrollador.** "Bancá el proyecto" con un monto libre a cambio de un sello de colaborador en el perfil. | Perfil y créditos | Libre | Bajo |

### 11.3 Por dónde empezar

Las ideas **1, 2 y 3** usan productos que ya existen y solo agregan pantallas y reglas de cuándo mostrarlas. Después siguen la **4** (regalos) y la **9** (merch), que salen solas si se suma la tienda de la sección 12.

---

## 12. Vender con checkout en Impultienda

**Supuesto.** Impultienda se toma como una plataforma de tienda online con su propio checkout. No pude confirmar en la web qué funciones tiene, así que hay que revisar los puntos marcados con ⚠️ en su panel o en su soporte.

### 12.1 Por qué sumar una tienda externa

- **Cobro en pesos y medios locales.** Tarjetas argentinas, cuotas, transferencia y, si Impultienda lo ofrece, Mercado Pago. Es lo que hoy falta, porque Stripe no cubre bien Argentina.
- **Canal de venta propio.** Se puede promocionar en redes con link directo a la tienda, sin depender de las tiendas de apps (que se quedan con 15-30 %).
- **Productos que la app no puede vender sola:** regalos, licencias para el aula y merch físico.

### 12.2 Cómo funciona el circuito

```
Comprador ──► Tienda en Impultienda ──► paga en su checkout
                                           │
                          ┌────────────────┴────────────────┐
              Opción A: código de activación     Opción B: aviso automático (webhook)
                          │                                 │
              recibe por email un código        Impultienda avisa a /api con
              RLL-XXXX-XXXX                     el pedido y el email del comprador
                          │                                 │
              en la app: Perfil ►               el servidor busca la cuenta
              "Canjear código"                  con ese email y le da el pack
                          └────────────────┬────────────────┘
                                           ▼
                       El servidor valida y guarda el permiso (entitlement)
                       en la cuenta. Se desbloquea el contenido.
```

**Opción A, códigos de activación (recomendada para empezar):**
1. Se generan lotes de códigos únicos por producto, por ejemplo 500 de Acceso Total, y se cargan en Impultienda como **producto digital** ⚠️ (confirmar que permita entregar un código distinto en cada venta).
2. El comprador recibe su código por email.
3. En la app, dentro de **Perfil ► Canjear código**, lo ingresa. El servidor valida que exista y no esté usado, lo marca como usado y otorga el permiso.
4. Ventajas: funciona con cualquier tienda y sirve tanto para regalos (idea 4) como para licencias del aula (idea 8).

**Opción B, webhook automático:**
1. Impultienda avisa a la API de cada pedido pagado ⚠️ (confirmar que tenga webhooks o notificaciones por API).
2. El servidor verifica la firma del aviso, busca la cuenta con el email de la compra y otorga el permiso.
3. Ventaja: el comprador no tiene que copiar nada. Desventaja: el email de la tienda tiene que coincidir con el de la cuenta del juego.

### 12.3 Qué hay que construir

Esto queda propuesto; no está implementado.

- **Base de datos:** una migración nueva con una tabla de códigos (código guardado como hash, producto, usado por, fecha) y su índice.
- **API:** `POST /api/redeem` con sesión obligatoria y límite de intentos, para frenar a quien prueba códigos al azar. Para la opción B, además, `POST /api/webhooks/impultienda` con verificación de firma.
- **Web:** pantalla "Canjear código" en el perfil y un link "Comprar en la tienda" junto a los productos.
- **Tests:** canje válido, código ya usado, código inexistente, límite de intentos y webhook con firma inválida.
- **Script interno** para generar lotes de códigos.

### 12.4 Productos sugeridos para cargar en la tienda

| Producto en Impultienda | Entrega | Precio sugerido en Argentina |
|---|---|---|
| Acceso Total | Código | Equivalente a USD 2-3 en pesos |
| Pack Presidentes | Código | Equivalente a USD 1,5 |
| Regalo: Acceso Total | Código, con email para regalar | Igual a Acceso Total |
| Licencia Aula (30 alumnos) | 30 códigos + guía PDF | A definir |
| Portada de La Gaceta impresa / stickers | Producto físico con envío | Según costo de impresión |

Los precios en pesos son orientativos. Hay que definirlos según comisiones, impuestos y tipo de cambio del momento.

---

## 13. Pitch de 30 segundos

> **"¿Te animás a gobernar la Argentina?"** Sos presidente y cada carta es una crisis: el dólar se dispara, el FMI te llama, el Congreso se rebela y la calle arde. Decidí rápido, sobreviví 50 turnos, ganá el debate y las elecciones, y compará tu gestión en el ranking. Son más de 1.600 cartas, 12 presidentes, 10 momentos históricos y un desafío nuevo cada día. Gratis para empezar, en el navegador y en el celular.
