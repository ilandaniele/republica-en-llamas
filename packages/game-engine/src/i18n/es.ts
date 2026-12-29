import { PRESIDENT_STORY_ES } from '../events/presidentStories.js';
import { PRESIDENT_EXPANSION_ES } from '../events/presidentExpansion.js';
import { DEBATE_ES } from './debate.js';
import { CONGRESS_ES } from './congress.js';
import { ELECTION_ES } from './election.js';
import { CAREER_ES } from './career.js';
import { SECURITY_ES } from './security.js';
import { PRESS_ES } from './press.js';
import { RUN_SAVE_ES } from './runSave.js';
import { SHELL_ES } from './shell.js';
import { ACCOUNT_ES } from './account.js';
import { PRESIDENTS_ES } from './presidents.js';
import { CLASSIC_GAME_ES } from './classicGame.js';
import { NATIONAL_INDICATORS_ES } from './nationalIndicators.js';
import { TURN_TRANSITION_ES } from './turnTransition.js';
import { CASA_ROSADA_ES } from './casaRosada.js';
import { RADIO_ES } from './radio.js';
import { GAME_OVER_SCREEN_ES } from './gameOver.js';
import { COUNTERFACTUALS_ES } from './counterfactuals.js';
import { HISTORY_ES } from './history.js';
import { CONQUEST_ES } from './conquest.js';
import { COUNTRY_MAP_ES } from './countryMap.js';
import { CONQUEST_CLOUD_ES } from './conquestCloud.js';
import { CONQUEST_FORCES_ES } from './conquestForces.js';
import { CONQUEST_FORCES_UI_ES } from './conquestForcesUi.js';
import { CONQUEST_UPRISING_ES } from './conquestUprising.js';
import { CONQUEST_VOTER_ES } from './conquestVoter.js';
import { CONQUEST_WORLD_CARDS_ES } from './conquestWorldCards.js';
import { CONQUEST_WORLD_NAMES_ES } from './conquestWorldNames.js';
import { CONQUEST_CHARACTERS_ES } from './conquestCharacters.js';
import { CONQUEST_ATOM_ES } from './conquestAtomUi.js';
import { CONQUEST_CRIME_ES } from './conquestCrime.js';
import { CONQUEST_GROUP_UI_ES } from './conquestGroupUi.js';
import { CONQUEST_CAMPAIGN_ES } from './conquestCampaign.js';
import { CONQUEST_HELP_ES } from './conquestHelp.js';
import { CONQUEST_PLAY_UI_ES } from './conquestPlayUi.js';
import { CONQUEST_MONEY_UI_ES } from './conquestMoneyUi.js';
import { CONQUEST_AI_ES } from './conquestAi.js';
import { CONQUEST_WORLD_UI_ES } from './conquestWorldUi.js';
import { CONQUEST_WORLD_STATE_ES } from './conquestWorldState.js';
import { CONQUEST_WORLD_NATIONS_ES } from './conquestWorldNations.js';
import { CONQUEST_NATION_ES } from './conquestNation.js';
import { CONQUEST_ONLINE_ES } from './conquestOnline.js';
import { CONQUEST_POLITICS_ES } from './conquestPolitics.js';
import { CONQUEST_TRADE_CARDS_ES } from './conquestTradeCards.js';
import { CONQUEST_TRADES_ES } from './conquestTrades.js';
import { CONQUEST_DECADES_ES } from './conquestDecades.js';
import { CONQUEST_STARTS_ES } from './conquestStarts.js';
import { ERA_SCENARIOS_ES } from './eraScenarios.js';
import { withNewsEs } from './conquestNewsCards.js';

export const es: Record<string, string> = withNewsEs({
  ...CAREER_ES,
  ...SECURITY_ES,
  ...CONQUEST_ES,
  ...COUNTRY_MAP_ES,
  ...CONQUEST_CLOUD_ES,
  ...CONQUEST_NATION_ES,
  ...CONQUEST_FORCES_ES,
  ...CONQUEST_UPRISING_ES,
  ...CONQUEST_VOTER_ES,
  ...CONQUEST_WORLD_CARDS_ES,
  ...CONQUEST_WORLD_NAMES_ES,
  ...CONQUEST_GROUP_UI_ES,
  ...CONQUEST_CAMPAIGN_ES,
  ...CONQUEST_HELP_ES,
  ...CONQUEST_PLAY_UI_ES,
  ...CONQUEST_MONEY_UI_ES,
  ...CONQUEST_WORLD_UI_ES,
  ...CONQUEST_AI_ES,
  ...CONQUEST_CHARACTERS_ES,
  ...CONQUEST_ATOM_ES,
  ...CONQUEST_CRIME_ES,
  ...CONQUEST_WORLD_STATE_ES,
  ...CONQUEST_WORLD_NATIONS_ES,
  ...CONQUEST_FORCES_UI_ES,
  ...CONQUEST_ONLINE_ES,
  ...CONQUEST_POLITICS_ES,
  ...CONQUEST_TRADES_ES,
  ...CONQUEST_DECADES_ES,
  ...CONQUEST_STARTS_ES,
  ...ERA_SCENARIOS_ES,
  ...CONQUEST_TRADE_CARDS_ES,
  ...PRESS_ES,
  ...RUN_SAVE_ES,
  ...SHELL_ES,
  ...ACCOUNT_ES,
  ...PRESIDENTS_ES,
  ...CLASSIC_GAME_ES,
  ...NATIONAL_INDICATORS_ES,
  ...TURN_TRANSITION_ES,
  ...CASA_ROSADA_ES,
  ...RADIO_ES,
  ...GAME_OVER_SCREEN_ES,
  ...COUNTERFACTUALS_ES,
  ...HISTORY_ES,
  ...ELECTION_ES,
  ...DEBATE_ES,
  ...CONGRESS_ES,
  ...PRESIDENT_STORY_ES,
  ...PRESIDENT_EXPANSION_ES,
  // ─── Difficulty ────────────────────────────────────────────────────────────
  'difficulty.easy.label': 'Fácil',
  'difficulty.normal.label': 'Normal',
  'difficulty.hard.label': 'Difícil',
  'difficulty.crisis.label': 'Crisis',
  'difficulty.easy.flavor': 'El viento sopla a tu favor. Por ahora.',
  'difficulty.normal.flavor': 'La república tiembla. Vos decidís si cae.',
  'difficulty.hard.flavor': 'El abismo te mira. ¿Lo vas a mirar vos también?',
  'difficulty.crisis.flavor': 'Todo está en llamas. Bienvenido.',

  // ─── Shocks ────────────────────────────────────────────────────────────────
  'shock.oilPriceSpike': 'Disparo del Precio del Petróleo',
  'shock.globalRecession': 'Recesión Global',
  'shock.currencyAttack': 'Ataque Especulativo a la Moneda',
  'shock.tradeWar': 'Guerra Comercial Internacional',
  'shock.pandemic': 'Pandemia',
  'shock.naturalDisaster': 'Desastre Natural',
  'shock.techBoom': 'Boom Tecnológico',
  'shock.foreignInvestment': 'Inversión Extranjera Masiva',
  'shock.recordHarvest': 'Cosecha Récord',
  'shock.oilPriceDrop': 'Derrumbe del Precio del Petróleo',
  'shock.dollarInflows': 'Lluvia de Dólares',

  // ─── Political cards ───────────────────────────────────────────────────────
  'event.pol_001.title': 'Funcionarios cobran coimas',
  'event.pol_001.body':
    'Filtraron documentos comprometedores. Hay plata sucia en el gobierno y los medios ya lo saben.',
  'event.pol_001.choice_a': 'Negar todo en cadena nacional',
  'event.pol_001.choice_b': 'Mandar a investigar el caso',
  'event.pol_001.choice_c': 'Anunciar ley anticorrupción urgente',

  'event.pol_002.title': 'Paro total: calles vacías',
  'event.pol_002.body':
    'Los sindicatos pararon por 48 horas. Las fábricas cerraron y la ciudad quedó en silencio.',
  'event.pol_002.choice_a': 'Ceder a las demandas obreras',
  'event.pol_002.choice_b': 'Declarar servicios esenciales',

  'event.pol_003.title': 'Aliado traiciona al gobierno',
  'event.pol_003.body':
    'Un partido socio del gobierno amenaza con romper la coalición. Quieren más presupuesto o se van.',
  'event.pol_003.choice_a': 'Negociar concesiones presupuestarias',
  'event.pol_003.choice_b': 'Rechazar el chantaje en público',

  'event.pol_004.title': 'Reforma: oposición grita golpe',
  'event.pol_004.body':
    'Tu partido propuso cambiar la constitución. La oposición salió a la calle y el país está partido.',
  'event.pol_004.choice_a': 'Forzar el referéndum constitucional',
  'event.pol_004.choice_b': 'Retirar la reforma y esperar',
  'event.pol_004.choice_c': 'Presentar versión moderada al Congreso',

  'event.pol_005.title': 'Periodista ejecutado',
  'event.pol_005.body':
    'Mataron a un periodista de investigación. Los indicios apuntan al crimen organizado con contactos en el poder.',
  'event.pol_005.choice_a': 'Controlar la información que circula',
  'event.pol_005.choice_b': 'Ordenar investigación judicial abierta',

  'event.pol_006.title': 'Trabajadores exigen 40% más',
  'event.pol_006.body':
    'Los sindicatos piden subir el salario mínimo ya. Los empresarios amenazan con echar gente.',
  'event.pol_006.choice_a': 'Decretar el aumento de inmediato',
  'event.pol_006.choice_b': 'Negociar suba gradual con los sectores',

  'event.pol_007.title': 'Tres ministros renuncian hoy',
  'event.pol_007.body':
    'Los tres ministros más importantes se fueron juntos. Dicen que no aguantan más la dirección del gobierno.',
  'event.pol_007.choice_a': 'Aceptar renuncias y renovar el gabinete',
  'event.pol_007.choice_b': 'Convencerlos de quedarse con nuevas condiciones',

  'event.pol_008.title': 'Elecciones: resultados mixtos',
  'event.pol_008.body':
    'Las municipales dejaron un sabor agridulce. Ganamos acá, perdimos allá — el electorado manda señales.',
  'event.pol_008.choice_a': 'Celebrar los avances y proyectar confianza',
  'event.pol_008.choice_b': 'Reconocer debilidades y anunciar cambios',

  'event.pol_009.title': 'FMI presiona por reformas',
  'event.pol_009.body':
    'El Fondo exige cambios estructurales profundos. El Congreso se resiste y la economía sangra.',
  'event.pol_009.choice_a': 'Presentar proyecto integral al Congreso',
  'event.pol_009.choice_b': 'Implementar reformas por decreto de emergencia',

  'event.pol_010.title': 'Oposición pide diálogo nacional',
  'event.pol_010.body':
    'El líder opositor propone sentarse a hablar. Puede ser una oportunidad real o una trampa mediática.',
  'event.pol_010.choice_a': 'Aceptar el diálogo en igualdad de condiciones',
  'event.pol_010.choice_b': 'Rechazar y exponer la hipocresía opositora',

  'event.pol_011.title': 'Miles sin techo reclaman solución',
  'event.pol_011.body':
    'Las familias sin casa coparon las plazas. Un plan de vivienda masivo puede cambiar la historia.',
  'event.pol_011.choice_a': 'Lanzar programa masivo de vivienda pública',
  'event.pol_011.choice_b': 'Incentivar construcción privada con subsidios',

  'event.pol_012.title': 'Energía: ¿verde o fósil?',
  'event.pol_012.body':
    'La ciudadanía quiere votar el futuro energético del país. La decisión tiene consecuencias enormes.',
  'event.pol_012.choice_a': 'Convocar referéndum vinculante',
  'event.pol_012.choice_b': 'Implementar política por decreto técnico',

  'event.pol_013.title': 'Protesta termina en sangre',
  'event.pol_013.body':
    'Una marcha contra el gobierno derivó en enfrentamientos. Hay heridos y la prensa filmó todo.',
  'event.pol_013.choice_a': 'Ordenar diálogo y desescalada ya',
  'event.pol_013.choice_b': 'Reforzar la presencia policial',

  'event.pol_014.title': 'Partido ofrece alianza clave',
  'event.pol_014.body':
    'Un partido con votos propone unirse formalmente. El balance de poder cambiaría de la noche a la mañana.',
  'event.pol_014.choice_a': 'Formalizar la alianza con compromisos concretos',
  'event.pol_014.choice_b': 'Rechazar por principios ideológicos',

  'event.pol_015.title': 'ONU critica derechos humanos',
  'event.pol_015.body':
    'Un informe internacional señaló al gobierno por violaciones a los derechos humanos. La presión es global.',
  'event.pol_015.choice_a': 'Aceptar las críticas y comprometerse a mejorar',
  'event.pol_015.choice_b': 'Rechazar el informe como injerencia extranjera',

  // ─── Economic cards ────────────────────────────────────────────────────────
  'event.eco_001.title': 'La inflación explota',
  'event.eco_001.body':
    'Los precios subieron por tercer mes seguido. El kilo de pan cuesta el doble que hace seis meses.',
  'event.eco_001.choice_a': 'Subir tasas para frenar los precios',
  'event.eco_001.choice_b': 'Dejar las tasas y apostar al crecimiento',
  'event.eco_001.choice_c': 'Poner topes de precios de emergencia',

  'event.eco_002.title': 'Multinacional trae 500 millones',
  'event.eco_002.body':
    'Una empresa extranjera quiere invertir en infraestructura, pero pide condiciones especiales a cambio.',
  'event.eco_002.choice_a': 'Aceptar con las condiciones que piden',
  'event.eco_002.choice_b': 'Rechazar y apostar por inversión nacional',

  'event.eco_003.title': 'Bancos regionales en problemas',
  'event.eco_003.body':
    'Dos bancos del interior no tienen liquidez. Si caen, el contagio al sistema financiero es cuestión de días.',
  'event.eco_003.choice_a': 'Rescatar los bancos con fondos públicos',
  'event.eco_003.choice_b': 'Dejar que el mercado resuelva solo',

  'event.eco_004.title': 'Déficit obliga a reforma fiscal',
  'event.eco_004.body':
    'Las cuentas no cierran. Hay que subir impuestos o recortar gasto — cualquier opción genera rechazo.',
  'event.eco_004.choice_a': 'Implementar reforma fiscal de austeridad',
  'event.eco_004.choice_b': 'Financiar el déficit con más deuda',

  'event.eco_005.title': 'Moneda bajo ataque cambiario',
  'event.eco_005.body':
    'Los mercados presionan el tipo de cambio. El banco central tiene reservas para defender, pero no infinitas.',
  'event.eco_005.choice_a': 'Devaluar de forma controlada',
  'event.eco_005.choice_b': 'Defender la paridad usando reservas',

  'event.eco_006.title': 'FMI ofrece crédito con condiciones',
  'event.eco_006.body':
    'El Fondo Monetario pone plata sobre la mesa, pero exige ajuste. ¿Aceptás las reglas del juego?',
  'event.eco_006.choice_a': 'Tomar el préstamo y cumplir las condiciones',
  'event.eco_006.choice_b': 'Rechazar y buscar financiamiento propio',

  'event.eco_007.title': 'Startups nacionales explotan',
  'event.eco_007.body':
    'El sector tecnológico atrae inversiones récord. Una oportunidad para cambiar el perfil económico del país.',
  'event.eco_007.choice_a': 'Crear zona económica especial para tech',
  'event.eco_007.choice_b': 'Priorizar industria tradicional y manufactura',

  'event.eco_008.title': 'Empresa estatal pierde millones',
  'event.eco_008.body':
    'La empresa pública más grande del país acumula déficits. Los sindicatos bloquean cualquier cambio.',
  'event.eco_008.choice_a': 'Privatizar parcialmente para sanear cuentas',
  'event.eco_008.choice_b': 'Mantener estatal y recapitalizarla',

  'event.eco_009.title': 'Economistas piden shock urgente',
  'event.eco_009.body':
    'Los técnicos recomiendan ajuste de shock. Habrá dolor inmediato, pero dicen que funciona.',
  'event.eco_009.choice_a': 'Aplicar terapia de shock económico',
  'event.eco_009.choice_b': 'Optar por ajuste gradual y expansión',

  'event.eco_010.title': 'Presupuesto no alcanza',
  'event.eco_010.body':
    'El gobierno gasta más de lo que recauda. Hay que cortar: educación, salud o subsidios. No hay más opciones.',
  'event.eco_010.choice_a': 'Recortar gasto en todas las áreas',
  'event.eco_010.choice_b': 'Mantener el gasto y pedir más deuda',

  'event.eco_011.title': 'Capitales huyen del país',
  'event.eco_011.body':
    'Los inversores sacan plata ante la incertidumbre política. La moneda se desploma aceleradamente.',
  'event.eco_011.choice_a': 'Imponer control de capitales temporal',
  'event.eco_011.choice_b': 'Subir tasas para retener a los inversores',

  'event.eco_012.title': 'Megaobras para crear empleos',
  'event.eco_012.body':
    'Un plan de obra pública puede reactivar la economía y dar trabajo a miles. El costo es alto.',
  'event.eco_012.choice_a': 'Lanzar el plan con financiamiento público',
  'event.eco_012.choice_b': 'Posponer y priorizar la estabilidad fiscal',

  'event.eco_013.title': 'Nos bajaron a bono basura',
  'event.eco_013.body':
    'Una calificadora internacional degradó la deuda soberana. Los mercados financieros entraron en pánico.',
  'event.eco_013.choice_a': 'Anunciar austeridad de emergencia',
  'event.eco_013.choice_b': 'Ignorar la calificación y estimular el consumo',

  'event.eco_014.title': 'Luz y gas: el pueblo no llega',
  'event.eco_014.body':
    'El precio de la energía se disparó y las familias no pueden pagar. Subsidiar cuesta; no subsidiar también.',
  'event.eco_014.choice_a': 'Ampliar subsidios energéticos universales',
  'event.eco_014.choice_b': 'Quitar subsidios y dejar actuar al mercado',

  'event.eco_015.title': 'Vence la deuda y no hay plata',
  'event.eco_015.body':
    'Los bonos soberanos vencen y las reservas no alcanzan. La reestructuración es inevitable o inevitable.',
  'event.eco_015.choice_a': 'Negociar reestructuración de deuda soberana',
  'event.eco_015.choice_b': 'Emitir nueva deuda para cubrir vencimientos',

  // ─── Social cards ──────────────────────────────────────────────────────────
  'event.soc_001.title': 'Capital desbordada por marchas',
  'event.soc_001.body':
    'Cientos de miles colmaron las calles de la capital. El enojo es uno solo aunque las demandas sean varias.',
  'event.soc_001.choice_a': 'Recibir a los líderes y negociar',
  'event.soc_001.choice_b': 'Ignorar la marcha y mantener el rumbo',
  'event.soc_001.choice_c': 'Convocar mesa de diálogo nacional',

  'event.soc_002.title': 'Maestros: 30 días sin clases',
  'event.soc_002.body':
    'Las escuelas llevan un mes cerradas por la huelga docente. El año lectivo está en riesgo total.',
  'event.soc_002.choice_a': 'Ceder a las demandas salariales',
  'event.soc_002.choice_b': 'Declarar la educación servicio esencial',

  'event.soc_003.title': 'Sin harina, sin aceite, sin leche',
  'event.soc_003.body':
    'Los supermercados tienen estantes vacíos. La inflación y la falta de dólares dispararon la escasez.',
  'event.soc_003.choice_a': 'Imponer control de precios y racionamiento',
  'event.soc_003.choice_b': 'Importar alimentos de emergencia',

  'event.soc_004.title': 'Hospitales al borde del colapso',
  'event.soc_004.body':
    'El sistema de salud público no da más. Camillas en los pasillos, médicos agotados, insumos escasos.',
  'event.soc_004.choice_a': 'Reforma integral de salud universal',
  'event.soc_004.choice_b': 'Privatización parcial con subsidios focalizados',

  'event.soc_005.title': 'Nueva ley controlaría los medios',
  'event.soc_005.body':
    'La propuesta oficial de regulación mediática genera debate. Puede democratizar la info o silenciar opositores.',
  'event.soc_005.choice_a': 'Aprobar regulación de pluralidad mediática',
  'event.soc_005.choice_b': 'Bloquear la ley en nombre de la prensa libre',

  'event.soc_006.title': 'Crimen en máximos históricos',
  'event.soc_006.body':
    'Las estadísticas de violencia rompieron todos los récords. La gente exige mano dura y resultados.',
  'event.soc_006.choice_a': 'Lanzar plan de seguridad con más policías',
  'event.soc_006.choice_b': 'Apostar a la prevención social como solución',

  'event.soc_007.title': 'Miles de migrantes en la frontera',
  'event.soc_007.body':
    'Refugiados colman los puestos fronterizos. La sociedad está dividida entre solidaridad y miedo.',
  'event.soc_007.choice_a': 'Aplicar política de acogida e integración',
  'event.soc_007.choice_b': 'Reforzar los controles fronterizos',

  'event.soc_008.title': 'Jubilados: el sistema se cae',
  'event.soc_008.body':
    'El sistema previsional colapsa en diez años si no se toca. Los jubilados protestan contra cualquier reforma.',
  'event.soc_008.choice_a': 'Reforma gradual respetando derechos adquiridos',
  'event.soc_008.choice_b': 'Capitalización individual: reforma estructural',

  'event.soc_009.title': 'Región amenaza con independizarse',
  'event.soc_009.body':
    'Una provincia históricamente marginada exige autonomía ya. La amenaza separatista es real.',
  'event.soc_009.choice_a': 'Negociar con los líderes regionales en privado',
  'event.soc_009.choice_b': 'Ofrecer estatuto especial de autonomía',

  'event.soc_010.title': 'Censo revela país diferente',
  'event.soc_010.body':
    'Los datos del censo sacudieron todo. Los cambios demográficos cuestionan las políticas actuales.',
  'event.soc_010.choice_a': 'Adaptar políticas sociales a la nueva demografía',
  'event.soc_010.choice_b': 'Mantener las políticas actuales sin cambios',

  'event.soc_011.title': 'Debate feroz por ley de género',
  'event.soc_011.body':
    'La propuesta de paridad de género parte al país en dos. Sectores conservadores y progresistas enfrentados.',
  'event.soc_011.choice_a': 'Aprobar ley completa con paridad obligatoria',
  'event.soc_011.choice_b': 'Aprobar versión reducida sin cuotas',

  'event.soc_012.title': 'Campesinos toman tierras',
  'event.soc_012.body':
    'Familias sin tierra ocuparon campos productivos. La reforma agraria volvió al centro del debate político.',
  'event.soc_012.choice_a': 'Redistribuir tierras ociosas de inmediato',
  'event.soc_012.choice_b': 'Crear banco de tierras con indemnización',

  'event.soc_013.title': 'Epidemia de ansiedad y depresión',
  'event.soc_013.body':
    'Los casos de salud mental explotaron tras la crisis económica. El sistema sanitario no da respuesta.',
  'event.soc_013.choice_a': 'Lanzar plan nacional de salud mental',
  'event.soc_013.choice_b': 'Campañas de concientización de bajo costo',

  'event.soc_014.title': 'Estudiantes toman las calles',
  'event.soc_014.body':
    'Los universitarios salen a marchar por educación gratuita y reforma del sistema. No se van hasta que haya respuesta.',
  'event.soc_014.choice_a': 'Abrir negociación directa con los líderes',
  'event.soc_014.choice_b': 'Anunciar fondo de becas y reformas graduales',

  'event.soc_015.title': 'Generación perdida sin trabajo',
  'event.soc_015.body':
    'El 35% de los jóvenes está desempleado. Son una generación entera mirando el techo sin futuro.',
  'event.soc_015.choice_a': 'Programa masivo de empleo juvenil subsidiado',
  'event.soc_015.choice_b': 'Reforma laboral para facilitar contrataciones',

  // ─── International cards ───────────────────────────────────────────────────
  'event.int_001.title': 'Acuerdo comercial histórico',
  'event.int_001.body':
    'Una potencia regional propone libre comercio. Las ganancias económicas son reales, pero el costo político también.',
  'event.int_001.choice_a': 'Firmar el acuerdo comercial',
  'event.int_001.choice_b': 'Rechazar y proteger la industria nacional',

  'event.int_002.title': 'Llega asistencia internacional',
  'event.int_002.body':
    'Un fondo de desarrollo ofrece plata, pero exige reformas estructurales como condición.',
  'event.int_002.choice_a': 'Aceptar la asistencia con las condiciones',
  'event.int_002.choice_b': 'Rechazar la injerencia y buscar camino propio',

  'event.int_003.title': 'Incidente fronterizo escala',
  'event.int_003.body':
    'Hubo un choque en la frontera y el vecino está enojado. Las cancillerías trabajan, los militares también.',
  'event.int_003.choice_a': 'Adoptar postura firme y movilizar fuerzas',
  'event.int_003.choice_b': 'Buscar mediación internacional de inmediato',

  'event.int_004.title': 'Vecinos proponen escudo monetario',
  'event.int_004.body':
    'Los bancos centrales regionales proponen un mecanismo conjunto de estabilización cambiaria.',
  'event.int_004.choice_a': 'Unirse al mecanismo regional',
  'event.int_004.choice_b': 'Mantener independencia monetaria plena',

  'event.int_005.title': 'Cumbre climática global',
  'event.int_005.body':
    'El mundo presiona por compromisos climáticos más duros. Hay chance de liderar la región en esto.',
  'event.int_005.choice_a': 'Anunciar compromisos climáticos ambiciosos',
  'event.int_005.choice_b': 'Priorizar desarrollo sobre metas climáticas',

  'event.int_006.title': 'Nos sancionaron económicamente',
  'event.int_006.body':
    'Un bloque de naciones impuso sanciones por la disputa diplomática. La economía ya siente el golpe.',
  'event.int_006.choice_a': 'Buscar alianzas alternativas y nuevos mercados',
  'event.int_006.choice_b': 'Negociar el levantamiento cediendo terreno',

  'event.int_007.title': 'Exportaciones en máximo histórico',
  'event.int_007.body':
    'El comercio exterior batió récords gracias a la demanda global. Entran divisas como hace años no pasaba.',
  'event.int_007.choice_a': 'Reinvertir los ingresos en infraestructura',
  'event.int_007.choice_b': 'Repartir bonos directos a la población',

  'event.int_008.title': 'Visita de Estado con cámaras',
  'event.int_008.body':
    'Un líder mundial pisa suelo nacional. Hay agenda de inversiones, cooperación y fotos para la historia.',
  'event.int_008.choice_a': 'Priorizar acuerdos económicos concretos',
  'event.int_008.choice_b': 'Enfocar la agenda en cooperación en seguridad',

  'event.int_009.title': 'Especuladores atacan la moneda',
  'event.int_009.body':
    'Fondos internacionales apuestan contra el peso. El banco central tiene que decidir ahora mismo.',
  'event.int_009.choice_a': 'Dejar caer el tipo de cambio y ahorrar reservas',
  'event.int_009.choice_b': 'Defender la moneda usando reservas internacionales',

  'event.int_010.title': 'Premio internacional al gobierno',
  'event.int_010.body':
    'Una institución global reconoció los avances en transparencia. Es una vitrina política importante.',
  'event.int_010.choice_a': 'Capitalizar políticamente el reconocimiento',
  'event.int_010.choice_b': 'Usar el impulso para profundizar reformas reales',

  'event.int_011.title': 'China ofrece megacrédito',
  'event.int_011.body':
    'Beijing pone billetes sobre la mesa para obra pública. Las condiciones son favorables pero hay compromisos estratégicos.',
  'event.int_011.choice_a': 'Aceptar el crédito chino para obras',
  'event.int_011.choice_b': 'Declinar y buscar financiamiento multilateral',

  'event.int_012.title': 'Región avanza hacia integración',
  'event.int_012.body':
    'El bloque regional propone moneda común y banco regional. Una unión más profunda, con riesgos y oportunidades.',
  'event.int_012.choice_a': 'Liderar y profundizar la integración',
  'event.int_012.choice_b': 'Cooperar selectivamente sin ceder soberanía',

  'event.int_013.title': 'Aliado pide entrar al territorio',
  'event.int_013.body':
    'Un país aliado quiere operar contra el narco dentro de nuestras fronteras. La soberanía está en juego.',
  'event.int_013.choice_a': 'Aceptar cooperación con garantías de soberanía',
  'event.int_013.choice_b': 'Rechazar toda presencia extranjera',

  'event.int_014.title': 'Bloqueo naval corta el comercio',
  'event.int_014.body':
    'Una disputa marítima derivó en bloqueo parcial. Los barcos de carga no pueden entrar ni salir.',
  'event.int_014.choice_a': 'Escalar diplomáticamente y buscar aliados',
  'event.int_014.choice_b': 'Ceder en los términos para resolver el bloqueo',

  'event.int_015.title': 'Plan de ayuda masiva para la región',
  'event.int_015.body':
    'Un consorcio de países desarrollados ofrece fondos históricos para la región. Hay que decidir cómo usarlos.',
  'event.int_015.choice_a': 'Usar los fondos para reforma estructural',
  'event.int_015.choice_b': 'Redirigir la ayuda a redistribución social directa',

  // ─── Crisis cards ──────────────────────────────────────────────────────────
  'event.cri_debt_001.title': '¡Corte de crédito: emergencia!',
  'event.cri_debt_001.body':
    'Los mercados nos cerraron el crédito. Los bonos soberanos se desploman. Hay que actuar ya o ya.',
  'event.cri_debt_001.choice_a': 'Austeridad de guerra: recortes inmediatos',
  'event.cri_debt_001.choice_b': 'Expansión fiscal para reactivar la economía',

  'event.cri_debt_002.title': '¡Llega el FMI con rescate!',
  'event.cri_debt_002.body':
    'El Fondo Monetario llegó con condiciones durísimas. La alternativa al rescate es el colapso total.',
  'event.cri_debt_002.choice_a': 'Aceptar el paquete de rescate completo',
  'event.cri_debt_002.choice_b': 'Negociar condiciones más favorables',

  'event.cri_debt_003.title': '¡Acreedores exigen quita del 30%!',
  'event.cri_debt_003.body':
    'Los acreedores pusieron la oferta sobre la mesa: reestructurar o default. El tiempo se agota.',
  'event.cri_debt_003.choice_a': 'Aceptar la reestructuración y empezar de cero',
  'event.cri_debt_003.choice_b': 'Rechazar y negociar acuerdo bilateral',

  'event.cri_hyper_001.title': '¡Hiperinflación: precios doblan!',
  'event.cri_hyper_001.body':
    'Los precios se duplican cada semana. Los estantes están vacíos. El sistema monetario se derrumba.',
  'event.cri_hyper_001.choice_a': 'Anclar la moneda a una divisa fuerte',
  'event.cri_hyper_001.choice_b': 'Imponer controles de precios y racionamiento',

  'event.cri_hyper_002.title': '¡La gente dolariza sus ahorros!',
  'event.cri_hyper_002.body':
    'Los ciudadanos abandonaron la moneda nacional. La dolarización espontánea avanza sin freno.',
  'event.cri_hyper_002.choice_a': 'Formalizar la dolarización como política de estado',
  'event.cri_hyper_002.choice_b': 'Intervenir para rescatar la moneda nacional',

  'event.cri_hyper_003.title': '¡Última chance: reforma monetaria!',
  'event.cri_hyper_003.body':
    'Solo un cambio radical del sistema monetario puede detener la espiral. El reloj corre.',
  'event.cri_hyper_003.choice_a': 'Crear nueva moneda con tipo de cambio fijo',
  'event.cri_hyper_003.choice_b': 'Pedir préstamo de emergencia con garantías',

  'event.cri_social_001.title': '¡Caos: piden estado de sitio!',
  'event.cri_social_001.body':
    'La violencia callejera es incontrolable. El gabinete presiona para medidas de excepción.',
  'event.cri_social_001.choice_a': 'Declarar estado de sitio y toque de queda',
  'event.cri_social_001.choice_b': 'Negociar con los líderes sociales urgentemente',

  'event.cri_social_002.title': '¡Guardia Nacional en las calles!',
  'event.cri_social_002.body':
    'Los disturbios obligan a desplegar tropas. La línea entre mantener el orden y reprimir es muy fina.',
  'event.cri_social_002.choice_a': 'Desplegar con instrucciones de máxima contención',
  'event.cri_social_002.choice_b': 'Dialogar mientras se mantiene la presencia',

  'event.cri_social_003.title': '¡Pacto social o caos total!',
  'event.cri_social_003.body':
    'Líderes de todos los sectores ofrecen un pacto de emergencia para restaurar la paz. Es ahora o nunca.',
  'event.cri_social_003.choice_a': 'Firmar el pacto con concesiones reales',
  'event.cri_social_003.choice_b': 'Proponer alternativa gubernamental al pacto',

  'event.cri_legis_001.title': '¡Moción de censura: los votos faltan!',
  'event.cri_legis_001.body':
    'La oposición presentó la moción de censura. Los números están muy apretados en el Congreso.',
  'event.cri_legis_001.choice_a': 'Negociar con los independientes para sobrevivir',
  'event.cri_legis_001.choice_b': 'Hacer campaña popular y presionar al Congreso',

  'event.cri_legis_002.title': '¡Congreso paralizado: disolución!',
  'event.cri_legis_002.body':
    'La parálisis legislativa es total. La opción nuclear está sobre la mesa: disolver el Congreso.',
  'event.cri_legis_002.choice_a': 'Disolver el Congreso y convocar elecciones',
  'event.cri_legis_002.choice_b': 'Negociar gran coalición de unidad nacional',

  'event.cri_legis_003.title': '¡Interpelación: ministros al banquillo!',
  'event.cri_legis_003.body':
    'El Congreso interpela a los ministros clave. La amenaza de destitución es real y los tiempos apremian.',
  'event.cri_legis_003.choice_a': 'Sacrificar ministros para salvar el gobierno',
  'event.cri_legis_003.choice_b': 'Defender al gabinete con campaña política intensa',

  'event.cri_impeach_001.title': '¡Juicio político: cuentas regresivas!',
  'event.cri_impeach_001.body':
    'El Congreso vota iniciar el juicio político. Tu continuidad en el cargo está en manos de los legisladores.',
  'event.cri_impeach_001.choice_a': 'Apelar al pueblo con un discurso histórico',
  'event.cri_impeach_001.choice_b': 'Usar maniobras legales para dilatar el proceso',

  'event.cri_impeach_002.title': '¡Te citan a declarar hoy!',
  'event.cri_impeach_002.body':
    'Tienes que testificar ante el Congreso. Transparencia total puede salvarte o hundirte definitivamente.',
  'event.cri_impeach_002.choice_a': 'Dar testimonio completo y transparente',
  'event.cri_impeach_002.choice_b': 'Invocar privilegio ejecutivo y no declarar',

  'event.cri_impeach_003.title': '¡Hora de la verdad: vota el Congreso!',
  'event.cri_impeach_003.body':
    'La votación final del juicio político es ahora. Todo tu capital político se juega en este momento.',
  'event.cri_impeach_003.choice_a': 'Movilizar las bases en un acto histórico masivo',
  'event.cri_impeach_003.choice_b': 'Aceptar negociación de salida digna',

  // ─── Game over headlines ───────────────────────────────────────────────────
  'gameover.hyperinflation.headline': 'LA REPÚBLICA SE DERRUMBA: La Hiperinflación Devora el País',
  'gameover.popularityCollapse.headline': 'EL PUEBLO ABANDONA AL PRESIDENTE: Fin de un Gobierno Impopular',
  'gameover.socialCollapse.headline': 'COLAPSO TOTAL DEL ORDEN SOCIAL: La República en Estado de Anarquía',
  'gameover.bankrupt.headline': 'BANCARROTA SOBERANA: El País sin Reservas ni Crédito',
  'gameover.impeachment.headline': 'DESTITUCIÓN HISTÓRICA: El Congreso Remueve al Presidente',
  'gameover.term_complete.headline':
    '¡MANDATO COMPLETADO! El Presidente Entrega el Poder con la Frente en Alto',

  // ─── Character cards ───────────────────────────────────────────────────────
  'event.char_min_001.title': 'Caputo pide audiencia',
  'event.char_min_001.body':
    'Luis Caputo, el ministro de economía, apareció en tu despacho. "Los mercados van a reaccionar positivamente si hacemos esto bien", te dijo.',
  'event.char_min_001.choice_a': 'Escuchar su propuesta de ajuste',
  'event.char_min_001.choice_b': 'Pedirle que presente todo por escrito',

  'event.char_min_002.title': 'Caputo insiste con el ajuste',
  'event.char_min_002.body':
    'El ministro Caputo volvió con el plan actualizado. "Si no ajustamos ahora, los mercados nos van a castigar durísimo", advirtió.',
  'event.char_min_002.choice_a': 'Aprobar su plan de ajuste completo',
  'event.char_min_002.choice_b': 'Rechazar y exigir alternativa expansiva',

  'event.char_min_003.title': 'Caputo: renuncio o ajustan',
  'event.char_min_003.body':
    'El ministro está al límite. "Sin respaldo político, es imposible. O me apoyan o busquen otro ministro", disparó Caputo.',
  'event.char_min_003.choice_a': 'Apoyar al ministro y aplicar el plan',
  'event.char_min_003.choice_b': 'Aceptar la renuncia y nombrar reemplazo',

  'event.char_sind_001.title': 'Moyano quiere reunión',
  'event.char_sind_001.body':
    'Pablo Moyano, el líder de Camioneros y figura clave del sindicalismo, pidió audiencia. "Sin acuerdo, hay paro. Así de simple."',
  'event.char_sind_001.choice_a': 'Recibirlo y escuchar sus demandas',
  'event.char_sind_001.choice_b': 'Derivarlo al ministerio de trabajo',

  'event.char_sind_002.title': 'Moyano amenaza con paro total',
  'event.char_sind_002.body':
    'Moyano no olvidó la última reunión. "Me prometieron algo y no cumplieron. Sin acuerdo, hay paro. Y este paro va a doler."',
  'event.char_sind_002.choice_a': 'Negociar para evitar el paro',
  'event.char_sind_002.choice_b': 'Llamar su bluff y esperar la huelga',

  'event.char_sind_003.title': 'Moyano define su posición',
  'event.char_sind_003.body':
    'La relación con Pablo Moyano llegó a un punto de quiebre. Con los camiones parados, la economía sangra. El tono del líder sindical es duro.',
  'event.char_sind_003.choice_a': 'Buscar su apoyo con concesiones concretas',
  'event.char_sind_003.choice_b': 'Confrontarlo y apostar a la opinión pública',

  'event.char_per_001.title': 'Cristina Pérez pide entrevista',
  'event.char_per_001.body':
    'Cristina Pérez, conductora de Telefe Noticias, quiere una entrevista exclusiva. Sus preguntas con cifras concretas no tienen piedad.',
  'event.char_per_001.choice_a': 'Dar la entrevista y manejar los temas',
  'event.char_per_001.choice_b': 'Negarse y enviar al vocero oficial',

  'event.char_per_002.title': 'Cristina Pérez publica su nota',
  'event.char_per_002.body':
    'La periodista sacó una investigación que sacude al gobierno. "Los datos que tengo son contundentes", dijo antes de publicar.',
  'event.char_per_002.choice_a': 'Responder con comunicado oficial inmediato',
  'event.char_per_002.choice_b': 'Ignorar y dejar que el ciclo de noticias pase',

  'event.char_per_003.title': 'Pérez: columna que puede hundir',
  'event.char_per_003.body':
    'Cristina Pérez está por publicar una columna de opinión. Si la relación fue buena, el tono será moderado. Si no, habrá fuego.',
  'event.char_per_003.choice_a': 'Intentar hablar con ella antes de la publicación',
  'event.char_per_003.choice_b': 'Dejar que publique y responder en vivo',

  'event.char_emb_001.title': 'Kristalina pide reunión urgente',
  'event.char_emb_001.body':
    'Kristalina Georgieva, directora del FMI, solicitó una reunión. Sus palabras son corteses, pero las condiciones que trae son de hierro.',
  'event.char_emb_001.choice_a': 'Recibirla hoy y conocer su mensaje',
  'event.char_emb_001.choice_b': 'Posponer la cita para ganar tiempo',

  'event.char_emb_002.title': 'Kristalina presiona por reformas',
  'event.char_emb_002.body':
    'La directora del Fondo recuerda bien la última reunión. Esta vez llegó con una oferta concreta: "The program requires structural reforms." (Las reformas estructurales son innegociables.)',
  'event.char_emb_002.choice_a': 'Aceptar el acuerdo propuesto',
  'event.char_emb_002.choice_b': 'Rechazar y renegociar los términos',

  'event.char_emb_003.title': 'Kristalina: última oportunidad',
  'event.char_emb_003.body':
    'La relación con el FMI llegó a un punto crítico. "This is our final offer. Take it or face the consequences." Sin el acuerdo, el default es inevitable.',
  'event.char_emb_003.choice_a': 'Aceptar la oferta final y cerrar el acuerdo',
  'event.char_emb_003.choice_b': 'Rechazar y asumir las consecuencias',

  'event.char_gob_001.title': 'Kicillof pide coparticipación',
  'event.char_gob_001.body':
    'El gobernador Axel Kicillof llegó a la Casa Rosada. "El ajuste lo pagan los que menos tienen. Buenos Aires necesita fondos para sostener los servicios."',
  'event.char_gob_001.choice_a': 'Dar los fondos y ganar apoyo provincial',
  'event.char_gob_001.choice_b': 'Rechazar y mantener la disciplina fiscal',

  'event.char_gob_002.title': 'Kicillof amenaza con bloqueo',
  'event.char_gob_002.body':
    'Kicillof no olvidó lo que pasó la última vez. "No voy a avalar políticas que empobrece a la gente. Buenos Aires tiene poder de veto legislativo."',
  'event.char_gob_002.choice_a': 'Negociar para evitar el bloqueo legislativo',
  'event.char_gob_002.choice_b': 'Confrontarlo y apelar a la opinión pública',

  'event.char_gob_003.title': 'Kicillof vota el juicio político',
  'event.char_gob_003.body':
    'La relación con el gobernador de Buenos Aires definirá si apoya o se opone al proceso de juicio político. El peronismo bonaerense pesa.',
  'event.char_gob_003.choice_a': 'Hacer concesiones de último momento para su apoyo',
  'event.char_gob_003.choice_b': 'Asumir su voto en contra y buscar otros aliados',

  // ─── Lifeline cards ────────────────────────────────────────────────────────
  'event.life_pop_001.title': 'Candidato a ídolo popular',
  'event.life_pop_001.body':
    'Un sector de la ciudadanía ofrece organizar un acto masivo de respaldo al gobierno. Es una oportunidad única.',
  'event.life_pop_001.choice_a': 'Convocar el acto y movilizar bases',
  'event.life_pop_001.choice_b': 'Declinar y apuntar a política de resultados',

  'event.life_stab_001.title': 'Propuesta de pacto ciudadano',
  'event.life_stab_001.body':
    'Líderes comunitarios de todo el país proponen un pacto de convivencia social. Es la salida a la crisis.',
  'event.life_stab_001.choice_a': 'Firmar el pacto y apadrinar el proceso',
  'event.life_stab_001.choice_b': 'Dejar que la sociedad civil lo lleve sola',

  'event.life_inf_001.title': 'Plan antiinflacionario de emergencia',
  'event.life_inf_001.body':
    'Un equipo de economistas independientes presentó un plan de shock para frenar los precios esta semana.',
  'event.life_inf_001.choice_a': 'Adoptar el plan antiinflacionario completo',
  'event.life_inf_001.choice_b': 'Aplicar solo las medidas menos dolorosas',

  'event.life_mkt_001.title': 'Inversores ofrecen salvavidas',
  'event.life_mkt_001.body':
    'Un grupo de inversores nacionales y extranjeros propone inyectar capital si el gobierno da señales claras.',
  'event.life_mkt_001.choice_a': 'Dar las señales de estabilidad que piden',
  'event.life_mkt_001.choice_b': 'Rechazar condicionamientos y buscar otra vía',

  'event.life_cur_001.title': 'Banco Central interviene',
  'event.life_cur_001.body':
    'El banco central tiene un plan de emergencia para defender la moneda. Necesita respaldo político.',
  'event.life_cur_001.choice_a': 'Dar respaldo pleno al banco central',
  'event.life_cur_001.choice_b': 'Cuestionar la independencia del banco central',

  'event.life_res_001.title': 'Swap de reservas con aliado',
  'event.life_res_001.body':
    'Un país aliado ofrece un swap de reservas internacionales de emergencia. Las condiciones son razonables.',
  'event.life_res_001.choice_a': 'Aceptar el swap de reservas',
  'event.life_res_001.choice_b': 'Rechazar por independencia financiera',

  // ─── Argentine historical cards ──────────────────────────────────────────
  'event.arg_001.title': 'Tarifazo: pueblo en llamas',
  'event.arg_001.body':
    'Subieron los servicios de golpe y el bolsillo de la gente no aguantó. Las calles se llenaron de bronca en minutos.',
  'event.arg_001.choice_a': 'Revertir las tarifas y absorber el costo',
  'event.arg_001.choice_b': 'Mantener las tarifas y aguantar el chaparrón',
  'event.arg_001.choice_c': 'Segmentar tarifas según ingreso',

  'event.arg_002.title': 'Corralito: bancos cerrados',
  'event.arg_002.body':
    'Congelaron los depósitos bancarios. La gente no puede sacar su plata y la furia es histórica.',
  'event.arg_002.choice_a': 'Mantener el corralito para salvar reservas',
  'event.arg_002.choice_b': 'Liberar los depósitos aunque sangren las reservas',

  'event.arg_003.title': 'Campo no siembra: lockout',
  'event.arg_003.body':
    'Los productores agropecuarios pararon la cosecha. Sin exportaciones, las divisas se evaporan.',
  'event.arg_003.choice_a': 'Ceder a las demandas del campo',
  'event.arg_003.choice_b': 'Confrontar al campo y defender el modelo',

  'event.arg_004.title': 'La grieta: país partido',
  'event.arg_004.body':
    'El país se dividió en dos bandos irreconciliables. Cualquier decisión te gana a unos y te pierde a otros.',
  'event.arg_004.choice_a': 'Ignorar la grieta y gobernar para todos',
  'event.arg_004.choice_b': 'Profundizar la identidad propia del espacio',
  'event.arg_004.choice_c': 'Buscar un acuerdo de unidad nacional',

  'event.arg_005.title': 'Dólar blue explota',
  'event.arg_005.body':
    'La brecha entre el dólar oficial y el paralelo se disparó al 100%. Los ahorristas huyen del peso.',
  'event.arg_005.choice_a': 'Devaluar el oficial para achicar la brecha',
  'event.arg_005.choice_b': 'Usar reservas para frenar el blue',
  'event.arg_005.choice_c': 'Reforzar el cepo cambiario',

  'event.arg_006.title': 'Pacto en la sombra',
  'event.arg_006.body':
    'Se filtró un acuerdo secreto entre el gobierno y la oposición. La ciudadanía exige saber qué se negoció.',
  'event.arg_006.choice_a': 'Blanquear el acuerdo y defender sus puntos',
  'event.arg_006.choice_b': 'Desmentir el acuerdo y distanciarse',

  'event.arg_007.title': 'FMI: última chance',
  'event.arg_007.body':
    'El Fondo Monetario pone condiciones durísimas para un nuevo préstamo. Sin él, el default es inevitable.',
  'event.arg_007.choice_a': 'Aceptar las condiciones y firmar el acuerdo',
  'event.arg_007.choice_b': 'Rechazar el FMI y declarar el default',

  'event.arg_008.title': 'Piquetes tapan la 9 de Julio',
  'event.arg_008.body':
    'Organizaciones sociales cortaron la avenida más ancha del mundo. La ciudad está paralizada.',
  'event.arg_008.choice_a': 'Negociar y desbloquear con subsidios',
  'event.arg_008.choice_b': 'Despejar con fuerzas de seguridad',

  'event.arg_009.title': 'Juicio político en marcha',
  'event.arg_009.body':
    'El Congreso inició formalmente el proceso para destituirte. Tenés tres turnos para resolverlo.',
  'event.arg_009.choice_a': 'Cooperar con el proceso y fortalecer instituciones',
  'event.arg_009.choice_b': 'Resistir el juicio y denunciar golpe blando',

  'event.arg_010.title': 'Elecciones: derrota en las urnas',
  'event.arg_010.body':
    'Las elecciones de medio término fueron un golpe duro. Perdiste bancas y la oposición festeja.',
  'event.arg_010.choice_a': 'Aceptar la derrota y anunciar ajuste de gestión',
  'event.arg_010.choice_b': 'Minimizar los resultados y no ceder terreno',

  'event.arg_011.title': 'Plan Bonex: deuda forzosa',
  'event.arg_011.body':
    'La única salida para no caer es convertir depósitos en bonos a 10 años. Será un escándalo.',
  'event.arg_011.choice_a': 'Lanzar el Plan Bonex y salvar las cuentas',
  'event.arg_011.choice_b': 'Buscar alternativas para no forzar a los ahorristas',

  'event.arg_012.title': 'El Papa visita el país',
  'event.arg_012.body':
    'El Sumo Pontífice aterrizó y el país entero lo recibe con emoción. Una oportunidad única para unir a todos.',
  'event.arg_012.choice_a': 'Organizar recepción oficial masiva con el Papa',
  'event.arg_012.choice_b': 'Respetar el evento como acto religioso y no político',

  'event.arg_013.title': 'La tablita: tipo fijo',
  'event.arg_013.body':
    'El plan propone anclar el tipo de cambio con una tablita de devaluaciones preestablecidas. Estabiliza, pero es frágil.',
  'event.arg_013.choice_a': 'Implementar la tablita y ganar confianza',
  'event.arg_013.choice_b': 'Descartar el plan y flotar el tipo de cambio',

  'event.arg_014.title': 'El gabinete quiere irse',
  'event.arg_014.body':
    'Los ministros más importantes piden la renuncia colectiva. La imagen del helicóptero presidencial aparece en todos los medios.',
  'event.arg_014.choice_a': 'Renunciar y llamar a nuevas elecciones',
  'event.arg_014.choice_b': 'Retener a los ministros y aguantar la tormenta',

  'event.arg_015.title': 'Argentina campeón del mundo',
  'event.arg_015.body':
    'La selección ganó el mundial y el país explotó de alegría. Por unas semanas, la grieta desapareció.',
  'event.arg_015.choice_a': 'Montar un acto oficial y asociarse al festejo',
  'event.arg_015.choice_b': 'Celebrar con perfil bajo y no politizar el logro',

  // ─── Scandal / real-event cards ────────────────────────────────────────────
  'event.scn_001.title': 'El caso Loan: niño desaparecido',
  'event.scn_001.body':
    'Un nene correntino desapareció en una finca. La causa involucra funcionarios, policías y una red que llega hasta la capital.',
  'event.scn_001.choice_a': 'Mandar a la Gendarmería y exigir resultados en 72 horas',
  'event.scn_001.choice_b': 'Derivar a la justicia provincial y no meterse',
  'event.scn_001.choice_c': 'Crear una comisión especial con peritos federales',

  'event.scn_002.title': 'Rugbiers: la calle pide justicia',
  'event.scn_002.body':
    'El crimen de Fernando encendió la indignación popular. Miles de personas en la plaza exigen reformas al Código Penal.',
  'event.scn_002.choice_a': 'Impulsar reforma urgente: cadena perpetua para matamanadas',
  'event.scn_002.choice_b': 'Pedir que la Justicia trabaje sin presión política',

  'event.scn_003.title': 'Libra: el criptoescándalo',
  'event.scn_003.body':
    'Lanzaron una criptomoneda vinculada al gobierno y colapsó en 48 horas. Perdieron la plata miles de pequeños inversores.',
  'event.scn_003.choice_a': 'Desligarse del proyecto: "Fue una iniciativa privada"',
  'event.scn_003.choice_b': 'Investigar formalmente y ordenar auditoría de la SEC local',
  'event.scn_003.choice_c': 'Rescatar inversores con fondos del Tesoro',

  'event.scn_004.title': 'PAMI sin remedios',
  'event.scn_004.body':
    'Los jubilados no encuentran sus medicamentos en la farmacia. PAMI rescindió contratos y los laboratorios dejaron de entregar.',
  'event.scn_004.choice_a': 'Renegociar contratos de emergencia con laboratorios',
  'event.scn_004.choice_b': 'Liberalizar precios y que el mercado resuelva',
  'event.scn_004.choice_c': 'Importar medicamentos genéricos de India y México',

  'event.scn_005.title': 'Fiesta en Olivos: cumpleaños presidencial',
  'event.scn_005.body':
    'Una foto filtrada muestra una fiesta con invitados VIP en la Quinta de Olivos durante el ASPO. La oposición pide la renuncia.',
  'event.scn_005.choice_a': 'Pedir disculpas y pagar la multa',
  'event.scn_005.choice_b': 'Negar la fiesta: "Fue una reunión de trabajo"',
  'event.scn_005.choice_c': 'Reconocer el error y ofrecer donación a hospitales',

  'event.scn_006.title': 'Fiscal muerto: nueva denuncia',
  'event.scn_006.body':
    'Un fiscal de renombre apareció muerto en su departamento horas antes de declarar ante el Senado. Nadie cierra el caso.',
  'event.scn_006.choice_a': 'Crear comisión bicameral con acceso irrestricto a pruebas',
  'event.scn_006.choice_b': 'Dejar que la justicia actúe sin interferencia política',

  'event.scn_007.title': 'Los cuadernos de las coimas',
  'event.scn_007.body':
    'Unos cuadernos con anotaciones de bolsos y madrugadas comprometieron a empresarios y funcionarios de las últimas tres décadas.',
  'event.scn_007.choice_a': 'Abrir causa penal y colaborar con la justicia',
  'event.scn_007.choice_b': 'Forzar desestimación: los cuadernos son falsos',
  'event.scn_007.choice_c': 'Acuerdo de silencio con las empresas involucradas',

  'event.scn_008.title': 'Senadores con sobre',
  'event.scn_008.body':
    'Un video muestra a senadores recibiendo fajos de efectivo antes de una votación clave. El Senado tiene quórum de vergüenza.',
  'event.scn_008.choice_a': 'Defender a los senadores: "Es montaje opositor"',
  'event.scn_008.choice_b': 'Pedir sus renuncias y limpiar el bloque',

  'event.scn_009.title': 'Memorándum: ¿traición o diplomacia?',
  'event.scn_009.body':
    'El acuerdo secreto con Irán por el caso AMIA resurgió en los tribunales. La comunidad judía exige explicaciones.',
  'event.scn_009.choice_a': 'Ratificar el memorándum: "La diplomacia no se juzga"',
  'event.scn_009.choice_b': 'Anularlo y reabrir la causa con fiscales independientes',
  'event.scn_009.choice_c': 'Crear comisión de verdad con veedores internacionales',

  'event.scn_010.title': 'Vacunas VIP en la madrugada',
  'event.scn_010.body':
    'Funcionarios y sus familias se vacunaron antes que los médicos de primera línea. La foto en el vacunatorio se viralizó al instante.',
  'event.scn_010.choice_a': 'Renunciar al funcionario responsable y auditar todo',
  'event.scn_010.choice_b': 'Minimizarlo: "Fue un problema administrativo menor"',

  'event.scn_011.title': 'Reforma previsional: batalla campal',
  'event.scn_011.body':
    'El Congreso votó recortar jubilaciones y la Plaza se incendió. La policía reprimió y hay heridos frente al Palacio Legislativo.',
  'event.scn_011.choice_a': 'Vetar la reforma y convocar al diálogo',
  'event.scn_011.choice_b': 'Promulgar igual: el ajuste es necesario',
  'event.scn_011.choice_c': 'Suspender por 90 días y llamar a mesa técnica',

  'event.scn_012.title': 'Buitres en Nueva York',
  'event.scn_012.body':
    'Un juez neoyorquino falló a favor de los fondos buitre. Si no se paga en 30 días, Argentina entra en default técnico.',
  'event.scn_012.choice_a': 'Pagar el 100% para recuperar el crédito internacional',
  'event.scn_012.choice_b': 'Defaultear y renegociar desde posición de fuerza',

  'event.scn_013.title': 'DEG del FMI: ¿reservas o deuda?',
  'event.scn_013.body':
    'El FMI giró Derechos Especiales de Giro. Hay debate sobre si usarlos para reservas, pagar deuda o financiar programas sociales.',
  'event.scn_013.choice_a': 'Destinar todo a fortalecer reservas del BCRA',
  'event.scn_013.choice_b': 'Pagar vencimientos de deuda para bajar el riesgo país',
  'event.scn_013.choice_c': 'Dividir: 50% reservas, 50% programas de emergencia',

  'event.scn_014.title': 'Ley Bases: sesión histórica',
  'event.scn_014.body':
    'El proyecto de ley ómnibus lleva 800 artículos. Opositores quieren fragmentarlo; el oficialismo pide votación integral urgente.',
  'event.scn_014.choice_a': 'Votar integral: todo o nada',
  'event.scn_014.choice_b': 'Negociar artículo por artículo con la oposición',
  'event.scn_014.choice_c': 'Sacar los 200 artículos más conflictivos y votar el resto',

  'event.scn_015.title': 'DNU: 366 artículos por decreto',
  'event.scn_015.body':
    'El presidente firmó el decreto desregulatorio más largo de la historia. Los gremios y la oposición fueron a la Justicia.',
  'event.scn_015.choice_a': 'Defender el DNU hasta el final: "Es legal y necesario"',
  'event.scn_015.choice_b': 'Retirar los artículos más polémicos y enviarlos al Congreso',

  'event.scn_016.title': 'Banco digital en quiebra',
  'event.scn_016.body':
    'El fintech más grande del país no puede devolver los depósitos. 400.000 ahorristas piden que el Estado garantice sus platas.',
  'event.scn_016.choice_a': 'Rescate estatal: el BCRA garantiza todos los depósitos',
  'event.scn_016.choice_b': 'Dejar caer el banco: que el mercado regule',

  'event.scn_017.title': 'Conflicto en Medio Oriente',
  'event.scn_017.body':
    'Una escalada bélica disparó el precio del petróleo al doble. Argentina tiene que elegir bando en el Consejo de Seguridad.',
  'event.scn_017.choice_a': 'Votar con Occidente y asegurar créditos del FMI',
  'event.scn_017.choice_b': 'Abstenerse y proteger comercio con todos los bloques',
  'event.scn_017.choice_c': 'Mediar como país neutral y ganar visibilidad diplomática',

  'event.scn_018.title': 'Swap con China: yuan o dólar',
  'event.scn_018.body':
    'China ofrece renovar el swap de yuanes por reservas pero exige compras preferentes de manufactura china. Los industriales locales protestan.',
  'event.scn_018.choice_a': 'Aceptar el swap y priorizar las reservas',
  'event.scn_018.choice_b': 'Rechazar el swap y buscar financiamiento en mercados privados',

  'event.scn_019.title': 'Ley: financiamiento universitario',
  'event.scn_019.body':
    'El Congreso aprobó la ley de presupuesto universitario con amplia mayoría. El Ejecutivo tiene 10 días para promulgar o vetar.',
  'event.scn_019.choice_a': 'Promulgar: las universidades necesitan el presupuesto',
  'event.scn_019.choice_b': 'Vetar: el ajuste fiscal no admite excepciones',
  'event.scn_019.choice_c': 'Promulgar parcialmente: aceptar el aumento, rechazar el índice de actualización',

  'event.scn_020.title': 'El dólar se dispara',
  'event.scn_020.body':
    'El tipo de cambio oficial saltó 40% en una semana. Los supermercados empiezan a remarcar y la gente sale a comprar heladeras.',
  'event.scn_020.choice_a': 'Devaluar oficialmente y unificar el mercado cambiario',
  'event.scn_020.choice_b': 'Sostener el tipo de cambio con intervención del BCRA',
  'event.scn_020.choice_c': 'Implementar desdoblamiento cambiario: dólar comercial vs financiero',

  // ─── NEW: choice_c / choice_d for Political cards ─────────────────────────
  'event.pol_001.choice_d': 'Impulsar ley de ética pública de emergencia',
  'event.pol_002.choice_c': 'Decretar incremento salarial escalonado a 90 días',
  'event.pol_002.choice_d': 'Convocar mesa tripartita: gremios, empresas y estado',
  'event.pol_003.choice_c': 'Negociar acuerdo puntual sin compromisos de largo plazo',
  'event.pol_003.choice_d': 'Ofrecer ministerio menor a cambio de apoyo legislativo',
  'event.pol_004.choice_d': 'Convocar referéndum consultivo no vinculante',
  'event.pol_005.choice_c': 'Crear unidad especial de protección a periodistas',
  'event.pol_005.choice_d': 'Asignar recursos federales al caso con escolta al testigo',
  'event.pol_006.choice_c': 'Indexar el salario mínimo a la inflación mensual',
  'event.pol_006.choice_d': 'Crear consejo de remuneraciones tripartito permanente',
  'event.pol_007.choice_c': 'Renovar parte del gabinete y retener a los más importantes',
  'event.pol_007.choice_d': 'Abrir concurso abierto para nuevos funcionarios técnicos',
  'event.pol_008.choice_c': 'Proponer reforma electoral para recuperar votos perdidos',
  'event.pol_008.choice_d': 'Analizar datos y redirigir política hacia los votantes disconformes',
  'event.pol_009.choice_c': 'Presentar reformas en etapas para bajar la resistencia',
  'event.pol_009.choice_d': 'Convocar asamblea legislativa de emergencia con todos los partidos',
  'event.pol_010.choice_c': 'Aceptar el diálogo pero con agenda propia',
  'event.pol_010.choice_d': 'Proponer mediación ciudadana con representantes de la sociedad civil',
  'event.pol_011.choice_c': 'Lanzar créditos hipotecarios blandos a familias sin techo',
  'event.pol_011.choice_d': 'Crear fideicomiso de tierras fiscales para urbanizar',
  'event.pol_012.choice_c': 'Crear comisión técnica mixta para diseñar política energética',
  'event.pol_012.choice_d': 'Presentar proyecto de ley de transición energética al Congreso',
  'event.pol_013.choice_c': 'Crear comisión de investigación independiente de los hechos',
  'event.pol_013.choice_d': 'Anunciar plan de diálogo social con líderes de la protesta',
  'event.pol_014.choice_c': 'Negociar acuerdo puntual sin integrar formalmente',
  'event.pol_014.choice_d': 'Proponer acuerdo programático de puntos concretos',
  'event.pol_015.choice_c': 'Presentar plan de acción ante el Consejo de DDHH de la ONU',
  'event.pol_015.choice_d': 'Contratar relator especial internacional para revisar el sistema',

  // ─── Presidential election arc ───────────────────────────────────────────
  'event.pol_election_campaign.title': 'Campaña electoral',
  'event.pol_election_campaign.body':
    'La elección presidencial se acerca. Las encuestas están apretadas. ¿Cómo va a disputar la reelección?',
  'event.pol_election_campaign.choice_a': 'Campaña de gasto masivo: actos, publicidad y promesas populares',
  'event.pol_election_campaign.choice_b': 'Movilizar la coalición de base con militancia territorial',
  'event.pol_election_campaign.choice_c': 'Campaña mediática: debates televisivos y redes sociales',
  'event.pol_election_campaign.choice_d': 'Plan económico para la reelección: promesas a sectores clave',

  'event.pol_election_result.title': 'Día de la elección',
  'event.pol_election_result.body':
    'Los argentinos fueron a las urnas. Los resultados llegan de todo el país. El futuro del gobierno se define esta noche.',
  'event.pol_election_result.choice_win': 'El gobierno triunfa: el pueblo renueva el mandato',
  'event.pol_election_result.choice_lose': 'Derrota histórica: la oposición gana las elecciones',

  'event.pol_congressional_elections.title': 'Elecciones de medio término',
  'event.pol_congressional_elections.body':
    'Los argentinos van a las urnas para renovar la mitad del Congreso. El resultado puede fortalecer o debilitar el bloque oficialista.',
  'event.pol_congressional_elections.choice_a':
    'Campaña agresiva: el presidente sale a hacer actos en todo el país',
  'event.pol_congressional_elections.choice_b':
    'Acuerdo bipartidista: sumar candidatos moderados de la oposición',
  'event.pol_congressional_elections.choice_c': 'Ignorar la campaña y enfocarse en gestión',
  'event.pol_congressional_elections.choice_d':
    'Promesas populistas: anunciar bonos y aumentos antes de votar',

  // ─── NEW: choice_c / choice_d for Economic cards ──────────────────────────
  'event.eco_001.choice_d': 'Pacto social de precios con cámaras empresariales',
  'event.eco_002.choice_c': 'Negociar condiciones más favorables en 30 días',
  'event.eco_002.choice_d': 'Aceptar inversión con restricciones de giro de utilidades',
  'event.eco_003.choice_c': 'Fusión forzosa con banco más sólido del sistema',
  'event.eco_003.choice_d': 'Garantía de liquidez temporal sin asumir la deuda',
  'event.eco_004.choice_c': 'Impuesto a la riqueza extraordinaria de emergencia',
  'event.eco_004.choice_d': 'Reducir subsidios selectivos y redirigir gasto social',
  'event.eco_005.choice_c': 'Establecer mini devaluación del 2% mensual por 6 meses',
  'event.eco_005.choice_d': 'Acuerdo de swap con bancos regionales para ampliar reservas',
  'event.eco_006.choice_c': 'Aceptar parte del crédito con las condiciones negociadas',
  'event.eco_006.choice_d': 'Contraoferta: condiciones blandas a cambio de menor monto',
  'event.eco_007.choice_c': 'Fondo de capital semilla para startups nacionales',
  'event.eco_007.choice_d': 'Acuerdo público-privado para desarrollo de infraestructura digital',
  'event.eco_008.choice_c': 'Transformar en sociedad anónima mixta con socios privados',
  'event.eco_008.choice_d': 'Auditoría externa y plan de eficiencia de 12 meses',
  'event.eco_009.choice_c': 'Shock parcial: ajuste solo en sector externo',
  'event.eco_009.choice_d': 'Plan de estabilización con ancla cambiaria y salarial',
  'event.eco_010.choice_c': 'Rediseñar el presupuesto con criterio de prioridad social',
  'event.eco_010.choice_d': 'Reforma tributaria progresiva para ampliar la base imponible',
  'event.eco_011.choice_c': 'Ofrecer bono en dólares a tasa alta para retener capitales',
  'event.eco_011.choice_d': 'Acuerdo con el FMI para respaldar la moneda con reservas externas',
  'event.eco_012.choice_c': 'Seleccionar obras prioritarias con mayor retorno económico',
  'event.eco_012.choice_d': 'Financiar con asociación público-privada y riesgo compartido',
  'event.eco_013.choice_c': 'Presentar plan de consolidación fiscal creíble en 60 días',
  'event.eco_013.choice_d': 'Acuerdo con bancos locales para refinanciar en moneda local',
  'event.eco_014.choice_c': 'Subsidio focalizado solo para los 4 primeros deciles',
  'event.eco_014.choice_d': 'Tarifa social diferenciada y aumento gradual para el resto',
  'event.eco_015.choice_c': 'Canje voluntario de bonos a mayor plazo con quita mínima',
  'event.eco_015.choice_d': 'Default selectivo: pagar a tenedores locales, defaultear a externos',

  // ─── NEW: choice_c / choice_d for Social cards ────────────────────────────
  'event.soc_001.choice_d': 'Crear consejo económico social permanente con sociedad civil',
  'event.soc_002.choice_c': 'Aumentos escalonados: 10% ahora, 15% en 6 meses',
  'event.soc_002.choice_d': 'Cláusula gatillo: ajuste automático por inflación mensual',
  'event.soc_003.choice_c': 'Precio máximo de emergencia en 10 productos básicos',
  'event.soc_003.choice_d': 'Acuerdo de abastecimiento con cooperativas agroalimentarias',
  'event.soc_004.choice_c': 'Inversión de emergencia en insumos y equipamiento hospitalario',
  'event.soc_004.choice_d': 'Convenio con clínicas privadas para derivación de urgencias',
  'event.soc_005.choice_c': 'Proponer consejo regulador de medios con mayoría independiente',
  'event.soc_005.choice_d': 'Financiar medios comunitarios sin regular los corporativos',
  'event.soc_006.choice_c': 'Crear agencia federal de inteligencia criminal',
  'event.soc_006.choice_d': 'Programa de reinserción social para jóvenes en riesgo',
  'event.soc_007.choice_c': 'Sistema de cuotas de integración con soporte económico',
  'event.soc_007.choice_d': 'Acuerdo bilateral con países de origen para reducir flujo',
  'event.soc_008.choice_c': 'Fondo de sustentabilidad previsional con aportes patronales extra',
  'event.soc_008.choice_d': 'Reforma mixta: mantener jubilación estatal y agregar pilar privado',
  'event.soc_009.choice_c': 'Crear zona de desarrollo especial para la región con fondos nacionales',
  'event.soc_009.choice_d': 'Referéndum regional de autonomía con garantías constitucionales',
  'event.soc_010.choice_c': 'Rediseñar planes sociales según nuevas realidades demográficas',
  'event.soc_010.choice_d': 'Crear secretaría de planificación demográfica a largo plazo',
  'event.soc_011.choice_c': 'Crear ley de paridad para cargos ejecutivos y judiciales solamente',
  'event.soc_011.choice_d': 'Programa piloto de paridad en municipios y evaluar en 2 años',
  'event.soc_012.choice_c': 'Plan de regularización de títulos con compensación a propietarios',
  'event.soc_012.choice_d': 'Impuesto a la tierra improductiva para financiar compras',
  'event.soc_013.choice_c': 'Incorporar salud mental obligatoria en obras sociales y prepagas',
  'event.soc_013.choice_d': 'Integrar telepsicología en el sistema público de salud',
  'event.soc_014.choice_c': 'Aumentar el presupuesto universitario en un 30% este año',
  'event.soc_014.choice_d': 'Mesa permanente entre el Ejecutivo y el movimiento estudiantil',
  'event.soc_015.choice_c': 'Crédito fiscal a empresas que contraten menores de 25 años',
  'event.soc_015.choice_d': 'Programa de pasantías rentadas en el sector público federal',

  // ─── NEW: choice_c / choice_d for International cards ────────────────────
  'event.int_001.choice_c': 'Negociar con salvaguardas para sectores sensibles',
  'event.int_001.choice_d': 'Acuerdo de libre comercio parcial por 5 años renovable',
  'event.int_002.choice_c': 'Aceptar solo las condiciones de orden técnico, rechazar las políticas',
  'event.int_002.choice_d': 'Solicitar plazo de 6 meses para revisar el paquete completo',
  'event.int_003.choice_c': 'Retiro de fuerzas de la zona y propuesta de zona desmilitarizada',
  'event.int_003.choice_d': 'Canal diplomático directo entre cancilleres sin mediadores',
  'event.int_004.choice_c': 'Participar solo como observador sin comprometer reservas',
  'event.int_004.choice_d': 'Proponer mecanismo voluntario de coordinación cambiaria',
  'event.int_005.choice_c': 'Compromisos graduales con metas revisables cada 2 años',
  'event.int_005.choice_d': 'Liderar coalición de países en desarrollo por financiamiento climático',
  'event.int_006.choice_c': 'Negociar levantamiento gradual cediendo en puntos menores',
  'event.int_006.choice_d': 'Llevar el caso ante el tribunal de comercio internacional',
  'event.int_007.choice_c': 'Constituir fondo soberano con parte de las divisas ingresadas',
  'event.int_007.choice_d': 'Usar los ingresos para cancelar deuda externa anticipadamente',
  'event.int_008.choice_c': 'Combinar agenda económica y agenda de derechos humanos',
  'event.int_008.choice_d': 'Firmar declaración conjunta de valores democráticos',
  'event.int_009.choice_c': 'Subir encaje bancario para drenar pesos del circuito',
  'event.int_009.choice_d': 'Emitir bono en dólares para absorber la demanda especulativa',
  'event.int_010.choice_c': 'Crear programa de intercambio de buenas prácticas regionales',
  'event.int_010.choice_d': 'Invitar a observadores internacionales para auditar reformas',
  'event.int_011.choice_c': 'Tomar crédito chino solo para obras de energía renovable',
  'event.int_011.choice_d': 'Negociar obras específicas con consorcio sino-argentino',
  'event.int_012.choice_c': 'Apoyar integración en áreas concretas: infraestructura y salud',
  'event.int_012.choice_d': 'Propuesta de unión aduanera con mantenimiento de monedas nacionales',
  'event.int_013.choice_c': 'Acuerdo de cooperación con supervisión parlamentaria local',
  'event.int_013.choice_d': 'Operación conjunta en la frontera bajo comando nacional exclusivo',
  'event.int_014.choice_c': 'Arbitraje internacional en La Haya para resolver la disputa',
  'event.int_014.choice_d': 'Acuerdo transitorio de libre paso con garantías económicas',
  'event.int_015.choice_c': 'Dividir los fondos entre infraestructura y programas sociales',
  'event.int_015.choice_d': 'Crear fondo regional común administrado multilateralmente',

  // ─── NEW: choice_c / choice_d for Argentina cards ─────────────────────────
  'event.arg_001.choice_d': 'Congelar tarifas 6 meses y rediscutir con los prestadores',
  'event.arg_002.choice_c': 'Liberar depósitos en cuotas durante 90 días',
  'event.arg_002.choice_d': 'Convertir depósitos en bonos del Estado a 5 años',
  'event.arg_003.choice_c': 'Reducir retenciones a las exportaciones un 5%',
  'event.arg_003.choice_d': 'Crear mesa de negociación intersectorial campo-gobierno',
  'event.arg_004.choice_d': 'Convocar consejo de sabios multisectorial para consensos',
  'event.arg_005.choice_d': 'Permitir el dólar ahorro con cupo mensual ampliado',
  'event.arg_006.choice_c': 'Revelar los puntos principales y guardar los detalles sensibles',
  'event.arg_006.choice_d': 'Publicar el acuerdo completo con nota técnica explicativa',
  'event.arg_007.choice_c': 'Aceptar condiciones del FMI pero negociar plazos más largos',
  'event.arg_007.choice_d': 'Pedir revisión del acuerdo vigente antes de nuevo desembolso',
  'event.arg_008.choice_c': 'Negociar en persona con los referentes de cada organización',
  'event.arg_008.choice_d': 'Proponer plan de inclusión laboral a cambio de destrabar calles',
  'event.arg_009.choice_c': 'Buscar acuerdo con parte de la oposición para archivarlo',
  'event.arg_009.choice_d': 'Apelar ante la Corte Suprema por inconstitucionalidad del proceso',
  'event.arg_010.choice_c': 'Renovar equipo de gestión con caras nuevas y frescas',
  'event.arg_010.choice_d': 'Lanzar consulta popular sobre las prioridades del gobierno',
  'event.arg_011.choice_c': 'Reprogramar bonos a 5 años con cupón atado al PIB',
  'event.arg_011.choice_d': 'Negociar canje voluntario con descuento de capital del 20%',
  'event.arg_012.choice_c': 'Solicitar mensaje presidencial del Papa sobre la situación nacional',
  'event.arg_012.choice_d': 'Facilitar agenda del Papa pero sin presencia oficial del gobierno',
  'event.arg_013.choice_c': 'Tablita con bandas de fluctuación del 2% mensual',
  'event.arg_013.choice_d': 'Ancla cambiaria respaldada por acuerdo con el FMI',
  'event.arg_014.choice_c': 'Aceptar renuncias parciales y reestructurar el gabinete',
  'event.arg_014.choice_d': 'Nombrar un jefe de gabinete de consenso y delegar poder',
  'event.arg_015.choice_c': 'Organizar desfile cívico-deportivo con agenda social',
  'event.arg_015.choice_d': 'Asociarse con la AFA en iniciativas sociales aprovechando la euforia',

  // ─── NEW: choice_c / choice_d for Character cards ─────────────────────────
  'event.char_min_001.choice_c': 'Pedirle un informe detallado antes de decidir',
  'event.char_min_001.choice_d': 'Presentar la propuesta al gabinete completo para deliberar',
  'event.char_min_002.choice_c': 'Implementar las reformas de forma gradual en 6 meses',
  'event.char_min_002.choice_d': 'Buscar consenso con los sindicatos antes de avanzar',
  'event.char_min_003.choice_c': 'Pedirle que presente la renuncia con efectos diferidos',
  'event.char_min_003.choice_d': 'Mantenerlo bajo supervisión directa del jefe de gabinete',
  'event.char_sind_001.choice_c': 'Ofrecer aumento por decreto del 8% inmediato',
  'event.char_sind_001.choice_d': 'Convocar mesa de negociación tripartita esta semana',
  'event.char_sind_002.choice_c': 'Proponer aumentos escalonados en tres cuotas',
  'event.char_sind_002.choice_d': 'Solicitar mediación del ministerio de trabajo formal',
  'event.char_sind_003.choice_c': 'Firmar acuerdo con cláusula gatillo por inflación',
  'event.char_sind_003.choice_d': 'Proponer participación sindical en directorio de empresas',
  'event.char_per_001.choice_c': 'Dar un off the record a cambio de postergar la nota',
  'event.char_per_001.choice_d': 'Enviar vocero con datos verificados y agenda propuesta',
  'event.char_per_002.choice_c': 'Filtrar datos selectivos para desviar el enfoque de la nota',
  'event.char_per_002.choice_d': 'Publicar comunicado oficial anticipado con los datos clave',
  'event.char_per_003.choice_c': 'Negociar con el director del medio antes de la publicación',
  'event.char_per_003.choice_d': 'Convocar conferencia de prensa para contrarrestar la columna',
  'event.char_emb_001.choice_c': 'Solicitar reunión multilateral con MERCOSUR incluido',
  'event.char_emb_001.choice_d': 'Aceptar el encuentro pero con agenda propia pactada',
  'event.char_emb_002.choice_c': 'Pedir plazo de 30 días para revisar los términos técnicos',
  'event.char_emb_002.choice_d': 'Aceptar solo el módulo de inversión, no el de deuda',
  'event.char_emb_003.choice_c': 'Cerrar acuerdo parcial con cláusula de revisión anual',
  'event.char_emb_003.choice_d': 'Invitar al FMI a supervisar el acuerdo como garantía externa',
  'event.char_gob_001.choice_c': 'Ofrecer coparticipación adicional como señal de buena voluntad',
  'event.char_gob_001.choice_d': 'Negociar acuerdo bilateral específico para la provincia',
  'event.char_gob_002.choice_c': 'Ofrecer fondos de obra pública a cambio del apoyo legislativo',
  'event.char_gob_002.choice_d': 'Proponer reforma de coparticipación a mediano plazo',
  'event.char_gob_003.choice_c': 'Compartir crédito político en acto conjunto en Buenos Aires',
  'event.char_gob_003.choice_d': 'Nombrar a un allegado del gobernador en el gabinete nacional',

  // ─── NEW: choice_c / choice_d for Lifeline cards ──────────────────────────
  'event.life_pop_001.choice_c': 'Organizar serie de visitas a provincias con agenda social',
  'event.life_pop_001.choice_d': 'Impulsar campaña de comunicación de logros de gestión',
  'event.life_stab_001.choice_c': 'Crear red de mediadores comunitarios en 50 ciudades',
  'event.life_stab_001.choice_d': 'Lanzar plan de cohesión social con organizaciones de base',
  'event.life_inf_001.choice_c': 'Aplicar el plan en etapas priorizando canasta básica',
  'event.life_inf_001.choice_d': 'Adoptar metas de inflación con banco central independiente',
  'event.life_mkt_001.choice_c': 'Crear zona de libre comercio para inversiones tecnológicas',
  'event.life_mkt_001.choice_d': 'Firmar acuerdo de estabilidad fiscal por 5 años para inversores',
  'event.life_cur_001.choice_c': 'Intervenir en el mercado comprando pesos con reservas',
  'event.life_cur_001.choice_d': 'Acuerdo de swap con banco regional para reforzar la paridad',
  'event.life_res_001.choice_c': 'Aceptar solo la mitad del swap para no comprometer soberanía',
  'event.life_res_001.choice_d': 'Usar el swap para cancelar deuda de corto plazo y liberar caja',

  // ─── NEW: choice_d for Scandal cards (3-choice → 4-choice) ───────────────
  'event.scn_001.choice_d': 'Crear comisión bicameral especial de investigación federal',
  'event.scn_003.choice_d': 'Proponer regulación cripto de emergencia ante el Congreso',
  'event.scn_004.choice_d': 'Auditoría externa internacional del PAMI con OCDE',
  'event.scn_005.choice_d': 'Crear protocolo presidencial público para eventos durante restricciones',
  'event.scn_007.choice_d': 'Crear oficina anticorrupción con poderes investigativos ampliados',
  'event.scn_009.choice_d': 'Llevar el caso ante la Corte Internacional de Justicia',
  'event.scn_011.choice_d': 'Actualizaciones previsionales escalonadas con fondo específico',
  'event.scn_013.choice_d': 'Canjear solo el 50% de los DEGs para no comprometer reservas',
  'event.scn_014.choice_d': 'Promulgar solo los artículos de reforma laboral y retener el resto',
  'event.scn_017.choice_d': 'Ofrecer fuerza de paz argentina ante la ONU',
  'event.scn_019.choice_d': 'Promulgar con observaciones y proponer fuente de financiamiento',
  'event.scn_020.choice_d': 'Implementar control de cambios transitorio por 90 días',

  // ─── NEW: choice_c / choice_d for 2-choice Scandal cards ─────────────────
  'event.scn_002.choice_c': 'Pedir al Congreso una reforma del Código Penal Juvenil',
  'event.scn_002.choice_d': 'Aceptar el caso como tragedia sin hacer política del dolor',
  'event.scn_006.choice_c': 'Crear comisión parlamentaria bicameral de investigación',
  'event.scn_006.choice_d': 'Esperar resultado de la autopsia antes de pronunciarse',
  'event.scn_008.choice_c': 'Pedir suspensión de los senadores filmados hasta el juicio',
  'event.scn_008.choice_d': 'Impulsar ley de declaración patrimonial en tiempo real',
  'event.scn_010.choice_c': 'Crear comité de ética con integrantes de la sociedad civil',
  'event.scn_010.choice_d': 'Minimizar el impacto con discurso de logros de la vacunación',
  'event.scn_012.choice_c': 'Negociar acuerdo parcial con los fondos más moderados',
  'event.scn_012.choice_d': 'Llevar el caso a la Corte Internacional de Comercio',
  'event.scn_015.choice_c': 'Renegociar artículos clave con la oposición en 30 días',
  'event.scn_015.choice_d': 'Convocar referéndum consultivo sobre los puntos más polémicos',
  'event.scn_016.choice_c': 'Crear garantía de depósitos con fondo de emergencia del BCRA',
  'event.scn_016.choice_d': 'Seguro de depósito obligatorio para todos los fintechs',
  'event.scn_018.choice_c': 'Negociar el swap con condiciones más favorables a 30 días',
  'event.scn_018.choice_d': 'Aceptar el swap pero diversificar socios comerciales en paralelo',

  // ─── NEW: choice_c / choice_d for Crisis cards ────────────────────────────
  'event.cri_debt_001.choice_c': 'Reestructuración en cuotas negociadas con los acreedores',
  'event.cri_debt_001.choice_d': 'Acuerdo stand-by con el FMI para señal de mercado inmediata',
  'event.cri_debt_002.choice_c': 'Venta de activos estatales no estratégicos en paquete',
  'event.cri_debt_002.choice_d': 'Swap de deuda en pesos a plazos más largos con quita',
  'event.cri_debt_003.choice_c': 'Reforma fiscal de emergencia con superávit primario forzoso',
  'event.cri_debt_003.choice_d': 'Default selectivo: pagar locales, renegociar con externos',
  'event.cri_hyper_001.choice_c': 'Dolarización parcial: libre circulación de ambas monedas',
  'event.cri_hyper_001.choice_d': 'Controles de precios de emergencia en 20 productos básicos',
  'event.cri_hyper_002.choice_c': 'Encaje obligatorio del 30% para frenar la emisión bancaria',
  'event.cri_hyper_002.choice_d': 'Tipo de cambio fijo por decreto con reservas de respaldo',
  'event.cri_hyper_003.choice_c': 'Superávit primario obligatorio por ley de urgencia nacional',
  'event.cri_hyper_003.choice_d': 'Megacanje de deuda con ancla cambiaria garantizada por FMI',
  'event.cri_social_001.choice_c': 'Transferencias directas de emergencia a 2 millones de familias',
  'event.cri_social_001.choice_d': 'Negociación directa con líderes comunitarios en 72 horas',
  'event.cri_social_002.choice_c': 'Mesa de diálogo nacional de emergencia con todos los sectores',
  'event.cri_social_002.choice_d': 'Decreto de estado de emergencia social con agenda de 90 días',
  'event.cri_social_003.choice_c': 'Plan masivo de empleo de emergencia público-privado',
  'event.cri_social_003.choice_d': 'Convocar al Episcopado como mediador neutral',
  'event.cri_legis_001.choice_c': 'Convocar elecciones legislativas anticipadas',
  'event.cri_legis_001.choice_d': 'Referéndum popular sobre la agenda legislativa prioritaria',
  'event.cri_legis_002.choice_c': 'Acuerdo transversal de mínimos legislativos con todos los bloques',
  'event.cri_legis_002.choice_d': 'Decretos de necesidad y urgencia masivos sin el Congreso',
  'event.cri_legis_003.choice_c': 'Proponer nueva coalición de gobierno ampliada',
  'event.cri_legis_003.choice_d': 'Comité ejecutivo de emergencia multipartidario de 6 meses',
  'event.cri_impeach_001.choice_c': 'Cadena nacional con contrargumentos y testimonios de aliados',
  'event.cri_impeach_001.choice_d': 'Campaña masiva en redes sociales para presionar legisladores',
  'event.cri_impeach_002.choice_c': 'Comunicado conjunto con todos los gobernadores del oficialismo',
  'event.cri_impeach_002.choice_d': 'Convocar marcha de apoyo popular en Plaza de Mayo',
  'event.cri_impeach_003.choice_c': 'Movilización de las bases electorales en acto histórico',
  'event.cri_impeach_003.choice_d': 'Acuerdo político de transición con la oposición moderada',

  // ─── Law cards (congressional minigame) ────────────────────────────────────
  'event.law_001.title': 'Ley Ómnibus: la madre de todas las batallas',
  'event.law_001.body':
    'El paquete de reformas estructurales más ambicioso desde la convertibilidad. Privatizaciones, desregulación, reforma electoral y laboral en un solo texto. La oposición lo llama "el manotazo del Estado". Las cámaras empresariales juntan las manos.',
  'event.law_001.choice_a': 'Ley Ómnibus aprobada en sesión histórica',
  'event.law_001.choice_b': 'Ley Ómnibus rechazada — el gobierno pierde su proyecto estrella',
  'event.law_001.choice_c': 'DNU: el Ejecutivo promulga la Ley Ómnibus por decreto',

  'event.law_002.title': 'Desregulación económica: el fin de las trabas',
  'event.law_002.body':
    'Elimina 300 regulaciones económicas, libera el mercado de cambios y permite contratos de trabajo por plataformas. El FMI celebra desde Washington. La CGT convoca a paro general para el miércoles.',
  'event.law_002.choice_a': 'Ley de desregulación aprobada',
  'event.law_002.choice_b': 'Ley rechazada — los mercados reaccionan mal',
  'event.law_002.choice_c': 'DNU de desregulación económica de emergencia',

  'event.law_003.title': 'Financiamiento universitario: las universidades esperan',
  'event.law_003.body':
    'Aumento del 120% en el presupuesto universitario, indexado trimestralmente a la inflación. Rectores y estudiantes acampan frente al Congreso. La economía fiscal no da para más, pero la presión social es enorme.',
  'event.law_003.choice_a': 'Ley de financiamiento universitario aprobada',
  'event.law_003.choice_b': 'Ley rechazada — las universidades anuncian paro indefinido',
  'event.law_003.choice_c': 'Decreto de emergencia universitaria sin partida presupuestaria',

  'event.law_004.title': 'Presupuesto nacional: sin ley no hay Estado',
  'event.law_004.body':
    'La ley más importante del año legislativo. Sin presupuesto aprobado, el gobierno opera con la ley del año anterior y pierde discrecionalidad sobre el gasto. Las partidas sociales, la deuda y la obra pública están en juego.',
  'event.law_004.choice_a': 'Presupuesto nacional aprobado',
  'event.law_004.choice_b': 'Presupuesto rechazado — se prorroga el del año anterior',
  'event.law_004.choice_c': 'DNU de prórroga presupuestaria extraordinaria',

  'event.law_005.title': 'Reforma previsional: las jubilaciones en debate',
  'event.law_005.body':
    'Ajusta la fórmula jubilatoria al índice fiscal en lugar del de inflación. Los jubilados perderán poder adquisitivo a corto plazo, pero el sistema previsional gana sostenibilidad estructural. Plaza de Mayo hierve.',
  'event.law_005.choice_a': 'Reforma previsional aprobada',
  'event.law_005.choice_b': 'Reforma rechazada — el déficit previsional continúa',
  'event.law_005.choice_c': 'Decreto de emergencia previsional — máxima tensión social',

  'event.law_006.title': 'Transición energética: el futuro o el petróleo',
  'event.law_006.body':
    'Marco regulatorio para energías renovables con metas al 2035. Incentivos fiscales para solar, eólico y litio. Las empresas de hidrocarburos presionan en los pasillos del Congreso con sus propios lobbistas.',
  'event.law_006.choice_a': 'Ley de transición energética aprobada',
  'event.law_006.choice_b': 'Ley rechazada — el lobby energético celebra',
  'event.law_006.choice_c': 'Decreto de política energética nacional',

  'event.law_007.title': 'Reforma laboral: flexibilizar o no flexibilizar',
  'event.law_007.body':
    'Flexibiliza contratos, reduce indemnizaciones y legaliza el trabajo por plataformas. El FMI lo exige. La CGT declara paro general de 48 horas. Los industriales quieren la reforma; los sindicatos amenazan con la calle.',
  'event.law_007.choice_a': 'Reforma laboral aprobada',
  'event.law_007.choice_b': 'Reforma rechazada — el gobierno cede a los sindicatos',
  'event.law_007.choice_c': 'Decreto de emergencia laboral',

  'event.law_008.title': 'Ley de seguridad: piquetes versus república',
  'event.law_008.body':
    'Faculta a las fuerzas federales para despejar cortes de rutas en menos de 2 horas. La izquierda la llama "ley gatillo fácil". La oposición moderada duda. Las cámaras de comercio la piden a gritos desde hace meses.',
  'event.law_008.choice_a': 'Ley de seguridad pública aprobada',
  'event.law_008.choice_b': 'Ley rechazada — los piquetes continúan impunes',
  'event.law_008.choice_c': 'Protocolo antipiquetes por decreto de necesidad y urgencia',

  // ─── Sesiones legislativas obligatorias (cada 4 turnos) ──────────────────────
  'event.session_law_001.title': 'Sesión legislativa: ley de presupuesto',
  'event.session_law_001.body':
    'El Congreso debate el Presupuesto Nacional. Sin un acuerdo parlamentario el gasto público se dispara. La oposición exige partidas para sus provincias. El momento de la negociación ha llegado.',
  'event.session_law_001.choice_a': 'Presupuesto aprobado — el déficit se reduce con disciplina fiscal',
  'event.session_law_001.choice_b': 'Presupuesto rechazado — el gobierno pierde credibilidad fiscal',
  'event.session_law_001.choice_c': 'DNU: el Ejecutivo promulga el presupuesto por decreto',

  'event.session_law_002.title': 'Sesión legislativa: Ley Bases',
  'event.session_law_002.body':
    'La ambiciosa reforma estructural que promete desregular la economía y atraer inversiones. El sindicalismo la rechaza. Los mercados la esperan. El voto independiente es clave.',
  'event.session_law_002.choice_a': 'Ley Bases aprobada — los mercados celebran, la estabilidad sufre',
  'event.session_law_002.choice_b': 'Ley Bases rechazada — los mercados se desploman',
  'event.session_law_002.choice_c': 'DNU: Ley Bases por decreto, con costo político alto',

  'event.session_law_003.title': 'Sesión legislativa: reforma jubilatoria',
  'event.session_law_003.body':
    'El Congreso debate la actualización de haberes jubilatorios. Los adultos mayores llenan la Plaza de Mayo. El FMI observa. El gasto previsional ya representa el 12% del PBI.',
  'event.session_law_003.choice_a': 'Reforma aprobada — los jubilados recuperan poder adquisitivo',
  'event.session_law_003.choice_b': 'Reforma rechazada — los jubilados marchan contra el gobierno',
  'event.session_law_003.choice_c': 'DNU: actualización de haberes por decreto presidencial',

  'event.session_law_004.title': 'Sesión legislativa: financiamiento universitario',
  'event.session_law_004.body':
    'Las universidades públicas reclaman partidas para salarios y funcionamiento. Los estudiantes acampan frente al Congreso. En juego: la estabilidad social y el capital humano del país.',
  'event.session_law_004.choice_a': 'Ley aprobada — las universidades reciben su presupuesto',
  'event.session_law_004.choice_b': 'Ley rechazada — movilización estudiantil generalizada',
  'event.session_law_004.choice_c': 'DNU: financiamiento universitario por decreto, con tensión política',

  'event.session_law_005.title': 'Sesión legislativa: ratificación de DNU',
  'event.session_law_005.body':
    'El Congreso debate si ratificar los decretos de necesidad y urgencia emitidos por el Ejecutivo. Ratificarlos consolida el poder presidencial; rechazarlos reduciría la gobernabilidad.',
  'event.session_law_005.choice_a': 'Ratificación aprobada en sesión reñida — los decretos quedan firmes',
  'event.session_law_005.choice_b': 'Congreso rechaza los decretos — crisis constitucional',
  'event.session_law_005.choice_c': 'El Ejecutivo emite nuevos decretos antes que el Congreso vote',

  // ─── 10 nuevas cartas de evento ────────────────────────────────────────────
  'event.new_001.title': 'Sequía histórica en la Pampa',
  'event.new_001.body':
    'La peor sequía en 60 años arrasa con la cosecha de soja y maíz. Las exportaciones agropecuarias caen un 35%. El BCRA ve evaporarse las reservas. El campo exige medidas urgentes.',
  'event.new_001.choice_a': 'Plan de emergencia agropecuaria con créditos blandos',
  'event.new_001.choice_b': 'Reducir retenciones temporalmente para incentivar liquidación',
  'event.new_001.choice_c': 'Declarar emergencia nacional y solicitar crédito al FMI',
  'event.new_001.choice_d': 'No intervenir — el mercado se ajustará solo',

  'event.new_002.title': 'Apagón masivo: la luz se va',
  'event.new_002.body':
    'Un fallo en el sistema de transmisión eléctrica deja sin luz a 12 provincias durante 18 horas. Los hospitales funcionan con generadores. El ánimo ciudadano cae en picada. Edenor y Edesur apuntan al Estado.',
  'event.new_002.choice_a': 'Intervenir Edenor y Edesur temporalmente',
  'event.new_002.choice_b': 'Declarar estado de emergencia energética',
  'event.new_002.choice_c': 'Convocar a licitación urgente de generación privada',
  'event.new_002.choice_d': 'Investigar el origen político del sabotaje',

  'event.new_003.title': 'Ciberataque al Banco Central',
  'event.new_003.body':
    'Hackers atacan los servidores del BCRA. El sistema de pagos colapsa por 6 horas. Se filtran datos de reservas internacionales. Los mercados desconfían. La inteligencia señala a grupos extranjeros.',
  'event.new_003.choice_a': 'Respuesta técnica discreta y sin declaraciones',
  'event.new_003.choice_b': 'Declarar el ataque un acto de guerra económica y denunciarlo internacionalmente',
  'event.new_003.choice_c': 'Contratar empresa israelí de ciberseguridad',
  'event.new_003.choice_d': 'Crear una Agencia Nacional de Ciberseguridad Financiera',

  'event.new_004.title': 'Escándalo de espionaje interno',
  'event.new_004.body':
    'La AFI espiaba a jueces, periodistas y dirigentes opositores. Un ex agente filtró los datos a la prensa. El escándalo sacude al gobierno. La oposición pide la intervención del organismo.',
  'event.new_004.choice_a': 'Desplazar al director y abrir una auditoría',
  'event.new_004.choice_b': 'Defender la operación como acción legítima de inteligencia',
  'event.new_004.choice_c': 'Disolver la AFI y crear un nuevo organismo',
  'event.new_004.choice_d': 'Guardar silencio y esperar que el ciclo mediático pase',

  'event.new_005.title': 'Litio: el oro blanco despierta',
  'event.new_005.body':
    'Una empresa multinacional ofrece una inversión récord de U$D 8.000 millones en litio en el NOA. Jujuy y Salta presionan para avanzar. Los ambientalistas y comunidades indígenas bloquean el acceso.',
  'event.new_005.choice_a': 'Aprobar la inversión con protocolo ambiental mínimo',
  'event.new_005.choice_b': 'Negociar con las comunidades antes de avanzar',
  'event.new_005.choice_c': 'Estatizar el yacimiento y operarlo con CONICET',
  'event.new_005.choice_d': 'Posponer la decisión hasta las próximas elecciones',

  'event.new_006.title': 'Cumbre del G20 en Buenos Aires',
  'event.new_006.body':
    'Argentina presidirá el G20. Una oportunidad única para mostrar imagen al mundo y atraer inversiones. Pero los movimientos sociales amenazan con protestas masivas durante la cumbre.',
  'event.new_006.choice_a': 'Cumbre exitosa: mostrar estabilidad y reformas',
  'event.new_006.choice_b': 'Priorizar la seguridad con fuerte presencia policial',
  'event.new_006.choice_c': 'Dialogar con movimientos sociales para evitar choques',
  'event.new_006.choice_d': 'Usar la cumbre para cerrar acuerdos bilaterales de urgencia',

  'event.new_007.title': 'Huelga de transportistas',
  'event.new_007.body':
    'Los sindicatos del transporte de carga declaran huelga indefinida por aumentos salariales. Las góndolas vacían. Las exportaciones se frenan en puertos. El interior del país queda incomunicado.',
  'event.new_007.choice_a': 'Negociar un aumento del 30% y bono extraordinario',
  'event.new_007.choice_b': 'Declarar el servicio como esencial y ordenar vuelta al trabajo',
  'event.new_007.choice_c': 'Activar las fuerzas militares para garantizar el transporte',
  'event.new_007.choice_d': 'Mediar con el sector empresarial para que absorba los costos',

  'event.new_008.title': 'Crisis de vivienda en CABA',
  'event.new_008.body':
    'El precio del alquiler en CABA subió 280% en un año. Familias de clase media acampan frente al Ministerio. La toma de tierras en la periferia creció un 60%. El déficit habitacional supera el millón de unidades.',
  'event.new_008.choice_a': 'Relanzar el plan ProCreAr con líneas subsidiadas',
  'event.new_008.choice_b': 'Regular precios de alquiler por decreto',
  'event.new_008.choice_c': 'Construir 50.000 viviendas de emergencia en 18 meses',
  'event.new_008.choice_d': 'Impulsar reforma de ley de alquileres en el Congreso',

  'event.new_009.title': 'Inteligencia artificial y empleo',
  'event.new_009.body':
    'Un informe del MTSS estima que la IA eliminará 1,2 millones de empleos en Argentina en 5 años. Los sindicatos exigen regulación. Las empresas tecnológicas amenazan con irse si se generan trabas.',
  'event.new_009.choice_a': 'Crear un fondo de reconversión laboral financiado con impuesto a la IA',
  'event.new_009.choice_b': 'Regular implantación de IA con licencias sectoriales',
  'event.new_009.choice_c': 'Apostar por la IA: Argentina como hub tecnológico regional',
  'event.new_009.choice_d': 'Declarar moratoria de 2 años en el uso de IA en empleos críticos',

  'event.new_010.title': 'Inundaciones en el Litoral',
  'event.new_010.body':
    'El desborde del Paraná afecta a 18 municipios en Entre Ríos y Santa Fe. 80.000 evacuados. Campos productivos bajo el agua. El gobernador exige declaratoria de emergencia y fondos nacionales urgentes.',
  'event.new_010.choice_a': 'Declarar emergencia nacional y liberar fondos del Fondo Sojero',
  'event.new_010.choice_b': 'Coordinar con provincias un plan de obras de contención',
  'event.new_010.choice_c': 'Solicitar asistencia humanitaria internacional',
  'event.new_010.choice_d': 'Respuesta tardía — priorizar el ajuste fiscal',

  // ─── Historical Scenarios ─────────────────────────────────────────────────
  'scenario.hiperinflacion_1989.label': 'La Hiperinflación',
  'scenario.hiperinflacion_1989.period': '1989',
  'scenario.hiperinflacion_1989.description':
    'Inflación del 3.000% anual. Los supermercados se saquearon. Alfonsín entregó el poder antes de tiempo.',

  'scenario.corralito_2001.label': 'El Corralito',
  'scenario.corralito_2001.period': '2001',
  'scenario.corralito_2001.description':
    'Los bancos cerraron sus puertas. El pueblo no podía retirar sus ahorros. Argentina declaró el default más grande de la historia.',

  'scenario.convertibilidad.label': 'La Convertibilidad',
  'scenario.convertibilidad.period': '1991–2001',
  'scenario.convertibilidad.description':
    'Un peso, un dólar. La receta mágica que frenó la inflación pero vació las reservas y terminó en colapso.',

  'scenario.rodrigazo_1975.label': 'El Rodrigazo',
  'scenario.rodrigazo_1975.period': '1975',
  'scenario.rodrigazo_1975.description':
    'El ministro Rodrigo subió las tarifas un 100% de un día para el otro. El pueblo y los sindicatos lo hicieron renunciar en 48 horas.',

  'scenario.malvinas_1982.label': 'Malvinas',
  'scenario.malvinas_1982.period': '1982',
  'scenario.malvinas_1982.description':
    'La junta militar apostó a la guerra para sobrevivir políticamente. El fervor duró semanas. La derrota, para siempre.',

  'scenario.kirchnerismo_boom.label': 'El Viento de Cola',
  'scenario.kirchnerismo_boom.period': '2003–2007',
  'scenario.kirchnerismo_boom.description':
    'Commodities en las nubes, deuda reestructurada y crecimiento del 8%. La trampa llegó cuando el viento paró.',

  // Shock names (historical)
  'shock.hiper.saqueos': 'Saqueos Generalizados',
  'shock.hiper.alfonsinexit': 'Renuncia anticipada del presidente',
  'shock.corralito.freeze': 'Congelamiento Bancario',
  'shock.corralito.default': 'Default Soberano',
  'shock.convertib.overvalued': 'Peso Sobrevaluado',
  'shock.convertib.recession': 'Recesión por Tipo de Cambio Fijo',
  'shock.rodrigazo.huelga': 'Huelga General',
  'shock.rodrigazo.tarifazo': 'Tarifazo del 100%',
  'shock.malvinas.guerra': 'Guerra del Atlántico Sur',
  'shock.malvinas.derrota': 'Derrota Militar',
  'shock.kirchner.vientocola': 'Viento de Cola Internacional',
  'shock.kirchner.inflsubestimada': 'Inflación Real vs INDEC',
  'shock.lla.herencia': 'Herencia Maldita',
  'shock.lla.devaluacion': 'Devaluación del Peso',
  'shock.prim.deuda': 'Deuda Externa Heredada',
  'shock.prim.cuarteles': 'Presión de los Cuarteles',
  'shock.campo.paro': 'Paro Agropecuario',
  'shock.campo.lehman': 'Crisis Financiera Global',
  'shock.corr.dolar': 'Corrida Cambiaria',
  'shock.corr.sequia': 'Sequía Récord',
  'shock.pand.cuarentena': 'Cuarentena Estricta',
  'shock.pand.vacunas': 'Escasez de Vacunas',
  'shock.cepo.restriccion': 'Cepo Cambiario',
  'shock.cepo.buitres': 'Fallo de los Fondos Buitre',
  'shock.ucrania.invasion': 'Invasión de Ucrania',
  'shock.ucrania.energia': 'Crisis Energética',
  'shock.iran.petroleo': 'Petróleo por las Nubes',
  'shock.iran.misiles': 'Lluvia de Misiles',

  // ── Months ────────────────────────────────────────────────────────────────
  'month.1': 'Enero',
  'month.2': 'Febrero',
  'month.3': 'Marzo',
  'month.4': 'Abril',
  'month.5': 'Mayo',
  'month.6': 'Junio',
  'month.7': 'Julio',
  'month.8': 'Agosto',
  'month.9': 'Septiembre',
  'month.10': 'Octubre',
  'month.11': 'Noviembre',
  'month.12': 'Diciembre',

  // ── Scenario: Libertad Avanza 2023 ────────────────────────────────────────
  'scenario.libertad_avanza_2023.label': 'La Motosierra',
  'scenario.libertad_avanza_2023.period': '2023–2027',
  'scenario.libertad_avanza_2023.description':
    'Heredaste inflación del 142%, reservas negativas y una oposición con dos tercios del Congreso. El ajuste es inevitable. ¿Sobrevivirás políticamente?',

  // ── Conspiraciones & Operetas ─────────────────────────────────────────────
  'event.con_001.title': 'La jefa mueve hilos',
  'event.con_001.body':
    'Intermediarios vinculados a CFK operan en el Congreso. Legisladores afines votan en bloque contra cada iniciativa del oficialismo. La prisa antiK llena las plazas, pero los números legislativos no cierran.',
  'event.con_001.choice_a': 'Denunciar la operación en cadena nacional',
  'event.con_001.choice_b': 'Negociar en silencio con los bloques peronistas',
  'event.con_001.choice_c': 'Apelar al Poder Judicial para bloquear la maniobra',

  'event.con_002.title': 'Opereta judicial',
  'event.con_002.body':
    'Jueces cercanos al kirchnerismo frenan decretos clave del Ejecutivo. El gobierno grita "lawfare al revés". La justicia dice actuar conforme derecho.',
  'event.con_002.choice_a': 'Atacar a los jueces en redes sociales',
  'event.con_002.choice_b': 'Acatar el fallo y buscar otra vía legal',

  'event.con_003.title': 'CFK se proclama proscripta',
  'event.con_003.body':
    'Con sentencia firme, CFK sale al balcón del Instituto Patria. Miles de militantes cortan la 9 de Julio. Los medios dividen: ¿condena justa o persecución política?',
  'event.con_003.choice_a': 'Defender la independencia judicial y no decir nada más',
  'event.con_003.choice_b': 'Amplificar la noticia para restar legitimidad al kirchnerismo',
  'event.con_003.choice_c': 'Ofrecer diálogo institucional para bajar la tensión',

  'event.con_004.title': 'El peronismo se reorganiza',
  'event.con_004.body':
    'Un congreso partidario del PJ elige nuevas autoridades y proclama que gobernará en la oposición desde el Congreso. El quórum propio es su arma.',
  'event.con_004.choice_a': 'Desafiar el quórum opositor con decretos de necesidad',
  'event.con_004.choice_b': 'Abrir mesa de diálogo antes de que escale',
  'event.con_004.choice_c': 'Seducir legisladores moderados del PJ con obras públicas',

  'event.con_005.title': 'Discurso en el Instituto Patria',
  'event.con_005.body':
    'CFK acusa al gobierno de "ajuste para los de abajo y fiesta para el FMI". El dólar blue sube 4 puntos en horas. Los mercados nerviosos miran el piso legislativo.',
  'event.con_005.choice_a': 'Ignorar el discurso públicamente',
  'event.con_005.choice_b': 'Salir a rebatir con datos macroeconómicos',
  'event.con_005.choice_c': 'Convocar rueda de prensa con el ministro de Economía',

  'event.con_006.title': 'Criptoescándalo: $LIBRA colapsa',
  'event.con_006.body':
    'Un token lanzado con apoyo presidencial cayó 95% en 24 horas. Miles de ahorristas argentinos perdieron sus ahorros. La Justicia investiga posible manipulación de mercado.',
  'event.con_006.choice_a': 'Defenderse: "yo no promoví la inversión"',
  'event.con_006.choice_b': 'Anunciar comisión investigadora en el Congreso',
  'event.con_006.choice_c': 'Culpar a operadores externos y redes de desinformación',

  'event.con_007.title': 'El vocero viaja en el ARG-01',
  'event.con_007.body':
    'Filtraron pasajes: el vocero presidencial usó el avión oficial para un viaje privado. "Aerolíneas cerradas para el pueblo, avión abierto para los amigos", trending en X.',
  'event.con_007.choice_a': 'Pedir la renuncia del vocero inmediatamente',
  'event.con_007.choice_b': 'Defender la decisión: "el avión presidencial se usa para el Estado"',
  'event.con_007.choice_c': 'Emitir comunicado técnico y esperar que pase',

  'event.con_008.title': 'El gobernador declara guerra fiscal',
  'event.con_008.body':
    'Kicillof retiene fondos de coparticipación y acusa al Ejecutivo de "asfixiar a la provincia más poblada del país". La Corte podría intervenir, pero tarda.',
  'event.con_008.choice_a': 'Cortar más fondos: juego de presión total',
  'event.con_008.choice_b': 'Llegar a un acuerdo bilateral fuera de las cámaras',
  'event.con_008.choice_c': 'Llevar el caso a la Corte Suprema y esperar',

  'event.con_009.title': 'Funcionarios con hipoteca del Nación',
  'event.con_009.body':
    'Reportaje revela que altos funcionarios accedieron a créditos hipotecarios blandos del Banco Nación mientras el crédito para particulares estaba congelado.',
  'event.con_009.choice_a': 'Cancelar el programa y pedir explicaciones',
  'event.con_009.choice_b': 'Defender la legalidad y no dar más información',

  'event.con_010.title': 'Audios de coimas en ANDIS',
  'event.con_010.body':
    'Se filtraron audios de funcionarios de la agencia de discapacidad negociando sobreprecios. La oposición pide intervención y hay marchas de familiares.',
  'event.con_010.choice_a': 'Intervenir ANDIS y pedir detenciones',
  'event.con_010.choice_b': 'Crear comisión bicameral de investigación',
  'event.con_010.choice_c': 'Destituir a las autoridades sin proceso público',

  'event.con_011.title': 'Irán: ¿Estado terrorista?',
  'event.con_011.body':
    'El gobierno analiza designar a Irán como Estado terrorista en el aniversario del atentado a la AMIA. Hay presión de Israel y EEUU, pero China advierte que complica negocios.',
  'event.con_011.choice_a': 'Proceder con la designación: "principios sobre comercio"',
  'event.con_011.choice_b': 'Abstenerse para preservar lazos comerciales',
  'event.con_011.choice_c': 'Solicitar estudio técnico antes de decidir',

  'event.con_012.title': 'Protocolo antipiquetes',
  'event.con_012.body':
    'El gobierno activa un protocolo para disolver piquetes con fuerzas federales. Los sindicatos amenazan con huelga general. Los comercios aplauden.',
  'event.con_012.choice_a': 'Aplicar el protocolo con firmeza',
  'event.con_012.choice_b': 'Suspenderlo y negociar con los sindicatos',
  'event.con_012.choice_c': 'Aplicarlo sólo en casos extremos con aviso previo',

  'event.con_013.title': 'Atenea llega al espacio',
  'event.con_013.body':
    'Argentina lanza con éxito su primer nanosatélite de observación terrestre. La noticia corre por medios internacionales y genera orgullo nacional en un momento difícil.',
  'event.con_013.choice_a': 'Capitalizar la noticia con acto en la Casa Rosada',
  'event.con_013.choice_b': 'Anunciar inversión adicional en tecnología espacial',

  'event.con_014.title': 'Condenan a la expresidenta',
  'event.con_014.body':
    'La Cámara Federal confirma la condena a CFK. Las redes estallan. Sus seguidores cortan autopistas. El kirchnerismo llama a resistencia activa.',
  'event.con_014.choice_a': 'No opinar: "es un fallo del Poder Judicial independiente"',
  'event.con_014.choice_b': 'Celebrarlo políticamente ante tu base',
  'event.con_014.choice_c': 'Llamar a la calma y al diálogo institucional',

  'event.con_015.title': 'Crack en la coalición oficialista',
  'event.con_015.body':
    'Un sector de La Libertad Avanza quiere radicalizar el ajuste. El ala más moderada amenaza con votar con la oposición si no se modera el rumbo. El partido se fisura.',
  'event.con_015.choice_a': 'Darle rienda suelta al ala dura',
  'event.con_015.choice_b': 'Moderar el discurso para calmar a los moderados',
  'event.con_015.choice_c': 'Llamar a un acuerdo interno con concesiones mutuas',

  // ── Hiperinflación 1989 cards ─────────────────────────────────────────────
  'event.hist_hiper_001.title': 'Los precios se escapan',
  'event.hist_hiper_001.body':
    'En una semana los precios duplicaron. La gente compra lo que puede antes de que suban otra vez. El ministro de Economía ya renunció dos veces este mes.',
  'event.hist_hiper_001.choice_a': 'Convocar a jefes de supermercados y acordar precios máximos',
  'event.hist_hiper_001.choice_b': 'Dejar que el mercado se regule solo — control de precios no sirve',
  'event.hist_hiper_001.choice_c': 'Lanzar un plan de estabilización de shock con el FMI',
  'event.hist_hiper_001.choice_d': 'Emitir para paliar el hambre y ganar tiempo',

  'event.hist_hiper_002.title': 'Alfonsín llama a Menem',
  'event.hist_hiper_002.body':
    'El presidente electo asume en cinco meses pero la situación no aguanta. Alfonsín evalúa entregar el poder antes. Es la primera vez en democracia.',
  'event.hist_hiper_002.choice_a': 'Adelantar la entrega: el país no puede esperar',
  'event.hist_hiper_002.choice_b': 'Resistir hasta el final — ceder es traición constitucional',
  'event.hist_hiper_002.choice_c': 'Negociar un gobierno de transición de concordia',

  'event.hist_hiper_003.title': 'Plan Bónex: confiscar o estabilizar',
  'event.hist_hiper_003.body':
    'El nuevo gobierno evalúa convertir los depósitos a plazo fijo en bonos a 10 años. Frenarías la inflación de golpe, pero la gente pierde sus ahorros.',
  'event.hist_hiper_003.choice_a': 'Implementar el Plan Bónex — estabilidad a cualquier costo',
  'event.hist_hiper_003.choice_b': 'Respetar los depósitos y aguantar la tormenta',
  'event.hist_hiper_003.choice_c': 'Convertir sólo los depósitos mayores a $1 millón',

  // ── El Corralito 2001 cards ───────────────────────────────────────────────
  'event.hist_corral_001.title': 'Los dólares se van',
  'event.hist_corral_001.body':
    'La fuga de capitales es récord. U$S 2.000 millones salieron del sistema en la última semana. Los bancos no tienen reservas para afrontar retiros masivos.',
  'event.hist_corral_001.choice_a': 'Declarar el corralito: limitar extracciones a $250 por semana',
  'event.hist_corral_001.choice_b': 'Devaluar y salir de la convertibilidad ya',
  'event.hist_corral_001.choice_c': 'Pedir un préstamo de salvataje al FMI',
  'event.hist_corral_001.choice_d': 'Emitir patriotismo — campaña de confianza en el peso',

  'event.hist_corral_002.title': 'El cacerolazo: pueblo en la calle',
  'event.hist_corral_002.body':
    '¡Que se vayan todos! La Plaza de Mayo desborda. El presidente declara el estado de sitio. La represión deja 38 muertos. Nadie en el gobierno sabe qué hacer.',
  'event.hist_corral_002.choice_a': 'Renunciar — el país necesita una salida democrática',
  'event.hist_corral_002.choice_b': 'Mantener el estado de sitio y la convertibilidad',
  'event.hist_corral_002.choice_c': 'Levantar el estado de sitio y negociar con la oposición',

  'event.hist_corral_003.title': 'El default',
  'event.hist_corral_003.body':
    'Argentina no puede pagar los vencimientos de su deuda. El FMI cortó los fondos. Cuatro presidentes en una semana. El congreso te designó como salvador.',
  'event.hist_corral_003.choice_a': 'Declarar el default — suspender pagos de la deuda externa',
  'event.hist_corral_003.choice_b': 'Pagar a costa de recorte total del gasto social',
  'event.hist_corral_003.choice_c': 'Reestructurar la deuda sin pagar intereses de inmediato',

  // ── La Convertibilidad cards ──────────────────────────────────────────────
  'event.hist_conv_001.title': 'Un peso, un dólar',
  'event.hist_conv_001.body':
    'El ministro Cavallo propone atar el peso al dólar con una caja de conversión. Frena la inflación de golpe, pero Argentina pierde toda flexibilidad cambiaria para siempre.',
  'event.hist_conv_001.choice_a': 'Aprobar la Ley de Convertibilidad',
  'event.hist_conv_001.choice_b': 'Rechazarla — el tipo de cambio fijo es una trampa',
  'event.hist_conv_001.choice_c': 'Negociar una banda cambiaria en lugar del tipo fijo',

  'event.hist_conv_002.title': 'Las reservas se agotan',
  'event.hist_conv_002.body':
    'El Banco Central perdió U$S 8.000 millones en tres meses. Para mantener el uno a uno hay que seguir vendiendo reservas o endeudarse. El reloj corre.',
  'event.hist_conv_002.choice_a': 'Mantener la convertibilidad y tomar más deuda',
  'event.hist_conv_002.choice_b': 'Abandonar el tipo de cambio fijo antes de que sea tarde',
  'event.hist_conv_002.choice_c': 'Negociar con el FMI un blindaje financiero',

  'event.hist_conv_003.title': 'El blindaje o la devaluación',
  'event.hist_conv_003.body':
    'El plan Blindaje del FMI llega tarde y con condiciones duras. La recesión lleva tres años. El desempleo supera el 17%. Nadie cree que el uno a uno aguante más.',
  'event.hist_conv_003.choice_a': 'Devaluar — el peso vale 1,40 por dólar',
  'event.hist_conv_003.choice_b': 'Aceptar el Blindaje del FMI con más ajuste',
  'event.hist_conv_003.choice_c': 'La dolarización total — el peso desaparece',

  // ── El Rodrigazo 1975 cards ───────────────────────────────────────────────
  'event.hist_rod_001.title': 'El tarifazo de Rodrigo',
  'event.hist_rod_001.body':
    'El ministro Celestino Rodrigo anuncia: nafta +172%, electricidad +75%, transporte +75%. Todo de un día para el otro. Los sindicatos están en guerra.',
  'event.hist_rod_001.choice_a': 'Defender el tarifazo — es la única medicina antiinflacionaria',
  'event.hist_rod_001.choice_b': 'Revertir el tarifazo: el costo político es insostenible',
  'event.hist_rod_001.choice_c': 'Segmentar: subir sólo el transporte de carga y la nafta premium',

  'event.hist_rod_002.title': 'Moyano llama a la huelga general',
  'event.hist_rod_002.body':
    'La CGT convoca a paro por 48 horas. Las fábricas paran, los colectivos no salen, los bancos cierran. Isabel Perón tiene que decidir entre Rodrigo y los sindicatos.',
  'event.hist_rod_002.choice_a': 'Despedir a Rodrigo y ceder a los sindicatos',
  'event.hist_rod_002.choice_b': 'Apoyar al ministro — los sindicatos no gobiernan',
  'event.hist_rod_002.choice_c': 'Negociar: reducir las tarifas un 30% y pedir tregua',

  'event.hist_rod_003.title': 'Isabel Perón en la encrucijada',
  'event.hist_rod_003.body':
    'Sin Rodrigo, sin plan económico y con la guerrilla activa, el gobierno de Isabel se cae a pedazos. Las Fuerzas Armadas ya están monitoreando la situación.',
  'event.hist_rod_003.choice_a': 'Resistir hasta el final como constitucionalista',
  'event.hist_rod_003.choice_b': 'Pedir licencia — que el vicepresidente tome el mando',
  'event.hist_rod_003.choice_c': 'Intentar un gobierno de coalición nacional sin el ejército',

  // ── Malvinas 1982 cards ───────────────────────────────────────────────────
  'event.hist_mal_001.title': 'Desembarco en Malvinas',
  'event.hist_mal_001.body':
    'La junta decide recuperar las islas por la fuerza. La Plaza de Mayo estalla de fervor patriótico. El mundo mira atónito. Thatcher moviliza la flota.',
  'event.hist_mal_001.choice_a': 'Adelante — las islas son argentinas, cueste lo que cueste',
  'event.hist_mal_001.choice_b': 'Detener la operación antes de que Gran Bretaña declare la guerra',
  'event.hist_mal_001.choice_c': 'Negociar en la ONU una salida diplomática antes del enfrentamiento',

  'event.hist_mal_002.title': 'La flota británica se acerca',
  'event.hist_mal_002.body':
    'Los buques de guerra zarparon de Portsmouth. Reagan ofrece mediar, Haig hace una gira de paz. El tiempo se acaba: hay que decidir si reforzar las islas o buscar la salida.',
  'event.hist_mal_002.choice_a': 'Reforzar las islas con más tropas y armamento',
  'event.hist_mal_002.choice_b': 'Resistir y convocar a la solidaridad latinoamericana',
  'event.hist_mal_002.choice_c': 'Aceptar la mediación — retirar el grueso de las tropas',

  'event.hist_mal_003.title': 'Derrota en Port Stanley',
  'event.hist_mal_003.body':
    'General Menéndez rinde la guarnición argentina. La guerra terminó en 74 días. 649 soldados argentinos muertos. El fervor patriótico se convirtió en furia contra la junta.',
  'event.hist_mal_003.choice_a': 'Convocar a elecciones democráticas inmediatas',
  'event.hist_mal_003.choice_b': 'Intentar sobrevivir políticamente con otro golpe interno',
  'event.hist_mal_003.choice_c': 'Negociar la transición ordenada con los partidos políticos',

  // ── Kirchnerismo Boom 2003–2007 cards ─────────────────────────────────────
  'event.hist_kirch_001.title': 'Viento de cola: soja a 300 dólares',
  'event.hist_kirch_001.body':
    'China demanda soja a precios récord. Las exportaciones agroindustriales explotan. El superávit fiscal permite recuperar el tejido social destruído por la crisis del 2001.',
  'event.hist_kirch_001.choice_a': 'Invertir en obra pública y reducción de la pobreza',
  'event.hist_kirch_001.choice_b': 'Usar el superávit para reconstruir las reservas del BCRA',
  'event.hist_kirch_001.choice_c': 'Bajar impuestos para fortalecer la competitividad',

  'event.hist_kirch_002.title': 'Pago al FMI: independencia o trampa',
  'event.hist_kirch_002.body':
    'Kirchner anuncia el pago total de la deuda al FMI: U$S 9.810 millones de una sola vez. Argentina se libera de las condicionalidades. Pero vacía las reservas.',
  'event.hist_kirch_002.choice_a': 'Pagar todo de golpe — soberanía económica plena',
  'event.hist_kirch_002.choice_b': 'Refinanciar en cuotas para preservar las reservas',
  'event.hist_kirch_002.choice_c': 'Pagar y negociar un acuerdo nuevo con el Fondo',

  'event.hist_kirch_003.title': 'INDEC: la inflación real',
  'event.hist_kirch_003.body':
    'El crecimiento al 8% convive con una inflación real del 20%. El gobierno interviene el INDEC para bajar artificialmente los índices. Los economistas privados publican sus propias mediciones.',
  'event.hist_kirch_003.choice_a': 'Dejar que el INDEC subestime — la mentira sirve a corto plazo',
  'event.hist_kirch_003.choice_b': 'Reconocer la inflación real y lanzar un plan de estabilización',
  'event.hist_kirch_003.choice_c': 'Crear un índice alternativo "consensuado" con provincias',
  // ── Game over: Deflation Spiral ───────────────────────────────────────────
  'gameover.deflation_spiral.headline': 'ESPIRAL DEFLACIONARIA: La Economía Se Congela',
  'gameover.deflation_spiral.body':
    'La caída de precios sostenida destruyó el tejido productivo. Empresas cerraron, el desempleo trepó y el consumo colapsó. Nadie invierte cuando espera que todo sea más barato mañana. El modelo falló.',

  // ── Scenario: Guerra en Ucrania 2022 ──────────────────────────────────────
  'scenario.guerra_ucrania_2022.label': 'Guerra en Ucrania',
  'scenario.guerra_ucrania_2022.period': '2022',
  'scenario.guerra_ucrania_2022.description':
    'Rusia invade Ucrania y el mundo se divide. El precio de la energía explota, las cadenas de suministro se rompen y Argentina debe elegir bando en un nuevo orden mundial.',

  // ── Scenario: Conflicto Irán 2024 ─────────────────────────────────────────
  'scenario.conflicto_iran_2024.label': 'Conflicto Irán 2024',
  'scenario.conflicto_iran_2024.period': '2024',
  'scenario.conflicto_iran_2024.description':
    'Irán, Israel y Estados Unidos al borde del abismo. El petróleo se dispara y la crisis energética global sacude a la Argentina justo cuando intentaba estabilizarse.',

  // ── Scenario: La Primavera Democrática ──
  'scenario.primavera_1983.label': 'La Primavera Democrática',
  'scenario.primavera_1983.period': '1983–1987',
  'scenario.primavera_1983.description':
    'Vuelve la democracia tras siete años de dictadura. La ilusión es enorme, la deuda también, y los cuarteles todavía no aceptan el juicio.',

  'event.hist_prim_001.title': 'El juicio a las Juntas',
  'event.hist_prim_001.body':
    'La CONADEP entregó el Nunca Más. La sociedad exige justicia por los desaparecidos y los militares advierten que no aceptarán ser juzgados.',
  'event.hist_prim_001.choice_a': 'Juicio civil pleno a los comandantes',
  'event.hist_prim_001.choice_b': 'Juzgar sólo a las cúpulas y cerrar el resto',
  'event.hist_prim_001.choice_c': 'Dejar el caso en manos de la justicia militar',

  'event.hist_prim_002.title': 'Plan Austral',
  'event.hist_prim_002.body':
    'La inflación supera el 1.000% anual. Sourrouille propone una moneda nueva, el austral, con congelamiento de precios y salarios.',
  'event.hist_prim_002.choice_a': 'Lanzar el austral con congelamiento total',
  'event.hist_prim_002.choice_b': 'Ajuste gradual sin cambiar la moneda',
  'event.hist_prim_002.choice_c': 'Declarar una moratoria de la deuda externa',

  'event.hist_prim_003.title': 'Semana Santa: los carapintadas',
  'event.hist_prim_003.body':
    'Oficiales sublevados en Campo de Mayo exigen frenar los juicios. Miles de personas rodean los cuarteles para defender la democracia.',
  'event.hist_prim_003.choice_a': 'Negociar en persona y anunciar que la casa está en orden',
  'event.hist_prim_003.choice_b': 'Llamar a la Plaza y no ceder nada',
  'event.hist_prim_003.choice_c': 'Enviar al Congreso la ley de obediencia debida',

  // ── Scenario: La Guerra del Campo ──
  'scenario.crisis_campo_2008.label': 'La Guerra del Campo',
  'scenario.crisis_campo_2008.period': '2008',
  'scenario.crisis_campo_2008.description':
    'La Resolución 125 sube las retenciones a la soja. El campo corta las rutas, las góndolas se vacían y el Congreso decide el futuro del gobierno.',

  'event.hist_campo_001.title': 'Resolución 125: retenciones móviles',
  'event.hist_campo_001.body':
    'El gobierno ata las retenciones al precio internacional de la soja. Las cuatro entidades del campo anuncian un paro por tiempo indeterminado.',
  'event.hist_campo_001.choice_a': 'Sostener la 125 sin cambios',
  'event.hist_campo_001.choice_b': 'Retroceder y suspender la medida',
  'event.hist_campo_001.choice_c': 'Compensar a los pequeños productores',

  'event.hist_campo_002.title': 'Rosario contra Plaza de Mayo',
  'event.hist_campo_002.body':
    'El campo reúne a 200.000 personas en el Monumento a la Bandera. Las rutas siguen cortadas y falta leche en los supermercados.',
  'event.hist_campo_002.choice_a': 'Responder con un acto masivo en Plaza de Mayo',
  'event.hist_campo_002.choice_b': 'Abrir una mesa de diálogo con la Mesa de Enlace',
  'event.hist_campo_002.choice_c': 'Importar alimentos para romper el desabastecimiento',

  'event.hist_campo_003.title': 'El voto no positivo',
  'event.hist_campo_003.body':
    'Empate en el Senado. El vicepresidente debe desempatar y anticipa que votará contra su propio gobierno.',
  'event.hist_campo_003.choice_a': 'Llevar la 125 a votación igual',
  'event.hist_campo_003.choice_b': 'Derogar la medida por decreto antes de la votación',
  'event.hist_campo_003.choice_c': 'Estatizar las AFJP para recuperar la caja',

  // ── Scenario: La Corrida Cambiaria ──
  'scenario.corrida_2018.label': 'La Corrida Cambiaria',
  'scenario.corrida_2018.period': '2018–2019',
  'scenario.corrida_2018.description':
    'Los fondos de inversión desarman sus posiciones en pesos. El dólar se duplica, la sequía golpea las exportaciones y el FMI vuelve a la Argentina.',

  'event.hist_corr_001.title': 'El dólar salta de 20 a 40',
  'event.hist_corr_001.body':
    'Las LEBAC vencen y nadie las renueva. El peso pierde la mitad de su valor en pocas semanas.',
  'event.hist_corr_001.choice_a': 'Subir la tasa al 60% para frenar la corrida',
  'event.hist_corr_001.choice_b': 'Vender reservas para sostener el peso',
  'event.hist_corr_001.choice_c': 'Dejar flotar el dólar sin intervenir',

  'event.hist_corr_002.title': 'Volver al FMI',
  'event.hist_corr_002.body':
    'El Fondo ofrece el préstamo más grande de su historia a cambio de déficit cero. La palabra FMI todavía quema en la memoria de 2001.',
  'event.hist_corr_002.choice_a': 'Firmar el stand-by récord',
  'event.hist_corr_002.choice_b': 'Rechazar el préstamo y buscar otra salida',
  'event.hist_corr_002.choice_c': 'Ampliar el swap con China',

  'event.hist_corr_003.title': 'El Lunes Negro después de las PASO',
  'event.hist_corr_003.body':
    'El gobierno pierde las primarias por 15 puntos. Al día siguiente el dólar salta 30% y los bonos se desploman.',
  'event.hist_corr_003.choice_a': 'Reperfilar la deuda y poner control de cambios',
  'event.hist_corr_003.choice_b': 'Congelar precios esenciales y bajar el IVA',
  'event.hist_corr_003.choice_c': 'Pedir calma y no tocar nada',

  // ── Scenario: La Cuarentena ──
  'scenario.pandemia_2020.label': 'La Cuarentena',
  'scenario.pandemia_2020.period': '2020–2021',
  'scenario.pandemia_2020.description':
    'Un virus nuevo paraliza el mundo. Hay que elegir entre salud y economía con hospitales al límite, comercios cerrados y una deuda recién renegociada.',

  'event.hist_pand_001.title': 'Aislamiento social obligatorio',
  'event.hist_pand_001.body':
    'Los contagios se duplican cada tres días. Los infectólogos piden cerrar todo y los comerciantes advierten que no sobrevivirán.',
  'event.hist_pand_001.choice_a': 'Cuarentena estricta en todo el país',
  'event.hist_pand_001.choice_b': 'Cuarentena focalizada en las grandes ciudades',
  'event.hist_pand_001.choice_c': 'Mantener la economía abierta',

  'event.hist_pand_002.title': 'IFE y ATP: ¿emitir para sostener?',
  'event.hist_pand_002.body':
    'Nueve millones de personas piden el ingreso de emergencia. Las empresas no pueden pagar sueldos sin ayuda del Estado.',
  'event.hist_pand_002.choice_a': 'Emitir pesos para pagar todo',
  'event.hist_pand_002.choice_b': 'Financiar la ayuda con deuda en pesos',
  'event.hist_pand_002.choice_c': 'Limitar la ayuda a los más pobres',

  'event.hist_pand_003.title': 'El vacunatorio VIP',
  'event.hist_pand_003.body':
    'Se revela que funcionarios y amigos del poder se vacunaron antes que los médicos y los mayores. La indignación es total.',
  'event.hist_pand_003.choice_a': 'Echar al ministro de Salud de inmediato',
  'event.hist_pand_003.choice_b': 'Defender al ministro: fue un error administrativo',
  'event.hist_pand_003.choice_c': 'Ordenar una auditoría independiente',

  // ── Scenario: El Cepo ──
  'scenario.cepo_2011.label': 'El Cepo',
  'scenario.cepo_2011.period': '2011–2015',
  'scenario.cepo_2011.description':
    'Reelecta con el 54%, el gobierno cierra la compra de dólares. Nace el blue, la brecha se dispara y un juez de Nueva York pone a los fondos buitre en la puerta.',

  'event.hist_cepo_001.title': 'El cepo: comprar dólares requiere permiso de AFIP',
  'event.hist_cepo_001.body':
    'Para frenar la fuga, la AFIP debe autorizar cada compra de dólares. En la City aparece el dólar blue y la brecha cambiaria crece todas las semanas.',
  'event.hist_cepo_001.choice_a': 'Endurecer el cepo y trabar importaciones',
  'event.hist_cepo_001.choice_b': 'Liberar el cambio y devaluar',
  'event.hist_cepo_001.choice_c': 'Habilitar el dólar ahorro con recargo',

  'event.hist_cepo_002.title': 'YPF: expropiar el 51% de Repsol',
  'event.hist_cepo_002.body':
    'El déficit energético se come las reservas. El gobierno acusa a Repsol de vaciar YPF y evalúa recuperar el control de la petrolera.',
  'event.hist_cepo_002.choice_a': 'Expropiar el 51% de las acciones',
  'event.hist_cepo_002.choice_b': 'Exigir más inversión sin expropiar',
  'event.hist_cepo_002.choice_c': 'Importar más energía y sostener los subsidios',

  'event.hist_cepo_003.title': 'Ley de medios: la batalla con el grupo',
  'event.hist_cepo_003.body':
    'La Corte debe decidir si el mayor multimedio del país se desinvierte. Unos hablan de censura, otros de democratizar la palabra.',
  'event.hist_cepo_003.choice_a': 'Exigir la desinversión inmediata',
  'event.hist_cepo_003.choice_b': 'Negociar un plan de adecuación voluntario',
  'event.hist_cepo_003.choice_c': 'Financiar medios afines con pauta oficial',

  'event.hist_cepo_004.title': 'Fallo Griesa: Patria o buitres',
  'event.hist_cepo_004.body':
    'Un juez de Nueva York ordena pagar el 100% a los holdouts antes que a los bonistas reestructurados. Sin acuerdo, el país cae en default técnico.',
  'event.hist_cepo_004.choice_a': 'Pagarle a los holdouts',
  'event.hist_cepo_004.choice_b': 'No pagar: patria o buitres',
  'event.hist_cepo_004.choice_c': 'Mudar la sede de pago a Buenos Aires',

  'event.hist_lla_001.title': 'La motosierra: DNU 70/2023',
  'event.hist_lla_001.body':
    'El decreto deroga más de 300 normas de un plumazo. Los mercados aplauden, la CGT denuncia un golpe a los derechos laborales y la justicia frena el capítulo laboral.',
  'event.hist_lla_001.choice_a': 'Sostener el DNU completo y desafiar a la justicia',
  'event.hist_lla_001.choice_b': 'Mandar las reformas al Congreso como ley ómnibus',
  'event.hist_lla_001.choice_c': 'Recortar el decreto y negociar con los gobernadores',

  'event.hist_lla_002.title': 'Paro general a los 45 días',
  'event.hist_lla_002.body':
    'La CGT para el país antes de que el gobierno cumpla dos meses. Los jubilados marchan cada miércoles frente al Congreso.',
  'event.hist_lla_002.choice_a': 'Aplicar el protocolo antipiquetes con todo',
  'event.hist_lla_002.choice_b': 'Recibir a la CGT y ofrecer un bono a jubilados',
  'event.hist_lla_002.choice_c': 'Ignorar el paro y hablar sólo en redes',

  'event.hist_lla_003.title': '¿Salir del cepo?',
  'event.hist_lla_003.body':
    'La inflación mensual baja de 25% a un dígito. El FMI y los mercados piden levantar el cepo, pero las reservas netas siguen en rojo.',
  'event.hist_lla_003.choice_a': 'Liberar el cepo de golpe',
  'event.hist_lla_003.choice_b': 'Bandas cambiarias con un nuevo acuerdo con el FMI',
  'event.hist_lla_003.choice_c': 'Mantener el cepo hasta después de las elecciones',

  'event.hist_iran_001.title': 'Alineamiento total con Israel',
  'event.hist_iran_001.body':
    'Washington pide gestos claros. La comunidad judía recuerda la AMIA y la Embajada, y las agencias de seguridad advierten sobre riesgo de atentados.',
  'event.hist_iran_001.choice_a': 'Alinearse sin matices con Israel y Estados Unidos',
  'event.hist_iran_001.choice_b': 'Mantener la neutralidad tradicional en la ONU',
  'event.hist_iran_001.choice_c': 'Reforzar la seguridad y declarar a Hamás organización terrorista',

  // ── Geopolitical event cards ──────────────────────────────────────────────
  'event.geo_001.title': 'Crisis energética global',
  'event.geo_001.body':
    'El conflicto internacional disparó el precio del petróleo al doble. Las tarifas de electricidad y gas presionan al extremo el presupuesto público y el bolsillo de los argentinos.',
  'event.geo_001.choice_a': 'Subsidiar tarifas para proteger al consumidor',
  'event.geo_001.choice_b': 'Trasladar el precio al usuario: transparencia y ajuste',
  'event.geo_001.choice_c': 'Negociar compras conjuntas con países vecinos',
  'event.geo_001.choice_d': 'Acelerar la producción de Vaca Muerta como alternativa local',

  'event.geo_002.title': 'Refugiados ucranianos llegan',
  'event.geo_002.body':
    'Argentina activó un corredor humanitario. Miles de ucranianos piden asilo. La solidaridad pública es alta, pero los recursos para integrarlos son escasos.',
  'event.geo_002.choice_a': 'Abrir puertas ampliamente: Argentina fue tierra de inmigrantes',
  'event.geo_002.choice_b': 'Limitar el cupo y priorizar la capacidad del Estado',
  'event.geo_002.choice_c': 'Financiar integración con provincias y organizaciones',
  'event.geo_002.choice_d': 'Solicitar ayuda externa y restringir nuevas admisiones',

  'event.geo_003.title': 'Rusia ofrece trigo a precio preferencial',
  'event.geo_003.body':
    'Moscú ofrece trigo barato a cambio de no votar sanciones en la ONU. Occidente observa. Los productores argentinos de granos ven con recelo la competencia rusa.',
  'event.geo_003.choice_a': 'Aceptar el trigo: prioridad es el abastecimiento interno',
  'event.geo_003.choice_b': 'Rechazar: la soberanía no se vende por grano barato',
  'event.geo_003.choice_c': 'Abstenerte en la ONU y guardar silencio diplomático',

  'event.geo_004.title': 'Ucrania pide armamento reciclado',
  'event.geo_004.body':
    'Kiev solicita equipamiento militar obsoleto de las FFAA argentinas. EEUU presiona para que colabores. Rusia advierte que cualquier envío tendrá consecuencias comerciales.',
  'event.geo_004.choice_a': 'Enviar materiales no letales — posición humanitaria',
  'event.geo_004.choice_b': 'Rechazar cualquier envío: Argentina no es parte del conflicto',
  'event.geo_004.choice_c': 'Derivar la decisión al Congreso para evitar el costo político',

  'event.geo_005.title': 'Ataque a instalación petrolífera',
  'event.geo_005.body':
    'Un misil impacta una refinería regional aliada. El precio del barril sube 18% en 48 horas. YPF alerta que los costos de importación superarán al presupuesto previsto.',
  'event.geo_005.choice_a': 'Acelerar la producción de Vaca Muerta con inversión de emergencia',
  'event.geo_005.choice_b': 'Negociar con Qatar un contrato de largo plazo de GNL',
  'event.geo_005.choice_c': 'Subir tarifas de inmediato para equilibrar el balance energético',
  'event.geo_005.choice_d': 'Diversificar proveedores y acordar compras conjuntas',

  'event.geo_006.title': 'Irán bloquea el estrecho de Ormuz',
  'event.geo_006.body':
    'El estrecho está cerrado. El comercio marítimo se desvía y los seguros de carga se multiplican. Las exportaciones argentinas hacia Asia enfrentan sobrecostos inéditos.',
  'event.geo_006.choice_a': 'Buscar rutas alternativas con armadores europeos',
  'event.geo_006.choice_b': 'Presionar diplomáticamente para reapertura del estrecho',
  'event.geo_006.choice_c': 'Aceptar las pérdidas y priorizar mercados americanos',

  'event.geo_007.title': 'EE.UU. pide alineamiento geopolítico',
  'event.geo_007.body':
    'Washington exige que Argentina se posicione públicamente con el bloque occidental. A cambio: acceso preferencial al mercado y apoyo del FMI. Rechazo implicaría sanciones indirectas.',
  'event.geo_007.choice_a': 'Alinearse abiertamente con el bloque occidental',
  'event.geo_007.choice_b': 'Declararse neutral: "Argentina no tiene alianzas militares"',
  'event.geo_007.choice_c': 'Negociar bilateralmente sin declaración pública',

  'event.geo_008.title': 'FMI condiciona el desembolso',
  'event.geo_008.body':
    'El Fondo advierte que el contexto geopolítico eleva el riesgo-país y congela el próximo desembolso hasta que el gobierno demuestre disciplina fiscal adicional.',
  'event.geo_008.choice_a': 'Aceptar nuevas condiciones y ajustar más para desbloquear fondos',
  'event.geo_008.choice_b': 'Rechazar las condiciones y buscar financiamiento alternativo',
  'event.geo_008.choice_c': 'Abrir renegociación técnica sin comprometerse públicamente',

  // ─── NUCLEAR WAR ARC (guerra_001 → guerra_002 → guerra_003) ──────────────
  'event.guerra_001.title': 'El presidente decide sumarse a la guerra',
  'event.guerra_001.body':
    'El conflicto belicó internacional se intensifica. El ala dura del gobierno propone que Argentina tome partido activo y envíé apoyo militar. Los generales esperan órdenes. El mundo mira.',
  'event.guerra_001.choice_a': 'Sumarse al conflicto: envíar tropas y apoyo logístico',
  'event.guerra_001.choice_b': 'Declarar neutralidad activa y condenar públicamente la guerra',
  'event.guerra_001.choice_c': 'Ofrecer mediación como país neutral',
  'event.guerra_001.choice_d': 'Ignorar el conflicto: Argentina tiene problemas propios',

  'event.guerra_002.title': 'Amenaza nuclear: retírense o los borramos del mapa',
  'event.guerra_002.body':
    'Una potencia nuclear envía un ultimatum secreto: Argentina tiene 48 horas para retirar todo apoyo del conflicto o Buenos Aires pagará el precio. El Presidente debe decidir ahora.',
  'event.guerra_002.choice_a': 'Retirarse inmediatamente: no vale la pena el riesgo',
  'event.guerra_002.choice_b': 'Ignorar la amenaza: Argentina no cede ante chantajes',
  'event.guerra_002.choice_c': 'Buscar mediación urgente de la ONU para desescalar',
  'event.guerra_002.choice_d': 'Escalar: demostrar que Argentina no tiene miedo',

  'event.guerra_003.title': 'Bomba nuclear sobre Buenos Aires',
  'event.guerra_003.body':
    'La amenaza era real. A las 4:17 AM, un misil balístico impacta el Área Metropolitana. La lluvia radiactiva cubre la ciudad. Ya no hay nada que decidir.',
  'event.guerra_003.choice_a': 'Rezar',
  'event.guerra_003.choice_b': 'Correr',

  // ─── MALVINAS CONFLICT ARC (malvinas_001 → 002 → 003 → 004) ────────────
  'event.malvinas_001.title': 'Reclamo de soberanía en Malvinas',
  'event.malvinas_001.body':
    'Un bloque parlamentario impulsa una resolución declarando la soberanía argentina sobre las Islas Malvinas. La opinión pública es favorable. Londres observa con preocupación.',
  'event.malvinas_001.choice_a': 'Apoyar el reclamo formal y presentarlo ante la ONU',
  'event.malvinas_001.choice_b': 'Gestionar el reclamo por vía diplomática silenciosa',
  'event.malvinas_001.choice_c': 'Ignorar la resolución: no es el momento político',
  'event.malvinas_001.choice_d': 'Llevar el caso a la OEA buscando respaldo regional',

  'event.malvinas_002.title': 'Gran Bretaña despliega la flota',
  'event.malvinas_002.body':
    'La Royal Navy navega hacia el Atlántico Sur. Thatcher — o su sucesor — advierte que cualquier acción militar será respondida con fuerza total. Las Fuerzas Armadas argentinas están en alerta.',
  'event.malvinas_002.choice_a': 'Mantener posición: Argentina defiende su soberanía',
  'event.malvinas_002.choice_b': 'Dar marcha atrás: retirar el reclamo para evitar el conflicto',
  'event.malvinas_002.choice_c': 'Solicitar mediación urgente del Consejo de Seguridad de la ONU',
  'event.malvinas_002.choice_d': 'Pedir a EEUU que intermedie discretamente',

  'event.malvinas_003.title': 'Conflicto armado en las islas',
  'event.malvinas_003.body':
    'Los primeros choques entre fuerzas argentinas y británicas dejan bajas de ambos lados. La guerra es un hecho. El tiempo se acaba. El país está detrás del presidente.',
  'event.malvinas_003.choice_a': 'Comprometer la flota completa en enfrentamiento total',
  'event.malvinas_003.choice_b': 'Negociar alto el fuego inmediato — cualquier costo político vale',
  'event.malvinas_003.choice_c': 'Operación limitada: demostrar fuerza y negociar desde posición',
  'event.malvinas_003.choice_d': 'Intentar un último canal diplomático de emergencia',

  'event.malvinas_004.title': 'El Reino Unido destruye la flota argentina',
  'event.malvinas_004.body':
    'El ARA Belgrano y buques de escolta son hundidos. La aviación naval pierde el 60% de sus aeronaves. Las islas caen. El gobierno colapsa ante la derrota. La historia se repite.',
  'event.malvinas_004.choice_a': 'Anunciar la rendición',
  'event.malvinas_004.choice_b': 'Renunciar',

  // ─── Game over strings ───────────────────────────────────────────────────
  'gameover.election_loss.headline': 'ELECCIONES PERDIDAS: Las Urnas Eligen a la Oposición',
  'gameover.hyperinflation.label': 'Hiperinflación',
  'gameover.popularityCollapse.label': 'Colapso de popularidad',
  'gameover.socialCollapse.label': 'Colapso social',
  'gameover.bankrupt.label': 'Bancarrota',
  'gameover.impeachment.label': 'Juicio político',
  'gameover.term_complete.label': 'Mandato cumplido',
  'gameover.election_loss.label': 'Derrota electoral',
  'gameover.deflation_spiral.label': 'Espiral deflacionaria',
  'gameover.nuclear_annihilation.label': 'Aniquilación nuclear',
  'gameover.military_defeat.label': 'Derrota militar',
  'gameover.assassinated.label': 'Magnicidio',
  'gameover.nuclear_annihilation.headline': 'Aniquilación nuclear',
  'gameover.nuclear_annihilation.sub': 'No sobreviviste la bomba. Tampoco el país.',
  'gameover.military_defeat.headline': 'Derrota militar',
  'gameover.military_defeat.sub':
    'Las Malvinas siguen bajo control británico. El gobierno no sobrevivió a la derrota.',

  // ─── Chained consequence cards ─────────────────────────────────────────────
  // pol_chain_001: sindicalista confrontado retaliates
  'event.pol_chain_001.title': 'Los gremios contraatacan',
  'event.pol_chain_001.body':
    'Tras la confrontación, la CTA y la CGT se unificaron. Moyano llama a un paro nacional de 48 horas. El gobierno debe definir si negocia, resiste, legisla o dialoga.',
  'event.pol_chain_001.choice_a': 'Declarar el paro ilegal por decreto — tolerancia cero',
  'event.pol_chain_001.choice_b': 'Abrir mesa de negociación urgente con aumentos en cuotas',
  'event.pol_chain_001.choice_c': 'Presentar un proyecto de ley de reforma laboral al Congreso',
  'event.pol_chain_001.choice_d': 'Convocar a Moyano a Casa Rosada y negociar en privado',

  // pol_chain_002: periodista investigada escala a crisis mediática
  'event.pol_chain_002.title': 'La investigación se publica',
  'event.pol_chain_002.body':
    'Cristina Pérez publicó el informe. Los medios opositores amplifican el escándalo. El oficialismo exige réplica. El Presidente debe elegir cómo responder ante la opinión pública.',
  'event.pol_chain_002.choice_a': 'Atacar públicamente a la periodista: campaña de desprestigio',
  'event.pol_chain_002.choice_b': 'Convocar conferencia de prensa y admitir errores menores',
  'event.pol_chain_002.choice_c': 'No responder — "El gobierno no debate con periodismo militante"',
  'event.pol_chain_002.choice_d': 'Filtrar información que contradice el informe (off the record)',

  // pol_chain_003: embajador negociado presenta resultado
  'event.pol_chain_003.title': 'El acuerdo con el Fondo está listo',
  'event.pol_chain_003.body':
    'Georgieva presenta el borrador del acuerdo. Incluye créditos por USD 2.000M, pero exige reformas estructurales. El Congreso debe refrendarlo.',
  'event.pol_chain_003.choice_a': 'Firmar el acuerdo sin modificaciones — prioridad económica',
  'event.pol_chain_003.choice_b': 'Renegociar las reformas exigidas: soberanía primero',
  'event.pol_chain_003.choice_c': 'Aceptar los créditos pero rechazar las reformas',
  'event.pol_chain_003.choice_d': 'Someter el acuerdo a ratificación del Congreso',

  // eco_chain_001: plan del ministro llega a ejecución
  'event.eco_chain_001.title': 'El plan del ministro se ejecuta',
  'event.eco_chain_001.body':
    'Caputo presenta los primeros resultados del plan fiscal: superávit primario, pero el costo social es visible. Los sindicatos y la oposición presionan para ablandar las medidas.',
  'event.eco_chain_001.choice_a': 'Mantener el ajuste sin cambios — el plan funciona',
  'event.eco_chain_001.choice_b': 'Moderar el ajuste con transferencias focalizadas',
  'event.eco_chain_001.choice_c': 'Acelerar el ajuste aprovechando el momento político',
  'event.eco_chain_001.choice_d': 'Llevar el debate al Congreso para blindar políticamente el plan',

  // eco_chain_002: gobernadora confrontada inicia guerra fiscal
  'event.eco_chain_002.title': 'Guerra fiscal con la provincia',
  'event.eco_chain_002.body':
    'El gobernador Kicillof retiene fondos de coparticipación en represalia. Tres provincias aliadas la siguen. La Nación enfrenta una crisis de ingresos y presiones políticas cruzadas.',
  'event.eco_chain_002.choice_a': 'Activar retención de fondos nacionales en contramedida',
  'event.eco_chain_002.choice_b': 'Negociar en privado con Kicillof y ceder en algunos puntos',
  'event.eco_chain_002.choice_c': 'Llevar el conflicto a la Corte Suprema',
  'event.eco_chain_002.choice_d': 'Proponer reforma del sistema de coparticipación al Congreso',

  // eco_chain_003: guerra fiscal escala a crisis de reservas
  'event.eco_chain_003.title': 'Las reservas caen en picada',
  'event.eco_chain_003.body':
    'La tensión fiscal-provincial dispara la fuga de capitales. El BCRA pierde USD 800M en una semana. Los mercados empiezan a descontar una devaluación inminente.',
  'event.eco_chain_003.choice_a': 'Subir tasas de interés para frenar la fuga — costo recesivo',
  'event.eco_chain_003.choice_b': 'Aplicar cepo cambiario de emergencia',
  'event.eco_chain_003.choice_c': 'Pedir asistencia técnica al FMI de urgencia',
  'event.eco_chain_003.choice_d': 'Anunciar plan de estabilización integral con ancla fiscal y cambiaria',

  // soc_chain_001: primer encuentro con sindicalista deriva en huelga
  'event.soc_chain_001.title': 'Moyano declara huelga general',
  'event.soc_chain_001.body':
    'Tras el primer encuentro, Moyano interpreta la postura del gobierno como débil y declara huelga general. Los servicios esenciales están paralizados. El gobierno tiene 48 horas.',
  'event.soc_chain_001.choice_a': 'Ceder: convocar a Moyano y firmar acuerdo de emergencia',
  'event.soc_chain_001.choice_b': 'Resistir: declarar servicios esenciales e ignorar el paro',
  'event.soc_chain_001.choice_c': 'Mediar: proponer árbitro neutral y tregua de 5 días',
  'event.soc_chain_001.choice_d': 'Desviar: anunciar bono compensatorio mediático — sin negociar',

  // soc_chain_002: consecuencia de haber cedido a la huelga
  'event.soc_chain_002.title': 'Moyano pide más tras la victoria',
  'event.soc_chain_002.body':
    'Después de la cesión, Moyano convoca a todos los gremios: "El gobierno demostró que cede bajo presión." Nueva lista de demandas llega a Casa Rosada.',
  'event.soc_chain_002.choice_a': 'Volver a ceder parcialmente para evitar otro paro',
  'event.soc_chain_002.choice_b': 'Negarse y endurecer la posición — no más concesiones',
  'event.soc_chain_002.choice_c': 'Intentar dividir a los gremios con acuerdos sectoriales',
  'event.soc_chain_002.choice_d': 'Proponer mesa tripartita gobierno-sindicatos-empresarios al Congreso',

  // soc_chain_003: gobernadora conocida propone programa social
  'event.soc_chain_003.title': 'Kicillof propone programa social provincial',
  'event.soc_chain_003.body':
    'Tras el primer contacto, el gobernador Kicillof presenta un programa de empleo provincial que requiere cofinanciamiento nacional. Es una oportunidad de alianza — o una trampa política.',
  'event.soc_chain_003.choice_a': 'Cofinanciar el programa: gesto de cooperación federal',
  'event.soc_chain_003.choice_b': 'Rechazarlo: "El gobierno nacional tiene sus propios programas"',
  'event.soc_chain_003.choice_c': 'Negociar: apoyar si Kicillof adhiere a reformas estructurales',
  'event.soc_chain_003.choice_d': 'Federalizar el programa: extenderlo a todas las provincias',

  // soc_chain_004: crisis mediática genera protestas sociales
  'event.soc_chain_004.title': 'Protestas por la crisis periodística',
  'event.soc_chain_004.body':
    'La crisis mediática derramó hacia las calles. Organizaciones de derechos humanos y grupos universitarios marchan. Las redes sociales amplifican la imagen de un gobierno autoritario.',
  'event.soc_chain_004.choice_a': 'Ignorar las protestas — no legitimar a los manifestantes',
  'event.soc_chain_004.choice_b': 'Recibir a representantes y comprometerse a revisar la política de prensa',
  'event.soc_chain_004.choice_c': 'Anunciar una comisión de libertad de expresión independiente',
  'event.soc_chain_004.choice_d': 'Proponer ley de medios al Congreso que regule pero proteja',
  'event.party_libertario_fiscal.title': 'Ajuste del gasto',
  'event.party_libertario_fiscal.body':
    'Tu bloque propone acelerar el equilibrio fiscal. Gobernadores y sindicatos piden una transición.',
  'event.party_libertario_fiscal.choice_a': 'Recortar el gasto de inmediato',
  'event.party_libertario_fiscal.choice_b': 'Negociar una reducción gradual',
  'event.party_libertario_fiscal.choice_c': 'Sostener partidas sociales',
  'event.party_libertario_reglas.title': 'Desregular o negociar',
  'event.party_libertario_reglas.body':
    'El gabinete propone eliminar regulaciones comerciales. Las pymes reclaman tiempo para adaptarse.',
  'event.party_libertario_reglas.choice_a': 'Eliminar restricciones comerciales',
  'event.party_libertario_reglas.choice_b': 'Aplicar cambios por etapas',
  'event.party_libertario_reglas.choice_c': 'Mantener protección sectorial',
  'event.party_peronista_obra.title': 'Obra pública en debate',
  'event.party_peronista_obra.body':
    'Tu espacio reclama reactivar obras y empleo. Hacienda advierte que el presupuesto es limitado.',
  'event.party_peronista_obra.choice_a': 'Financiar un plan nacional',
  'event.party_peronista_obra.choice_b': 'Priorizar obras ya avanzadas',
  'event.party_peronista_obra.choice_c': 'Postergar nuevas licitaciones',
  'event.party_peronista_tarifas.title': 'Tarifas y subsidios',
  'event.party_peronista_tarifas.body':
    'El gabinete debate cómo sostener el consumo. Las empresas de servicios piden actualizar tarifas.',
  'event.party_peronista_tarifas.choice_a': 'Mantener subsidios generales',
  'event.party_peronista_tarifas.choice_b': 'Concentrar ayuda en hogares vulnerables',
  'event.party_peronista_tarifas.choice_c': 'Reducir subsidios y actualizar tarifas',
  'event.party_pro_inversion.title': 'Plan de inversión privada',
  'event.party_pro_inversion.body':
    'Tu bloque impulsa incentivos para atraer capital. La oposición pide garantías sobre el costo fiscal.',
  'event.party_pro_inversion.choice_a': 'Otorgar incentivos amplios',
  'event.party_pro_inversion.choice_b': 'Exigir inversión y empleo verificables',
  'event.party_pro_inversion.choice_c': 'Destinar fondos a empresas públicas',
  'event.party_pro_apertura.title': 'Apertura comercial',
  'event.party_pro_apertura.body':
    'El equipo económico propone bajar aranceles. Industriales y consumidores plantean intereses distintos.',
  'event.party_pro_apertura.choice_a': 'Bajar aranceles de inmediato',
  'event.party_pro_apertura.choice_b': 'Negociar una apertura por sectores',
  'event.party_pro_apertura.choice_c': 'Mantener aranceles industriales',
  'event.party_izquierda_jornada.title': 'Repartir las horas de trabajo',
  'event.party_izquierda_jornada.body':
    'Tu bloque propone reducir la jornada sin bajar salarios. Cámaras empresarias cuestionan los costos de adaptación.',
  'event.party_izquierda_jornada.choice_a': 'Reducir la jornada por ley',
  'event.party_izquierda_jornada.choice_b': 'Probar acuerdos en sectores piloto',
  'event.party_izquierda_jornada.choice_c': 'Priorizar incentivos a la contratación',
  'event.party_izquierda_banca.title': 'El debate sobre la banca',
  'event.party_izquierda_banca.body':
    'Tu espacio plantea mayor control público del crédito. Ahorradores y bancos exigen garantías sobre los depósitos.',
  'event.party_izquierda_banca.choice_a': 'Impulsar banca pública unificada',
  'event.party_izquierda_banca.choice_b': 'Ampliar crédito público con auditorías',
  'event.party_izquierda_banca.choice_c': 'Conservar el esquema bancario actual',
  'event.party_federal_fondos.title': 'Reparto federal',
  'event.party_federal_fondos.body':
    'Los gobernadores piden revisar la coparticipación. El Tesoro nacional busca preservar recursos.',
  'event.party_federal_fondos.choice_a': 'Aumentar transferencias provinciales',
  'event.party_federal_fondos.choice_b': 'Pactar metas y reparto gradual',
  'event.party_federal_fondos.choice_c': 'Mantener los fondos en Nación',
  'event.party_federal_rutas.title': 'Conectar el interior',
  'event.party_federal_rutas.body':
    'Las provincias proponen rutas y corredores productivos. Debés decidir cómo financiar las obras.',
  'event.party_federal_rutas.choice_a': 'Financiar corredores provinciales',
  'event.party_federal_rutas.choice_b': 'Compartir costos con las provincias',
  'event.party_federal_rutas.choice_c': 'Concesionar los corredores',
  // ─── WORLD SIMULATION CARDS ───
  'event.pandemia_brote.title': 'Detectan un virus desconocido en el país',
  'event.pandemia_brote.body':
    'Salud confirma los primeros casos de un virus de contagio veloz. Los infectólogos piden definir ya cómo responder.',
  'event.pandemia_brote.choice_a': 'Cuarentena estricta en todo el país',
  'event.pandemia_brote.choice_b': 'Cuidados focalizados y testeos masivos',
  'event.pandemia_brote.choice_c': 'Minimizar el riesgo y seguir abiertos',
  'event.pandemia_brote.choice_d': 'Que cada ministro diga lo suyo',
  'event.pandemia_politica_001.title': 'El comité de expertos pide definir la estrategia',
  'event.pandemia_politica_001.body':
    'Los infectólogos reclaman una política sanitaria clara antes de que la curva se dispare. Cada día sin definiciones cuesta vidas.',
  'event.pandemia_politica_001.choice_a': 'Cuarentena estricta y cierre de actividades',
  'event.pandemia_politica_001.choice_b': 'Cuidados focalizados y rastreo de contactos',
  'event.pandemia_politica_001.choice_c': 'Reabrir todo y convivir con el virus',
  'event.pandemia_politica_001.choice_d': 'Que cada ministro diga otra cosa',
  'event.pandemia_politica_002.title': 'La curva de contagios obliga a una nueva decisión',
  'event.pandemia_politica_002.body':
    'Los casos cambian de tendencia y los gobernadores presionan por una respuesta nacional. El Gabinete se reúne de urgencia.',
  'event.pandemia_politica_002.choice_a': 'Cuarentena estricta y cierre de actividades',
  'event.pandemia_politica_002.choice_b': 'Cuidados focalizados y rastreo de contactos',
  'event.pandemia_politica_002.choice_c': 'Reabrir todo y convivir con el virus',
  'event.pandemia_politica_002.choice_d': 'Que cada ministro diga otra cosa',
  'event.pandemia_politica_003.title': 'Expertos y gobernadores piden revisar las medidas',
  'event.pandemia_politica_003.body':
    'Las restricciones llevan meses y el cansancio crece en todo el país. Hay que decidir si se mantienen, se ajustan o se abandonan.',
  'event.pandemia_politica_003.choice_a': 'Cuarentena estricta y cierre de actividades',
  'event.pandemia_politica_003.choice_b': 'Cuidados focalizados y rastreo de contactos',
  'event.pandemia_politica_003.choice_c': 'Reabrir todo y convivir con el virus',
  'event.pandemia_politica_003.choice_d': 'Que cada ministro diga otra cosa',
  'event.pandemia_politica_004.title': 'Cansancio social: hora de redefinir la estrategia',
  'event.pandemia_politica_004.body':
    'Las encuestas muestran una sociedad agotada por la pandemia. La Casa Rosada debe elegir el rumbo para el próximo tramo.',
  'event.pandemia_politica_004.choice_a': 'Cuarentena estricta y cierre de actividades',
  'event.pandemia_politica_004.choice_b': 'Cuidados focalizados y rastreo de contactos',
  'event.pandemia_politica_004.choice_c': 'Reabrir todo y convivir con el virus',
  'event.pandemia_politica_004.choice_d': 'Que cada ministro diga otra cosa',
  'event.pandemia_vacunas.title': 'Llegan las ofertas de vacunas: ¿a quién le compramos?',
  'event.pandemia_vacunas.body':
    'Tres potencias ofrecen dosis a cambio de alineamiento político. Los laboratorios exigen una respuesta esta semana.',
  'event.pandemia_vacunas.choice_a': 'Comprar Pfizer a Estados Unidos',
  'event.pandemia_vacunas.choice_b': 'Comprar Sputnik a Rusia',
  'event.pandemia_vacunas.choice_c': 'Comprar Sinopharm a China',
  'event.pandemia_vacunas.choice_d': 'Esperar el mecanismo COVAX',
  'event.pandemia_vacunatorio_vip.title': 'Escándalo: funcionarios se vacunaron sin turno',
  'event.pandemia_vacunatorio_vip.body':
    'Un periodista revela que allegados al Gobierno recibieron dosis antes que el personal de salud. La oposición pide renuncias.',
  'event.pandemia_vacunatorio_vip.choice_a': 'Echar al ministro de Salud',
  'event.pandemia_vacunatorio_vip.choice_b': 'Defender al ministro',
  'event.pandemia_vacunatorio_vip.choice_c': 'Encubrir y desmentir la nota',
  'event.pandemia_hospitales.title': 'Colapsan las terapias intensivas',
  'event.pandemia_hospitales.body':
    'Las camas críticas escasean y los médicos advierten que no dan abasto. Hay que decidir de dónde salen los recursos.',
  'event.pandemia_hospitales.choice_a': 'Construir hospitales de campaña',
  'event.pandemia_hospitales.choice_b': 'Pedirle ayuda logística al Ejército',
  'event.pandemia_hospitales.choice_c': 'Esperar a que la ola pase',
  'event.pandemia_marcha_anticuarentena.title': 'Marcha multitudinaria contra la cuarentena',
  'event.pandemia_marcha_anticuarentena.body':
    'Miles de personas sin barbijo copan el Obelisco y exigen abrir todo. Las fuerzas de seguridad esperan órdenes.',
  'event.pandemia_marcha_anticuarentena.choice_a': 'Reprimir la marcha',
  'event.pandemia_marcha_anticuarentena.choice_b': 'Permitir la protesta',
  'event.pandemia_marcha_anticuarentena.choice_c': 'Relajar las restricciones',
  'event.guerra_tropas_001.title': 'El Estado Mayor pide refuerzos para el frente',
  'event.guerra_tropas_001.body':
    'Los comandos advierten que las tropas desplegadas no alcanzan. Reclaman una decisión antes de que el frente ceda.',
  'event.guerra_tropas_001.choice_a': 'Enviar 5.000 soldados más',
  'event.guerra_tropas_001.choice_b': 'Enviar 20.000 soldados',
  'event.guerra_tropas_001.choice_c': 'Mantener las posiciones actuales',
  'event.guerra_tropas_001.choice_d': 'Retirarnos del conflicto',
  'event.guerra_tropas_002.title': 'Los comandos presionan por más soldados',
  'event.guerra_tropas_002.body':
    'El Ejército pide más hombres para sostener las posiciones conquistadas. En la calle crece el temor a un nuevo envío.',
  'event.guerra_tropas_002.choice_a': 'Enviar 5.000 soldados más',
  'event.guerra_tropas_002.choice_b': 'Enviar 20.000 soldados',
  'event.guerra_tropas_002.choice_c': 'Mantener las posiciones actuales',
  'event.guerra_tropas_002.choice_d': 'Retirarnos del conflicto',
  'event.guerra_tropas_003.title': 'El frente se estanca: ¿enviamos más tropas?',
  'event.guerra_tropas_003.body':
    'La guerra se empantana y los generales prometen un avance con más efectivos. Los familiares reclaman el regreso de los soldados.',
  'event.guerra_tropas_003.choice_a': 'Enviar 5.000 soldados más',
  'event.guerra_tropas_003.choice_b': 'Enviar 20.000 soldados',
  'event.guerra_tropas_003.choice_c': 'Mantener las posiciones actuales',
  'event.guerra_tropas_003.choice_d': 'Retirarnos del conflicto',
  'event.guerra_tropas_004.title': 'Última ofensiva: el Ejército pide un gran refuerzo',
  'event.guerra_tropas_004.body':
    'El Estado Mayor propone una ofensiva decisiva si se envían refuerzos masivos. La alternativa es sostener o retirarse.',
  'event.guerra_tropas_004.choice_a': 'Enviar 5.000 soldados más',
  'event.guerra_tropas_004.choice_b': 'Enviar 20.000 soldados',
  'event.guerra_tropas_004.choice_c': 'Mantener las posiciones actuales',
  'event.guerra_tropas_004.choice_d': 'Retirarnos del conflicto',
  'event.guerra_reclutamiento.title': 'El Ejército propone el servicio militar obligatorio',
  'event.guerra_reclutamiento.body':
    'Faltan soldados en el frente y el Estado Mayor pide reinstaurar la conscripción. Las madres de los jóvenes ya se movilizan.',
  'event.guerra_reclutamiento.choice_a': 'Reclutamiento obligatorio para todos',
  'event.guerra_reclutamiento.choice_b': 'Convocar solo voluntarios',
  'event.guerra_reclutamiento.choice_c': 'No reclutar a nadie más',
  'event.guerra_heridos.title': 'Vuelven los heridos de guerra y nadie los atiende',
  'event.guerra_heridos.body':
    'Veteranos heridos reclaman atención en hospitales militares colapsados. Sus familiares cortan la avenida frente al Ministerio de Defensa.',
  'event.guerra_heridos.choice_a': 'Financiar hospitales y pensiones',
  'event.guerra_heridos.choice_b': 'Ignorar el reclamo',
  'event.guerra_heridos.choice_c': 'Un homenaje oficial sin fondos',
  'event.guerra_armas_eeuu.title': 'Washington ofrece armas... con factura',
  'event.guerra_armas_eeuu.body':
    'El Pentágono ofrece misiles y repuestos para el frente. Eso sí: pago al contado y una foto sonriente en el Salón Oval.',
  'event.guerra_armas_eeuu.choice_a': 'Comprar el paquete completo',
  'event.guerra_armas_eeuu.choice_b': 'Quedarse con el stock usado, que sale más barato',
  'event.guerra_armas_eeuu.choice_c': 'Declinar: la soberanía no se compra en cuotas',
  'event.guerra_armas_rusia.title': 'Moscú tiene armamento y pocas preguntas',
  'event.guerra_armas_rusia.body':
    'Un emisario ruso ofrece blindados y defensa antiaérea sin condiciones políticas. Washington ya cuenta los minutos para llamar.',
  'event.guerra_armas_rusia.choice_a': 'Comprar el armamento ruso',
  'event.guerra_armas_rusia.choice_b': 'Pagar con granos y carne',
  'event.guerra_armas_rusia.choice_c': 'Rechazar la oferta',
  'event.guerra_vaticano.title': 'El Vaticano se ofrece como mediador',
  'event.guerra_vaticano.body':
    'Desde Roma proponen una mesa de diálogo discreta entre las partes. El Papa promete rezar; los generales prometen no hacer caso.',
  'event.guerra_vaticano.choice_a': 'Aceptar la mediación y retirar las tropas',
  'event.guerra_vaticano.choice_b': 'Aceptar una pausa táctica',
  'event.guerra_vaticano.choice_c': 'Rechazar: esto se resuelve en el campo',
  'event.guerra_onu_alto_fuego.title': 'La ONU vota un alto el fuego',
  'event.guerra_onu_alto_fuego.body':
    'El Consejo de Seguridad aprueba una resolución exigiendo cesar las hostilidades. Tras horas de discursos, nadie sabe quién la va a cumplir.',
  'event.guerra_onu_alto_fuego.choice_a': 'Acatar la resolución y retirarnos',
  'event.guerra_onu_alto_fuego.choice_b': 'Acatar a medias: bajar la intensidad',
  'event.guerra_onu_alto_fuego.choice_c': 'Ignorar la resolución',
  'event.guerra_bonos.title': 'El ministerio propone bonos de guerra',
  'event.guerra_bonos.body':
    'La guerra se come las arcas y el ministro tiene una idea: pedirle plata prestada al patriotismo. El mercado lo mira con cara de póker.',
  'event.guerra_bonos.choice_a': 'Emitir bonos patrióticos',
  'event.guerra_bonos.choice_b': 'Subir retenciones a las exportaciones',
  'event.guerra_bonos.choice_c': 'Imprimir billetes y rezar',
  'event.guerra_propaganda.title': '"Estamos ganando": el relato del frente',
  'event.guerra_propaganda.body':
    'El Ministerio de Defensa quiere un parte de guerra optimista. Los corresponsales, en cambio, mandan fotos de camiones de evacuación.',
  'event.guerra_propaganda.choice_a': 'Censurar los partes independientes',
  'event.guerra_propaganda.choice_b': 'Dejar que la prensa cuente todo',
  'event.guerra_propaganda.choice_c': 'Anunciar una victoria inminente',
  'event.guerra_bloqueo_naval.title': 'La Armada propone un bloqueo naval',
  'event.guerra_bloqueo_naval.body':
    'Los almirantes aseguran que cortar el abastecimiento enemigo por mar acelera la guerra. Hace décadas que no mueven la flota, pero están muy entusiasmados.',
  'event.guerra_bloqueo_naval.choice_a': 'Ordenar el bloqueo total',
  'event.guerra_bloqueo_naval.choice_b': 'Solo escoltar los convoyes propios',
  'event.guerra_bloqueo_naval.choice_c': 'Mantener la flota en puerto',
  'event.guerra_apoyo_vecinos.title': 'Los vecinos ofrecen apoyo logístico',
  'event.guerra_apoyo_vecinos.body':
    'Brasilia ofrece un corredor de abastecimiento y Santiago, un hospital de campaña y una pista aérea. Nadie dice cuánto cobra el favor.',
  'event.guerra_apoyo_vecinos.choice_a': 'Aceptar el corredor logístico de Brasil',
  'event.guerra_apoyo_vecinos.choice_b': 'Aceptar el hospital y la pista de Chile',
  'event.guerra_apoyo_vecinos.choice_c': 'Agradecer y rechazar: la guerra es nuestra',
  'event.guerra_protesta_conscriptos.title': 'Marchan las madres de los conscriptos',
  'event.guerra_protesta_conscriptos.body':
    'Miles de madres copan las plazas del interior: sus hijos fueron al frente con un fusil y un bolsillo de galletitas. Piden que los traigan de vuelta.',
  'event.guerra_protesta_conscriptos.choice_a': 'Reducir el cupo de reclutas',
  'event.guerra_protesta_conscriptos.choice_b': 'Mantener el cupo y mandar a la policía',
  'event.guerra_protesta_conscriptos.choice_c': 'Eximir a los estudiantes universitarios',
  'event.guerra_sanciones.title': 'Amenazan con sanciones por la conducta en la guerra',
  'event.guerra_sanciones.body':
    'Washington y Bruselas advierten con sanciones si no se respetan las reglas de combate. La cancillería pide calma; el Ejército pide más municiones.',
  'event.guerra_sanciones.choice_a': 'Acatar las reglas y moderar las operaciones',
  'event.guerra_sanciones.choice_b': 'Desafiar a Occidente',
  'event.guerra_sanciones.choice_c': 'Buscar el paraguas de Moscú y Pekín',
  'event.guerra_espias.title': 'Se filtran los planes de operaciones',
  'event.guerra_espias.body':
    'Un diario publica el cronograma completo de la próxima ofensiva. El enemigo agradece la gentileza y ya reubicó sus fuerzas.',
  'event.guerra_espias.choice_a': 'Purgar el Estado Mayor',
  'event.guerra_espias.choice_b': 'Contraespionaje con ayuda de la CIA',
  'event.guerra_espias.choice_c': 'Culpar a la oposición',
  'event.guerra_mision_paz_onu.title': 'La ONU pide cascos azules argentinos',
  'event.guerra_mision_paz_onu.body':
    'Naciones Unidas necesita un contingente para vigilar un alto el fuego en otro continente. Los cascos azules, dicen, son para la paz. Los sueldos, para el Tesoro.',
  'event.guerra_mision_paz_onu.choice_a': 'Enviar un contingente completo',
  'event.guerra_mision_paz_onu.choice_b': 'Enviar solo médicos y logística',
  'event.guerra_mision_paz_onu.choice_c': 'Declinar la invitación',
  'event.guerra_coalicion_usa.title': 'Washington arma una coalición y nos invita',
  'event.guerra_coalicion_usa.body':
    'La Casa Blanca organiza una coalición militar en el extranjero y quiere a la Argentina en la foto. Los créditos vienen incluidos; los ataúdes, también.',
  'event.guerra_coalicion_usa.choice_a': 'Unirse a la coalición',
  'event.guerra_coalicion_usa.choice_b': 'Aportar una contribución simbólica',
  'event.guerra_coalicion_usa.choice_c': 'Rechazar la invitación',
  'event.comercio_mercosur_ue.title': 'La UE ofrece cerrar el acuerdo con el Mercosur',
  'event.comercio_mercosur_ue.body':
    'Bruselas propone firmar el tratado de libre comercio tras dos décadas de negociación. Industriales y ambientalistas están divididos.',
  'event.comercio_mercosur_ue.choice_a': 'Firmar el acuerdo completo',
  'event.comercio_mercosur_ue.choice_b': 'Renegociar con cláusulas de protección',
  'event.comercio_mercosur_ue.choice_c': 'Rechazar el tratado',
  'event.comercio_swap_china.title': 'China ofrece ampliar el swap de monedas',
  'event.comercio_swap_china.body':
    'Pekín propone ampliar el swap a cambio de más acceso a recursos y obras de infraestructura. Washington mira con recelo.',
  'event.comercio_swap_china.choice_a': 'Aceptar el swap y las obras',
  'event.comercio_swap_china.choice_b': 'Aceptar solo el swap, sin las obras',
  'event.comercio_swap_china.choice_c': 'Rechazar la oferta',
  'event.comercio_tlc_eeuu.title': 'Washington propone un tratado de libre comercio',
  'event.comercio_tlc_eeuu.body':
    'La Casa Blanca ofrece aranceles cero para productos argentinos si se abre el mercado local. La industria nacional teme una invasión de importaciones.',
  'event.comercio_tlc_eeuu.choice_a': 'Firmar el tratado',
  'event.comercio_tlc_eeuu.choice_b': 'Negociar un acuerdo sectorial',
  'event.comercio_tlc_eeuu.choice_c': 'Rechazar y proteger la industria',
  'event.comercio_petroleo_venezuela.title': 'Caracas ofrece petróleo a cambio de alimentos',
  'event.comercio_petroleo_venezuela.body':
    'Venezuela propone un trueque de crudo por maquinaria y alimentos argentinos. Washington advierte sobre sanciones secundarias.',
  'event.comercio_petroleo_venezuela.choice_a': 'Aceptar el trueque',
  'event.comercio_petroleo_venezuela.choice_b': 'Rechazar el trueque',
  'event.comercio_medicos_cuba.title': 'Cuba ofrece médicos a cambio de alimentos',
  'event.comercio_medicos_cuba.body':
    'La Habana propone enviar brigadas sanitarias a los barrios más pobres. La oposición denuncia una intromisión ideológica.',
  'event.comercio_medicos_cuba.choice_a': 'Recibir las brigadas médicas',
  'event.comercio_medicos_cuba.choice_b': 'Rechazar la propuesta',
  'event.comercio_iran.title': 'Teherán ofrece un acuerdo comercial',
  'event.comercio_iran.body':
    'Irán propone comprar granos y carne con crédito a largo plazo. Estados Unidos amenaza con represalias financieras.',
  'event.comercio_iran.choice_a': 'Firmar el acuerdo comercial',
  'event.comercio_iran.choice_b': 'Rechazar el acuerdo',
  'event.comercio_rusia_energia.title': 'Rusia ofrece energía nuclear y gas',
  'event.comercio_rusia_energia.body':
    'Moscú propone construir una central y vender gas con descuento. Los mercados ven con desconfianza el giro hacia el este.',
  'event.comercio_rusia_energia.choice_a': 'Firmar el acuerdo energético',
  'event.comercio_rusia_energia.choice_b': 'Rechazar la oferta',
  'event.comercio_brics.title': 'Los BRICS invitan a la Argentina a sumarse',
  'event.comercio_brics.body':
    'Pekín y Moscú ofrecen un lugar en el bloque con acceso a financiamiento alternativo. Washington y Bruselas advierten que lo tomarían como un giro de alineamiento.',
  'event.comercio_brics.choice_a': 'Sumarse a los BRICS',
  'event.comercio_brics.choice_b': 'Pedir estatus de observador',
  'event.comercio_brics.choice_c': 'Declinar la invitación',
  'event.comercio_gas_bolivia.title': 'Bolivia pide renegociar el contrato de gas',
  'event.comercio_gas_bolivia.body':
    'La Paz exige mejores precios y amenaza con cortar el suministro en invierno. La industria argentina depende del gas boliviano.',
  'event.comercio_gas_bolivia.choice_a': 'Firmar un nuevo contrato de gas',
  'event.comercio_gas_bolivia.choice_b': 'Buscar otros proveedores',
  'event.comercio_gas_chile.title': 'Chile propone un gasoducto binacional',
  'event.comercio_gas_chile.body':
    'Santiago ofrece comprar gas de Vaca Muerta a través de un nuevo gasoducto. Las provincias cordilleranas reclaman regalías.',
  'event.comercio_gas_chile.choice_a': 'Firmar el acuerdo gasífero',
  'event.comercio_gas_chile.choice_b': 'Reservar el gas para el mercado interno',
  'event.comercio_puerto_uruguay.title': 'Uruguay ofrece un puerto para las exportaciones',
  'event.comercio_puerto_uruguay.body':
    'Montevideo propone una terminal de aguas profundas para la carga argentina. Los gremios portuarios locales se oponen.',
  'event.comercio_puerto_uruguay.choice_a': 'Usar el puerto uruguayo',
  'event.comercio_puerto_uruguay.choice_b': 'Priorizar los puertos argentinos',
  'event.comercio_itaipu_paraguay.title': 'Paraguay ofrece energía a precio preferencial',
  'event.comercio_itaipu_paraguay.body':
    'Asunción propone vender energía excedente a cambio de acuerdos sobre las represas compartidas. Los industriales celebran y los técnicos dudan.',
  'event.comercio_itaipu_paraguay.choice_a': 'Firmar el acuerdo energético',
  'event.comercio_itaipu_paraguay.choice_b': 'Rechazar la oferta',
  'event.comercio_brasil_industria.title': 'Brasil propone un pacto industrial automotriz',
  'event.comercio_brasil_industria.body':
    'Brasilia ofrece integrar las cadenas de valor del sector automotor y metalmecánico. Los sindicatos temen perder empleos.',
  'event.comercio_brasil_industria.choice_a': 'Firmar el pacto industrial',
  'event.comercio_brasil_industria.choice_b': 'Negociar cuotas por sector',
  'event.comercio_brasil_industria.choice_c': 'Rechazar y proteger el empleo local',
  'event.diplomacia_embajador_eeuu.title': 'El embajador de EE.UU. critica los acuerdos con China',
  'event.diplomacia_embajador_eeuu.body':
    'El embajador estadounidense advierte que el giro hacia Oriente tendrá consecuencias. La Cancillería evalúa cómo responder.',
  'event.diplomacia_embajador_eeuu.choice_a': 'Pedir disculpas y calmar a Washington',
  'event.diplomacia_embajador_eeuu.choice_b': 'Desafiar al embajador en público',
  'event.vecinos_cumbre_mercosur.title': 'Cumbre del Mercosur: todos quieren la foto',
  'event.vecinos_cumbre_mercosur.body':
    'Los presidentes del bloque llegan a la cumbre. Hay un arancel externo común que nadie respeta y una declaración final que nadie leerá.',
  'event.vecinos_cumbre_mercosur.choice_a': 'Ser anfitrión y pagar el catering',
  'event.vecinos_cumbre_mercosur.choice_b': 'Asistir y dar cátedra de arancel externo',
  'event.vecinos_cumbre_mercosur.choice_c': 'Mandar al canciller y quedarse en casa',
  'event.vecinos_hielos_continentales.title': 'Los Hielos Continentales, otra vez',
  'event.vecinos_hielos_continentales.body':
    'Santiago y Buenos Aires discrepan sobre dónde termina la frontera... en un glaciar que se derrite todos los años. Los mapas de ambos países ya no coinciden.',
  'event.vecinos_hielos_continentales.choice_a': 'Ratificar el acuerdo limítrofe',
  'event.vecinos_hielos_continentales.choice_b': 'Defender el mapa argentino a rajatabla',
  'event.vecinos_hielos_continentales.choice_c': 'Enviar gendarmes al glaciar',
  'event.vecinos_papeleras_puente.title': 'Corte del puente por las papeleras',
  'event.vecinos_papeleras_puente.body':
    'Asambleístas de Gualeguaychú vuelven a cortar el puente hacia Uruguay por la planta de celulosa. Los camiones se acumulan y Montevideo reclama.',
  'event.vecinos_papeleras_puente.choice_a': 'Respaldar el corte',
  'event.vecinos_papeleras_puente.choice_b': 'Despejar el puente con Gendarmería',
  'event.vecinos_papeleras_puente.choice_c': 'Ofrecer monitoreo ambiental conjunto',
  'event.vecinos_triple_frontera.title': 'Contrabando en la Triple Frontera',
  'event.vecinos_triple_frontera.body':
    'Un informe revela que por la triple frontera pasa de todo: electrónica, cigarrillos y armas. Los camiones ni siquiera frenan para saludar.',
  'event.vecinos_triple_frontera.choice_a': 'Operativo conjunto con Paraguay',
  'event.vecinos_triple_frontera.choice_b': 'Hacer la vista gorda y cobrar peajes',
  'event.vecinos_triple_frontera.choice_c': 'Escáneres compartidos con Brasil',
  'event.vecinos_migracion_bolivia.title': 'La migración boliviana divide la opinión',
  'event.vecinos_migracion_bolivia.body':
    'Cada vez más familias bolivianas se instalan en los barrios y en los talleres del conurbano. En la radio, el tema ocupa seis horas por día.',
  'event.vecinos_migracion_bolivia.choice_a': 'Lanzar una regularización masiva',
  'event.vecinos_migracion_bolivia.choice_b': 'Endurecer los controles fronterizos',
  'event.vecinos_migracion_bolivia.choice_c': 'Cobrar la atención sanitaria a extranjeros',
  'event.vecinos_crisis_bolivia.title': 'Crisis política en Bolivia: piden asilo',
  'event.vecinos_crisis_bolivia.body':
    'Un golpe de timón en La Paz deja a un ministro derrocado golpeando la puerta de nuestra embajada. El nuevo gobierno exige que no se la abramos.',
  'event.vecinos_crisis_bolivia.choice_a': 'Conceder el asilo',
  'event.vecinos_crisis_bolivia.choice_b': 'Reconocer al nuevo gobierno',
  'event.vecinos_crisis_bolivia.choice_c': 'Proponer una mediación regional',
  'event.vecinos_brasil_tensiones.title': 'El presidente brasileño critica nuestra política',
  'event.vecinos_brasil_tensiones.body':
    'Desde Brasilia, el presidente dice en una entrevista que la Argentina "no puede seguir así". La frase llega a todos los móviles del país antes del mediodía.',
  'event.vecinos_brasil_tensiones.choice_a': 'Responder con un tuit incendiario',
  'event.vecinos_brasil_tensiones.choice_b': 'Llamar por teléfono para bajar el tono',
  'event.vecinos_brasil_tensiones.choice_c': 'Poner aranceles a los autos brasileños',
  'event.vecinos_yacyreta.title': 'Paraguay reclama por la deuda de Yacyretá',
  'event.vecinos_yacyreta.body':
    'Asunción exige que se salde la deuda de la represa y que se pague mejor la energía. Cada vez que se enciende una lamparita, alguien manda una factura.',
  'event.vecinos_yacyreta.choice_a': 'Condonar la deuda',
  'event.vecinos_yacyreta.choice_b': 'Renegociar la tarifa a la baja',
  'event.vecinos_yacyreta.choice_c': 'Pagar con energía en lugar de dinero',
  'event.vecinos_refugiados_venezolanos.title': 'Llegan refugiados venezolanos a Ezeiza',
  'event.vecinos_refugiados_venezolanos.body':
    'Miles de familias venezolanas llegan con valijas y papeles a medio vencer. En Migraciones, la fila da dos vueltas al edificio.',
  'event.vecinos_refugiados_venezolanos.choice_a': 'Abrir las puertas con residencia exprés',
  'event.vecinos_refugiados_venezolanos.choice_b': 'Fijar un cupo mensual',
  'event.vecinos_refugiados_venezolanos.choice_c': 'Cerrar el ingreso',
  'event.vecinos_tunel_andino.title': 'Chile propone un túnel andino conjunto',
  'event.vecinos_tunel_andino.body':
    'Gracias a la buena relación, Santiago ofrece construir un túnel de baja altura para unir ambos lados de la cordillera. Mendoza ya sueña con camiones fluidos.',
  'event.vecinos_tunel_andino.choice_a': 'Construirlo con financiamiento compartido',
  'event.vecinos_tunel_andino.choice_b': 'Concesionarlo a un consorcio privado',
  'event.vecinos_tunel_andino.choice_c': 'Archivar el proyecto',
  'event.vecinos_copa_america.title': 'Copa América: ¿fútbol o diplomacia?',
  'event.vecinos_copa_america.body':
    'La Conmebol busca sede para el próximo torneo. Un buen penal vale más que mil comunicados, y el presidente lo sabe.',
  'event.vecinos_copa_america.choice_a': 'Postularse junto a Chile y Uruguay',
  'event.vecinos_copa_america.choice_b': 'Postularse en soledad con bombos y platillos',
  'event.vecinos_copa_america.choice_c': 'Ceder la sede y invertir en hospitales',
  'event.vecinos_extradicion.title': 'Chile pide la extradición de un fugitivo',
  'event.vecinos_extradicion.body':
    'La Justicia chilena reclama a un ex funcionario que vive tranquilamente en un departamento de Palermo. Dice que es perseguido político; Chile dice que es ladrón.',
  'event.vecinos_extradicion.choice_a': 'Extraditarlo',
  'event.vecinos_extradicion.choice_b': 'Dilatar el trámite en los tribunales',
  'event.vecinos_extradicion.choice_c': 'Concederle estatus de refugiado',
  'event.vecinos_brasil_devaluacion.title': 'Brasil devalúa y la industria argentina grita',
  'event.vecinos_brasil_devaluacion.body':
    'El real cae y los productos brasileños inundan el mercado local a precio de liquidación. Los industriales piden protección; el ministro pide paciencia.',
  'event.vecinos_brasil_devaluacion.choice_a': 'Devaluar el peso para competir',
  'event.vecinos_brasil_devaluacion.choice_b': 'Subsidiar a la industria nacional',
  'event.vecinos_brasil_devaluacion.choice_c': 'Activar salvaguardas arancelarias',
  'event.vecinos_brasil_credito.title': 'Brasil ofrece un crédito del BNDES',
  'event.vecinos_brasil_credito.body':
    'Brasilia, de muy buen humor con nosotros, propone financiar obras de infraestructura y respaldar nuestra postura ante el FMI. Es raro ver tanta generosidad sin letra chica.',
  'event.vecinos_brasil_credito.choice_a': 'Aceptar el crédito para infraestructura',
  'event.vecinos_brasil_credito.choice_b': 'Pedir respaldo ante el FMI',
  'event.vecinos_brasil_credito.choice_c': 'Agradecer y declinar por orgullo',
  'event.vecinos_chile_conflicto.title': 'Chile cierra el paso y escala la tensión',
  'event.vecinos_chile_conflicto.body':
    'Con las relaciones por el piso, Santiago clausura el paso de Cristo Redentor "por razones técnicas". Los camioneros varados ya lo llaman de otra manera.',
  'event.vecinos_chile_conflicto.choice_a': 'Responder cortando las exportaciones de gas',
  'event.vecinos_chile_conflicto.choice_b': 'Viajar a Santiago a negociar',
  'event.vecinos_chile_conflicto.choice_c': 'Denunciarlo ante el Mercosur',
  'event.seguridad_mano_dura.title': 'El clamor por más seguridad domina la agenda',
  'event.seguridad_mano_dura.body':
    'La inseguridad se dispara y los vecinos marchan con velas en las esquinas. El Gobierno debe elegir su receta.',
  'event.seguridad_mano_dura.choice_a': 'Mano dura: policía en cada barrio',
  'event.seguridad_mano_dura.choice_b': 'Prevención y empleo para jóvenes',
  'event.seguridad_mano_dura.choice_c': 'Culpar al gobierno anterior',
  'event.seguridad_gendarmeria_rosario.title': 'Balaceras en Rosario: piden gendarmes',
  'event.seguridad_gendarmeria_rosario.body':
    'Bandas narco disputan barrios enteros mientras la provincia pide ayuda federal. Los rosarinos reclaman presencia del Estado.',
  'event.seguridad_gendarmeria_rosario.choice_a': 'Enviar gendarmes a Rosario',
  'event.seguridad_gendarmeria_rosario.choice_b': 'Dejar el problema a la provincia',
  'event.provincia_amba_contagios.title': 'El AMBA concentra los contagios',
  'event.provincia_amba_contagios.body':
    'El conurbano y la Capital registran más de la mitad de los casos. El gobernador pide coordinar las medidas.',
  'event.provincia_amba_contagios.choice_a': 'Cerrar el AMBA por completo',
  'event.provincia_amba_contagios.choice_b': 'Que decida el gobernador',
  'event.provincia_tucuman_hospitales.title': 'Tucumán: hospitales al límite y sin insumos',
  'event.provincia_tucuman_hospitales.body':
    'Médicos y enfermeros paran en los hospitales públicos por falta de insumos y salarios atrasados. El gobernador pide fondos a Nación.',
  'event.provincia_tucuman_hospitales.choice_a': 'Girar fondos de emergencia',
  'event.provincia_tucuman_hospitales.choice_b': 'Exigir que la provincia se arregle',
  'event.provincia_vaca_muerta_paro.title': 'Paro petrolero paraliza Vaca Muerta',
  'event.provincia_vaca_muerta_paro.body':
    'Los petroleros neuquinos frenan la producción reclamando mejoras salariales. Las exportaciones de crudo y gas se resienten.',
  'event.provincia_vaca_muerta_paro.choice_a': 'Ceder a los reclamos salariales',
  'event.provincia_vaca_muerta_paro.choice_b': 'Declarar esencial la actividad',
  'event.provincia_vaca_muerta_paro.choice_c': 'Mediar con las operadoras',
  'event.provincia_cordoba_campo.title': 'El campo cordobés entra en pie de guerra',
  'event.provincia_cordoba_campo.body':
    'Productores cordobeses amenazan con un paro agropecuario por las retenciones. Los tractorazos ya cortan las rutas.',
  'event.provincia_cordoba_campo.choice_a': 'Bajar las retenciones',
  'event.provincia_cordoba_campo.choice_b': 'Sostener las retenciones',
  'event.provincia_cordoba_campo.choice_c': 'Abrir una mesa de diálogo',
  'event.provincia_mendoza_frontera.title': 'Contrabando y narcotráfico en la frontera con Chile',
  'event.provincia_mendoza_frontera.body':
    'Gendarmería detecta pasos clandestinos por la cordillera mendocina. Santiago pide coordinar los controles.',
  'event.provincia_mendoza_frontera.choice_a': 'Reforzar la frontera junto a Chile',
  'event.provincia_mendoza_frontera.choice_b': 'Cerrar el paso unilateralmente',
  'event.provincia_mendoza_frontera.choice_c': 'Hacer la vista gorda',
  'event.seguridad_saqueos.title': 'Saqueos en supermercados del conurbano',
  'event.seguridad_saqueos.body':
    'Grupos de personas arrasan comercios mientras los precios suben y la policía no da abasto. Los comerciantes piden orden.',
  'event.seguridad_saqueos.choice_a': 'Reprimir con fuerzas federales',
  'event.seguridad_saqueos.choice_b': 'Repartir ayuda alimentaria urgente',

  'event.cri_debt_004.title': '¡Default declarado: el mundo nos mira!',
  'event.cri_debt_004.body':
    'Vence el bono y la caja está vacía. Los bancos de inversión ya redactaron el comunicado. Falta que vos hables primero.',
  'event.cri_debt_004.choice_a': 'Declarar el default con cadena nacional y discurso patriótico',
  'event.cri_debt_004.choice_b': 'Pagar el vencimiento con las reservas que quedan',
  'event.cri_debt_004.choice_c': 'Pedir 30 días de prórroga a los bonistas',
  'event.cri_debt_004.choice_d': 'Pagar con emisión y rezar para que no se note',

  'event.cri_debt_005.title': '¡Los buitres embargan una fragata!',
  'event.cri_debt_005.body':
    'Un juez de Ghana ordena retener la fragata insignia de la Armada en pleno puerto. Los fondos holdout piden el pago completo, con intereses y con moño.',
  'event.cri_debt_005.choice_a': 'Pagarles a los buitres lo que piden',
  'event.cri_debt_005.choice_b': 'Desconocer el fallo y gritar soberanía',
  'event.cri_debt_005.choice_c': 'Mandar un ejército de abogados a Accra',
  'event.cri_debt_005.choice_d': 'Organizar una colecta nacional para rescatar la fragata',

  'event.cri_debt_006.title': '¡Canje de deuda: el ministro promete alivio!',
  'event.cri_debt_006.body':
    'Economía arma un canje para patear vencimientos. Los acreedores quieren letra chica; el ministro, aplausos. Alguien va a pagar la diferencia.',
  'event.cri_debt_006.choice_a': 'Canje voluntario con bonos a plazos larguísimos',
  'event.cri_debt_006.choice_b': 'Canje compulsivo por ley, aunque se enojen los fondos',
  'event.cri_debt_006.choice_c': 'Canje con cupón atado al crecimiento del PBI',
  'event.cri_debt_006.choice_d': 'Patear los vencimientos para el próximo gobierno',

  'event.cri_debt_007.title': '¡Megacanje 2.0: comisiones de millones!',
  'event.cri_debt_007.body':
    'Un banco amigo ofrece reestructurar todo el paquete a cambio de honorarios que marean. El diario ya consiguió el contrato.',
  'event.cri_debt_007.choice_a': 'Firmar con el banco amigo y cruzar los dedos',
  'event.cri_debt_007.choice_b': 'Cancelar todo y denunciar las comisiones',
  'event.cri_debt_007.choice_c': 'Llamar a licitación transparente y esperar',
  'event.cri_debt_007.choice_d': 'Ejecutarlo a medias con un estudio de la familia',

  'event.cri_debt_008.title': '¡Cepo cambiario: nadie compra dólares!',
  'event.cri_debt_008.body':
    'Las reservas se desangran y la brecha con el blue ya es un cañón. Los economistas se pelean en la tele; vos tenés que decidir con qué cepo seguir.',
  'event.cri_debt_008.choice_a': 'Endurecer el cepo y cerrar todas las canillas',
  'event.cri_debt_008.choice_b': 'Liberar el cepo de golpe y que sea lo que Dios quiera',
  'event.cri_debt_008.choice_c': 'Cupo de 200 dólares por persona y recargo en la tarjeta',
  'event.cri_debt_008.choice_d': 'Hacerse el distraído con el blue y las cuevas',

  'event.cri_debt_009.title': '¡Corrida bancaria: colas hasta la plaza!',
  'event.cri_debt_009.body':
    'Los ahorristas hacen fila desde la madrugada. Los gerentes bajan las persianas por dentro. Todo el mundo recuerda diciembre de 2001.',
  'event.cri_debt_009.choice_a': 'Corralito: limitar retiros para frenar la sangría',
  'event.cri_debt_009.choice_b': 'Garantizar todos los depósitos con emisión',
  'event.cri_debt_009.choice_c': 'Feriado bancario de tres días por "mantenimiento de sistemas"',
  'event.cri_debt_009.choice_d': 'Salvataje de bancos con ayuda del FMI',

  'event.cri_debt_010.title': '¡Riesgo país récord: 3.000 puntos!',
  'event.cri_debt_010.body':
    'El riesgo país marca un récord y los tuiteros ya lo comparan con tu edad. Nadie nos presta ni para el colectivo.',
  'event.cri_debt_010.choice_a': 'Ajuste fiscal exprés para calmar a los mercados',
  'event.cri_debt_010.choice_b': 'Decir que el riesgo país es un invento de los mercados',
  'event.cri_debt_010.choice_c': 'Gira por Wall Street con traje y sonrisa',
  'event.cri_debt_010.choice_d': 'Recomprar bonos con reservas para bajar la tasa',

  'event.cri_debt_011.title': '¡Provincias en default: no pagan los bonos!',
  'event.cri_debt_011.body':
    'Tres gobernadores avisan que no hay plata para los bonos provinciales y que "Nación tiene que hacerse cargo". El gobernador de turno sonríe en la foto.',
  'event.cri_debt_011.choice_a': 'Rescate nacional con fondos del Tesoro',
  'event.cri_debt_011.choice_b': 'Dejar que las provincias se arreglen solas',
  'event.cri_debt_011.choice_c': 'Adelantar coparticipación a cambio de votos en el Congreso',
  'event.cri_debt_011.choice_d': 'Garantizar los bonos con regalías futuras',

  'event.cri_hyper_004.title': '¡Remarcadores: los precios cambian dos veces por día!',
  'event.cri_hyper_004.body':
    'Los empleados del súper corren con la etiquetadora y el precio de la leche sube mientras la ponés en el changuito. La gente ya compra sin mirar.',
  'event.cri_hyper_004.choice_a': 'Multar a las cadenas por remarcar',
  'event.cri_hyper_004.choice_b': 'Acuerdo de precios congelados por 60 días con las cadenas',
  'event.cri_hyper_004.choice_c': 'Ajuste monetario duro: tasas por las nubes',
  'event.cri_hyper_004.choice_d': 'Dejar que el mercado ajuste y llamarlo sinceramiento',

  'event.cri_hyper_005.title': '¡Las provincias imprimen su propia moneda!',
  'event.cri_hyper_005.body':
    'Tres provincias pagan sueldos con bonos que ellas mismas imprimen. Los kioscos los aceptan, los bancos no. La plata se parece cada vez más al Monopoly.',
  'event.cri_hyper_005.choice_a': 'Prohibir las cuasimonedas por decreto',
  'event.cri_hyper_005.choice_b': 'Tolerarlas y mirar para otro lado',
  'event.cri_hyper_005.choice_c': 'Aceptarlas para pagar impuestos federales',
  'event.cri_hyper_005.choice_d': 'Rescatarlas con un fondo de emergencia nacional',

  'event.cri_hyper_006.title': '¡Saqueos a supermercados: arde el conurbano!',
  'event.cri_hyper_006.body':
    'Colas de desesperados se llevan las góndolas enteras. Los comerciantes bajan las persianas y los intendentes te llaman cada diez minutos.',
  'event.cri_hyper_006.choice_a': 'Mandar fuerzas federales a los barrios',
  'event.cri_hyper_006.choice_b': 'Repartir bolsones de comida ya mismo',
  'event.cri_hyper_006.choice_c': 'Decir que no hay saqueos sino "compras desesperadas"',
  'event.cri_hyper_006.choice_d': 'Mesa de diálogo con intendentes y supermercadistas',

  'event.cri_hyper_007.title': '¡Proyecto para dolarizar: borremos el peso!',
  'event.cri_hyper_007.body':
    'Un diputado presenta un proyecto para eliminar el peso. La gente aplaude en los comentarios, los economistas lloran en los canales y el Banco Central cierra la persiana.',
  'event.cri_hyper_007.choice_a': 'Apoyar la dolarización total sin anestesia',
  'event.cri_hyper_007.choice_b': 'Rechazarla y defender el peso hasta el final',
  'event.cri_hyper_007.choice_c': 'Caja de conversión con tope de emisión',
  'event.cri_hyper_007.choice_d': 'Llamar a una consulta popular para repartir la culpa',

  'event.cri_hyper_008.title': '¡Le quitamos seis ceros a la moneda!',
  'event.cri_hyper_008.body':
    'El billete de un millón ya no alcanza ni para el pan. La Casa de Moneda propone volver a empezar con nuevo nombre, nuevo prócer y menos ceros.',
  'event.cri_hyper_008.choice_a': 'Nueva moneda sin seis ceros y emisión congelada',
  'event.cri_hyper_008.choice_b': 'Rebautizarla con un prócer y mucho marketing',
  'event.cri_hyper_008.choice_c': 'Quitar ceros solo en billetes y emitir de más',
  'event.cri_hyper_008.choice_d': 'Seguir con billetes de mayor denominación',

  'event.cri_hyper_009.title': '¡Precios máximos: el Estado fija la canasta!',
  'event.cri_hyper_009.body':
    'La góndola se vacía más rápido que el discurso. Los inspectores recorren los súper con planilla mientras los productos desaparecen.',
  'event.cri_hyper_009.choice_a': 'Congelar 300 productos con inspectores en cada súper',
  'event.cri_hyper_009.choice_b': 'Acuerdo con las 20 empresas más grandes',
  'event.cri_hyper_009.choice_c': 'Cerrar las exportaciones de alimentos',
  'event.cri_hyper_009.choice_d': 'Levantar los controles y confiar en la oferta y demanda',

  'event.cri_hyper_010.title': '¡Clubes de trueque: el nuevo mercado del barrio!',
  'event.cri_hyper_010.body':
    'Un kilo de pan por una hora de plomería, una gallina por un corte de pelo. La economía vuelve a la Edad Media y los clubes se llenan.',
  'event.cri_hyper_010.choice_a': 'Reconocer los clubes y darles monotributo social',
  'event.cri_hyper_010.choice_b': 'Reprimir el trueque y cobrarle impuestos',
  'event.cri_hyper_010.choice_c': 'Ignorarlos y apostar todo a estabilizar la moneda',
  'event.cri_hyper_010.choice_d': 'Pagar parte de los sueldos públicos en vales de trueque',

  'event.cri_hyper_011.title': '¡Los sindicatos exigen indexación salarial!',
  'event.cri_hyper_011.body':
    'La CGT amenaza con paro general si los sueldos no se ajustan por inflación todos los meses. Los empresarios responden que así la inflación nunca baja.',
  'event.cri_hyper_011.choice_a': 'Ceder la indexación mensual y que sea lo que Dios quiera',
  'event.cri_hyper_011.choice_b': 'Imponer un tope paritario a todos los gremios',
  'event.cri_hyper_011.choice_c': 'Bono fijo en negro, no remunerativo',
  'event.cri_hyper_011.choice_d': 'Pacto social con la CGT y los empresarios',
});
