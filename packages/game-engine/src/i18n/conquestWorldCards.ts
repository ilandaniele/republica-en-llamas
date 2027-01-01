import { flattenTexts } from './flattenTexts.js';
import type { TextTree } from './flattenTexts.js';
import { ATOM_CARDS_EN, ATOM_CARDS_ES } from './conquestAtomCards.js';
import { CRIME_CARDS_EN, CRIME_CARDS_ES } from './conquestCrime.js';
import { GLOBE_CARDS_EN, GLOBE_CARDS_ES } from './conquestGlobeCards.js';
import { GROUP_CARDS_EN, GROUP_CARDS_ES } from './conquestGroupCards.js';
import { MONEY_CARDS_EN, MONEY_CARDS_ES } from './conquestMoneyCards.js';
import { ABROAD_CARDS_EN, ABROAD_CARDS_ES } from './conquestAbroad.js';
import { PRISON_CARDS_EN, PRISON_CARDS_ES } from './conquestPrisonCards.js';
import { MOMENTS_EN, MOMENTS_ES } from './conquestWorldMoments.js';
import { STORIES_EN, STORIES_ES } from './conquestWorldStories.js';
import { TRADE_ENCOUNTERS_EN, TRADE_ENCOUNTERS_ES } from './conquestWorldTrades.js';
import { card } from './worldCardText.js';

const PREFIX = 'conquest.world.card';

const ENCOUNTERS_ES: TextTree = {
  market_queue: card(
    'La cola del mercado',
    'En {{place}} la fila de la verdulería da vuelta la esquina. Una vecina compara tickets: gastó lo mismo que la semana pasada y se lleva la mitad.',
    {
      listen: 'Hacer la cola y escuchar',
      organize: 'Organizar un reclamo en la puerta',
      pay: 'Pagarle la compra',
    },
  ),
  old_friend: card(
    'Alguien de tu infancia',
    'Te gritan tu apodo desde la vereda de enfrente. Es alguien de la primaria: ahora tiene un taller en {{place}}, conoce a medio mundo y anda con algunas deudas.',
    {
      take_job: 'Aceptar la changa que te ofrece',
      ask_contacts: 'Pedirle que te presente gente',
      lend: 'Prestarle plata; sabe devolver favores',
    },
  ),
  street_march: card(
    'Una marcha te cruza el paso',
    'Tres cuadras de gente avanzan por el centro de {{place}} con bombos y carteles hechos a mano. En la esquina, la policía se pone los cascos.',
    {
      join: 'Sumarte a la columna',
      film: 'Filmar todo y publicarlo',
      calm: 'Ponerte en el medio y pedir calma',
    },
  ),
  street_reporter: card(
    'Micrófono en la vereda',
    'Un móvil en vivo te frena en la peatonal de {{place}}. La cronista pregunta qué harías con los precios y te acerca el micrófono antes de que pienses la respuesta.',
    {
      honest: 'Decir la verdad, aunque caiga mal',
      spin: 'Decir lo que quieren escuchar',
      silent: 'Pasar de largo sin declarar',
    },
  ),
  street_thieves: card(
    'Dos en una moto',
    'Volvés tarde por una calle mal iluminada de {{place}}. Una moto sube a la vereda y te cierra el paso: quieren la billetera y el teléfono.',
    {
      hand_over: 'Entregar todo',
      fight: 'Resistirte',
      shout: 'Gritar y correr hacia la avenida',
    },
  ),
  neighbourhood_meeting: card(
    'Reunión en la sociedad de fomento',
    'Cuarenta vecinos de {{place}} discuten bajo un tubo que titila. Faltan luces en la calle, sobran robos y alguien propone que hables.',
    {
      promise: 'Prometer luminarias y pagar las primeras',
      organize_watch: 'Organizar una red de avisos entre vecinos',
      listen_only: 'Escuchar y tomar nota',
    },
  ),
  drought_farmer: card(
    'Meses sin lluvia',
    '{{place}}: un productor te muestra la tierra partida y el tanque con dos dedos de agua. Si no llueve este mes, dice, vende lo que queda.',
    {
      lend_hand: 'Pagar un camión de agua y ayudar',
      tell_press: 'Llevar la historia a los medios',
      move_on: 'Desearle suerte y seguir viaje',
    },
  ),
  land_dispute: card(
    'Un alambrado en disputa',
    '{{place}}: el dueño tiene una orden de desalojo. Las familias del otro lado del alambre tienen tres generaciones en el lugar y ningún papel.',
    {
      back_owner: 'Respaldar al dueño, que paga el favor',
      back_families: 'Ponerte del lado de las familias',
      mediate: 'Pagar un mediador y sentarlos a hablar',
    },
  ),
  guard_at_gate: card(
    'La guardia de la entrada',
    '{{place}}: el suboficial de la barrera lleva doce horas parado. Revisa tus documentos sin apuro y se queja de que el presupuesto no alcanza ni para borceguíes.',
    {
      chat: 'Quedarte a charlar',
      ask_budget: 'Preguntar en qué se va la plata',
      leave: 'Saludar y seguir',
    },
  ),
  young_recruit: card(
    'La carta de un recluta',
    '{{place}}: un soldado de diecinueve años te alcanza una carta. Cuenta castigos y comida en mal estado. Quiere que llegue a su madre, o a quien pueda hacer algo.',
    {
      carry_letter: 'Llevarle la carta a la madre',
      publish_letter: 'Publicarla con el nombre tachado',
      advise: 'Aconsejarle cómo hacer la denuncia',
    },
  ),
  dock_strike: card(
    'Paro en los muelles',
    '{{place}}: las grúas están quietas desde el lunes. El gremio pide seguridad después de un accidente y la empresa ofrece doble jornal a quien entre a trabajar.',
    {
      back_strike: 'Apoyar el paro en el portón',
      cross_line: 'Cobrar el doble jornal y entrar',
      bring_food: 'Llevar comida para la olla',
    },
  ),
  smuggler_offer: card(
    'Un bulto sin remito',
    '{{place}}: un hombre muy amable pregunta si podés llevar una caja hasta la próxima ciudad. No dice qué tiene. Dice cuánto paga, y es mucho.',
    {
      accept: 'Llevar la caja y no preguntar',
      report: 'Denunciarlo en la aduana',
      refuse: 'Decir que no',
    },
  ),
  campus_assembly: card(
    'Asamblea en el patio',
    '{{place}}: la asamblea lleva tres horas y va por el orador número veintidós. Discuten el presupuesto, el boleto y si se vota hoy o se pasa a cuarto intermedio.',
    {
      speak: 'Pedir la palabra',
      listen_students: 'Escuchar hasta el final',
      donate_books: 'Donar libros para la biblioteca',
    },
  ),
  old_professor: card(
    'Un profesor con memoria',
    '{{place}}: un profesor jubilado sigue yendo todos los días al bar de la facultad. Vio pasar once ministros de Economía y los puntúa a todos. Ninguno aprueba.',
    {
      learn: 'Pedirle consejos y anotar',
      invite: 'Pagarle el viaje para dar charlas',
      argue: 'Discutirle las notas',
    },
  ),
  pilgrims: card(
    'Gente que llega a pie',
    '{{place}}: llega un grupo que caminó toda la noche. Algunos vienen a pedir trabajo, otros a agradecer, y casi todos con ampollas.',
    {
      walk_along: 'Caminar con ellos el último tramo',
      give_water: 'Repartir agua y vendas',
      take_photo: 'Sacarte una foto con el grupo',
    },
  ),
  shared_table: card(
    'Una mesa para todos',
    '{{place}}: vecinos de distintas creencias comparten un almuerzo una vez por mes. La regla es simple: cada uno trae un plato y nadie trata de convencer a nadie.',
    {
      sit_down: 'Sentarte a comer con ellos',
      bring_donations: 'Llevar mercadería para el comedor',
      make_speech: 'Aprovechar para dar un discurso',
    },
  ),
  stranded_family: card(
    'Una familia sin papeles',
    '{{place}}: una pareja con dos chicos espera desde ayer. Les falta un sello, la oficina cerró temprano y la noche viene fría.',
    {
      host: 'Pagarles una pieza y la comida',
      guide: 'Explicarles el trámite paso a paso',
      call_guards: 'Avisar a los guardias',
    },
  ),
  picket_line: card(
    'Cubiertas en el portón',
    '{{place}}: despidieron a treinta y los demás cortaron el ingreso. La empresa busca a alguien de afuera que les acerque una oferta.',
    {
      join_picket: 'Quedarte en el piquete',
      carry_offer: 'Cobrar por llevar la oferta',
      find_deal: 'Poner plata y tiempo para un acuerdo',
    },
  ),
  site_accident: card(
    'Suena la sirena de la planta',
    '{{place}}: hubo un derrumbe y quedaron tres operarios adentro. La brigada de rescate está a una hora de camino.',
    {
      go_in: 'Entrar con los compañeros a buscarlos',
      call_help: 'Coordinar la llegada de la brigada',
      denounce: 'Denunciar la falta de controles',
    },
  ),
  breakdown: card(
    'Humo en el capó',
    'El motor tosió dos veces y se plantó en la banquina. No hay señal, el sol pega fuerte y el último pueblo quedó bastante atrás.',
    {
      fix_it: 'Pagarle a un mecánico de la zona',
      hitch: 'Dejar todo y hacer dedo',
      wait: 'Esperar el auxilio y charlar con los que paran',
    },
  ),
  hitchhiker: card(
    'Alguien hace dedo',
    'Una enfermera rural espera en el cruce con una heladerita de vacunas. El colectivo pasa los martes. Hoy es jueves.',
    {
      pick_up: 'Llevarla hasta la salita',
      ask_vote: 'Llevarla y hablarle de tu partido',
      drive_on: 'Seguir de largo',
    },
  ),
  roadblock: card(
    'Corte de ruta',
    'Ramas, cubiertas y una bandera de lado a lado. Los vecinos de un paraje sin agua dejan pasar ambulancias y a nadie más, salvo colaboración.',
    {
      join_fire: 'Quedarte un rato en el fogón',
      pay_toll: 'Colaborar y pasar',
      negotiate_pass: 'Negociar que abran un carril',
    },
  ),
  roadside_grill: card(
    'Parrilla al costado de la ruta',
    'Seis camiones estacionados: buena señal. En la única mesa libre discuten de fútbol, de fletes y de quién gobierna peor.',
    {
      share_table: 'Invitar una ronda de choripanes',
      hear_gossip: 'Escuchar lo que cuentan los camioneros',
      play_guitar: 'Pedir la guitarra del fondo',
    },
  ),
  lost_hikers: card(
    'No volvieron del cerro',
    'Dos chicos salieron a caminar ayer y no bajaron. El padre junta gente con linternas; el viento cambió y va a caer la temperatura.',
    {
      search: 'Subir a buscarlos esta noche',
      radio: 'Pedir ayuda por radio',
      light_fire: 'Pagar leña y hacer una fogata de guía',
    },
  ),
  camp_in_the_woods: card(
    'Un campamento que no figura en el mapa',
    'Te sale al paso gente armada, más cansada que amenazante. Dicen que el Estado los olvidó y que desde acá, al menos, los escuchan. Hay lugar junto al fuego.',
    {
      join_them: 'Quedarte y pasar a la clandestinidad',
      talk: 'Hablar un rato y seguir viaje',
      report_camp: 'Avisar a la Gendarmería',
    },
  ),
  crowd_welcome: card(
    'Te esperan en la plaza',
    'La plaza de {{place}} está llena. Hay aplausos, algún silbido y una nena en andas que te quiere dar un dibujo. La custodia pide no acercarse a las vallas.',
    {
      speech: 'Hablar desde el escenario',
      hug_people: 'Saltar la valla y saludar',
      announce_works: 'Anunciar obras para la ciudad',
    },
  ),
  governor_dinner: card(
    'Cena con el gobernador',
    'El gobierno provincial te recibe en {{place}} con asado y una carpeta. Adentro hay una lista de obras, deudas y pedidos. La lista es larga; el postre tarda.',
    {
      give_funds: 'Firmar una transferencia',
      demand_cuts: 'Exigir que ajuste primero',
      ask_votes: 'Pedirle los votos y pagar la cena',
    },
  ),
  troops_parade: card(
    'La tropa forma en el patio',
    '{{place}}: la formación es impecable; los uniformes, no tanto. El jefe de la unidad menciona los sueldos dos veces antes de llegar al palco.',
    {
      raise_pay: 'Anunciar un aumento',
      eat_with_them: 'Almorzar el rancho con la tropa',
      order_audit: 'Pedir una auditoría de gastos',
    },
  ),
  works_visit: card(
    'Casco blanco y recorrida',
    '{{place}}: la empresa preparó una recorrida, un casco con tu nombre y un pedido. Los trabajadores prepararon otro, menos encuadernado.',
    {
      open_market: 'Prometer menos trabas para exportar',
      raise_royalties: 'Cobrarle más al sector',
      promise_jobs: 'Comprometer puestos de trabajo',
    },
  ),
  lab_visit: card(
    'Un laboratorio con goteras',
    '{{place}}: el equipo que hizo un sensor premiado en medio mundo trabaja con un balde debajo de la gotera. Te muestran las dos cosas con el mismo orgullo.',
    {
      fund_labs: 'Financiar los laboratorios',
      meet_students: 'Sentarte a hablar con los estudiantes',
      cut_budget: 'Avisar que habrá recorte',
    },
  ),
  faith_leaders: card(
    'Una ronda con todos los credos',
    '{{place}}: referentes de varias comunidades te esperan con mate y una lista corta. Sostienen comedores y conocen por el nombre a quienes hacen la fila.',
    {
      hear_all: 'Escuchar a todos por igual',
      fund_kitchens: 'Financiar los comedores',
      keep_distance: 'Mantener distancia: el Estado no opina',
    },
  ),
  safe_house: card(
    'Una casa con la persiana baja',
    'Alguien de confianza te presta una pieza en {{place}}. Hay un colchón, una radio y tres jóvenes que preguntan cuándo empieza lo importante.',
    {
      hide: 'Guardarte unos días sin salir',
      recruit: 'Sumarlos y conseguir una carga de armas',
      paint_walls: 'Salir de noche a pintar paredes',
    },
  ),
  secret_interview: card(
    'Una periodista encontró el camino',
    'Llegó sola, sin teléfono y con un grabador viejo. Quiere saber por qué dejaste todo para vivir escondiéndote. Promete no decir dónde.',
    {
      show_face: 'Hablar a cara descubierta',
      masked: 'Hablar con la cara tapada',
      decline: 'Decir que no y cambiar de lugar',
    },
  ),
  farm_shelter: card(
    'Un galpón para pasar la noche',
    'Un matrimonio de campo te deja usar el galpón. No preguntan nombres. Los perros, por suerte, tampoco.',
    {
      rest: 'Descansar y borrar huellas',
      train_people: 'Entrenar a los que quieran sumarse',
      share_loot: 'Repartir plata entre los vecinos',
    },
  ),
};

const CRISES_ES: TextTree = {
  attack_bomb: card(
    'Explosión en {{place}}',
    'Una bomba estalló en pleno centro de {{place}}. Hay heridos, calles cortadas y familias que buscan noticias. Todavía no hay detenidos.',
    {
      send_rescue: 'Mandar rescatistas y policía',
      send_army: 'Mandar al ejército a custodiar la zona',
      speak_calm: 'Hablarle al país y pedir calma',
      blame_abroad: 'Acusar en público al país sospechoso',
    },
  ),
  attack_hostages: card(
    'Rehenes en {{place}}',
    'El Frente Ceniza tomó un edificio público de {{place}} con gente adentro. Pide plata y una cámara de televisión. Los negociadores esperan tu orden.',
    {
      raid: 'Ordenar que entre la policía',
      negotiate: 'Pagar y negociar la salida',
      surround: 'Rodear con gendarmes y esperar',
    },
  ),
  attack_sabotage: card(
    'Sabotaje en las instalaciones',
    '{{place}}: cortaron cables, válvulas y accesos en una sola noche. La actividad está parada y cada hora cuesta dólares que no sobran.',
    {
      repair: 'Pagar la reparación urgente',
      guard_sites: 'Mandar gendarmes a cuidar el lugar',
      ration: 'Racionar hasta que vuelva solo',
    },
  ),
  attack_cyber: card(
    'Pantallas en negro',
    'Los sistemas públicos de {{place}} amanecieron bloqueados. Los bancos no abren, los hospitales anotan a mano y un mensaje pide rescate.',
    {
      shut_down: 'Apagar todo y restaurar de cero',
      pay_ransom: 'Pagar el rescate en silencio',
      strike_back: 'Responder contra el país responsable',
    },
  ),
  attack_siege: card(
    'Sitian {{place}}',
    'Columnas del Frente Ceniza cortaron los accesos a {{place}}. No entra comida ni sale nadie. El intendente llama cada diez minutos.',
    {
      send_army: 'Mandar infantería a romper el sitio',
      send_tanks: 'Mandar blindados',
      send_drones: 'Atacar con drones a los sitiadores',
      evacuate: 'Abrir un corredor y evacuar',
    },
  ),
  attack_strike: card(
    'Misiles sobre {{place}}',
    'Varios misiles cayeron en {{place}} durante la madrugada. Cancillería sabe de dónde salieron. El gabinete te mira y nadie quiere hablar primero.',
    {
      close_sky: 'Cerrar el espacio aéreo',
      hit_back: 'Responder con un ataque',
      go_to_un: 'Llevar el caso a las Naciones Unidas',
      evacuate: 'Evacuar los barrios cercanos',
    },
  ),
  arms_raid: card(
    'Vaciaron un arsenal',
    '{{place}}: el Frente Ceniza entró de noche y se llevó fusiles y municiones. El inventario tiene más tachaduras que renglones. La banda sigue cerca.',
    {
      send_police: 'Mandar a la policía',
      send_gendarmes: 'Mandar a la Gendarmería',
      offer_amnesty: 'Ofrecer amnistía a quien devuelva las armas',
    },
  ),
  tank_raid: card(
    'Falta un blindado',
    '{{place}}: el Frente Ceniza salió por la puerta principal manejando un blindado. La guardia pensó que era un ejercicio. Las huellas siguen por la ruta.',
    {
      send_tanks: 'Mandar otros blindados a frenarlo',
      send_army: 'Mandar infantería',
      send_drones: 'Atacarlo con drones',
    },
  ),
  war_council: card(
    'Consejo de guerra',
    'La Argentina está en guerra con {{nation}}. En la sala hay mapas, café frío y tres generales con tres planes. Hay que elegir por dónde empezar.',
    {
      mobilize: 'Decretar la movilización general',
      close_borders: 'Cerrar las fronteras',
      rally_nation: 'Hablarle al país para unirlo',
    },
  ),
  caught_in_attack: card(
    'Estabas ahí',
    'Hubo un ataque en {{place}} y te agarró cerca. La gente corre, suenan las sirenas y nadie sabe si ya terminó.',
    {
      help_wounded: 'Quedarte a ayudar a los heridos',
      run: 'Ponerte a salvo',
      film: 'Filmar lo que pasa',
    },
  ),
  cornered: card(
    'Te rodearon',
    'Las fuerzas del Estado cerraron las salidas. Un altavoz repite tu nombre completo, con el segundo nombre que nunca usás.',
    {
      slip_away: 'Escapar por los techos',
      open_fire: 'Resistir con las armas que quedan',
      surrender: 'Entregarte',
    },
  ),
};

const NATIONS_ES: TextTree = {
  nation_trade_offer: card(
    '{{nation}} quiere comerciar',
    'La embajada de {{nation}} trae un borrador de libre comercio: menos aranceles y más barcos. Las cámaras empresarias aplauden; las fábricas chicas hacen cuentas.',
    {
      sign: 'Mandar el tratado al Congreso',
      ask_more: 'Pedir mejores condiciones',
      decline: 'Rechazar la propuesta',
    },
  ),
  nation_loan_offer: card(
    'Un crédito desde {{nation}}',
    'El gobierno de {{nation}} ofrece un préstamo grande. La tasa es amable; los anexos ocupan cuarenta páginas y nadie terminó de leerlos.',
    {
      sign: 'Mandar el préstamo al Congreso',
      only_part: 'Tomar solo una parte',
      decline: 'Decir que no y contarlo',
    },
  ),
  nation_disaster: card(
    'Desastre en {{nation}}',
    'Un temporal dejó pueblos enteros bajo el agua en {{nation}}. Piden médicos, carpas y potabilizadores. Hay un Hércules listo, si alguien paga el combustible.',
    {
      send_help: 'Mandar el avión con ayuda',
      send_words: 'Mandar un mensaje de solidaridad',
      look_away: 'No hacer nada',
    },
  ),
  nation_complaint: card(
    'Una queja de {{nation}}',
    'El gobierno de {{nation}} se queja por trabas en la Aduana y por declaraciones de un funcionario argentino. La nota es cortés hasta el tercer párrafo.',
    {
      apologize: 'Pedir disculpas',
      talk: 'Invitar a una ronda de conversaciones',
      answer_back: 'Contestar en el mismo tono',
    },
  ),
  nation_spy: card(
    'Un agregado cultural muy curioso',
    'Contrainteligencia detuvo a un espía de {{nation}} con planos en la valija. Su embajada asegura que colecciona mapas.',
    {
      expel: 'Expulsarlo ante las cámaras',
      trade_spy: 'Devolverlo a cambio de información',
      hush: 'Soltarlo sin hacer ruido',
    },
  ),
  nation_base: card(
    '{{nation}} pide una base',
    'El gobierno de {{nation}} quiere instalar una base militar en suelo argentino. Ofrece dólares y equipos, y evita con cuidado la palabra "soberanía".',
    {
      allow: 'Autorizar la base',
      only_training: 'Aceptar solo ejercicios conjuntos',
      refuse: 'Negarse',
    },
  ),
  nation_asks_strike: card(
    '{{nation}} pide un ataque',
    'El gobierno de {{nation}} pide que la Argentina ataque a un tercer país. En el mapa que te muestran hay un nombre marcado: {{rival}}.',
    {
      accept: 'Ordenar el ataque',
      mediate: 'Ofrecerte para mediar',
      refuse: 'Negarse a entrar en una pelea ajena',
    },
  ),
  nation_sanctions: card(
    'Sanciones de {{nation}}',
    'El gobierno de {{nation}} frena compras y congela cuentas argentinas. Los exportadores ya llamaron a Cancillería, a Economía y a tu casa.',
    {
      give_ground: 'Ceder en el reclamo de fondo',
      find_partners: 'Buscar otros compradores',
      sanction_back: 'Responder con sanciones propias',
    },
  ),
  nation_ultimatum: card(
    'Ultimátum de {{nation}}',
    'El gobierno de {{nation}} da 48 horas para aceptar sus condiciones. El texto no dice qué pasa después; los movimientos de tropas, sí.',
    {
      accept_terms: 'Aceptar las condiciones',
      buy_time: 'Mandar enviados y ganar tiempo',
      reject: 'Rechazarlo en público',
    },
  ),
  nation_hotline: card(
    'Suena el teléfono rojo',
    'Del otro lado está el gobierno de {{nation}}, sin prensa y sin traductor oficial. Quiere bajar la tensión antes de que alguien cometa un error.',
    {
      pick_up: 'Atender y buscar un acuerdo',
      send_envoy: 'Mandar a alguien de confianza',
      hang_up: 'Cortar',
    },
  ),
  nation_clash: card(
    'Disparos con {{nation}}',
    'Una patrulla argentina y otra de {{nation}} se cruzaron a los tiros. Cada lado dice que empezó el otro. Los comandantes piden instrucciones.',
    {
      pull_back: 'Retirar a la patrulla',
      hold_line: 'Mantener la posición sin disparar',
      fire_back: 'Devolver el fuego, aunque sea la guerra',
    },
  ),
  nation_declares_war: card(
    '{{nation}} prepara la guerra',
    'El parlamento de {{nation}} vota esta noche la declaración de guerra. Queda una llamada posible y un salón lleno de asesores en silencio.',
    {
      last_call: 'Hacer la última llamada y ceder',
      ask_allies: 'Ir a la guerra y llamar al país más amigo',
      accept_war: 'Aceptar la guerra',
    },
  ),
  peace_offer: card(
    '{{nation}} ofrece la paz',
    'Un enviado de {{nation}} llega con un borrador de paz. Las dos capitales están cansadas, aunque ninguna lo diga en voz alta.',
    {
      sign_peace: 'Firmar la paz',
      demand_more: 'Exigir mejores condiciones',
    },
  ),
  peace_dictated: card(
    'Las condiciones de {{nation}}',
    'La guerra va mal y el gobierno de {{nation}} lo sabe. Manda una paz ya redactada, con lugar para una sola firma: la tuya.',
    {
      surrender: 'Firmar la rendición',
      fight_on: 'Seguir peleando',
    },
  ),
};

const AFFAIRS_ES: TextTree = {
  faith_temple: card(
    'Un terreno para un templo',
    'La {{faith}} de {{place}} creció y ya no entra en el salón que alquila. Pide un terreno fiscal para levantar su lugar de culto.',
    {
      give_land: 'Ceder el terreno',
      allow_it: 'Autorizar la obra, sin poner plata',
      refuse: 'Rechazar el pedido',
    },
  ),
  faith_newcomers: card(
    'Familias nuevas en {{place}}',
    'Llegan a {{place}} familias que se suman a la {{faith}}. Traen oficios, chicos en edad escolar y ganas de quedarse. El municipio pregunta qué hacer.',
    {
      welcome: 'Recibirlas y facilitar los papeles',
      integrate: 'Pagar escuela, idioma y vivienda',
      limit: 'Poner un cupo',
    },
  ),
  faith_festival: card(
    'Fiesta en {{place}}',
    'La {{faith}} de {{place}} celebra su fiesta mayor. Hay música, comida para el triple de los invitados y una silla con tu nombre.',
    {
      attend: 'Ir y quedarte a comer',
      invite_all: 'Pagar una fiesta abierta a todo el barrio',
      skip: 'Mandar un saludo y no ir',
    },
  ),
  faith_tension: card(
    'Pintadas en {{place}}',
    'Aparecieron pintadas contra la {{faith}} de {{place}}. No hubo heridos, pero hay miedo, y varios vecinos salieron a limpiar las paredes.',
    {
      interfaith_table: 'Reunir a todos los credos en una mesa',
      protect_minority: 'Dar custodia a quienes reciben amenazas',
      stay_out: 'No meterte',
    },
  ),
  faith_official_movement: card(
    'Firmas por una religión oficial',
    'Un movimiento de la {{faith}} juntó miles de firmas para que su religión sea la oficial del Estado. Las demás comunidades piden ser escuchadas.',
    {
      send_to_congress: 'Mandar el proyecto al Congreso',
      referendum: 'Llamar a una consulta popular',
      secular_state: 'Sostener un Estado laico',
    },
  ),
  bill_vote: card(
    'Hoy se vota',
    'El gobierno mandó al recinto "{{bill}}". Los bloques cuentan bancas en los pasillos, los celulares arden y todavía hay indecisos. Tu voto se va a ver en el tablero.',
    {
      vote_yes: 'Votar a favor',
      vote_no: 'Votar en contra',
      trade_vote: 'Votar a favor a cambio de obras',
      lead_against: 'Encabezar el rechazo y juntar votos',
    },
  ),
  chamber_choice: card(
    'Dos puertas en el Congreso',
    'Ganaste tu banca. En Diputados hay más ruido y más cámaras; en el Senado, sillones más cómodos y puertas más gruesas.',
    {
      deputies: 'Jurar en Diputados',
      senate: 'Jurar en el Senado',
    },
  ),
  tech_choice: card(
    'Los laboratorios están libres',
    'El equipo científico terminó lo que tenía entre manos y espera un rumbo. Hay varias carpetas sobre el escritorio y presupuesto para una sola.',
  ),
};

const ENCOUNTERS_EN: TextTree = {
  market_queue: card(
    'The market queue',
    'In {{place}} the greengrocer’s line goes round the corner. A neighbour compares receipts: she spent the same as last week and takes home half as much.',
    {
      listen: 'Stand in line and listen',
      organize: 'Organise a protest at the door',
      pay: 'Pay for her shopping',
    },
  ),
  old_friend: card(
    'Someone from your childhood',
    'Someone shouts your nickname from across the street. You went to primary school together: now they run a workshop in {{place}}, know everybody and owe some money.',
    {
      take_job: 'Take the odd job they offer',
      ask_contacts: 'Ask them to introduce you around',
      lend: 'Lend them money; they return favours',
    },
  ),
  street_march: card(
    'A march blocks your way',
    'Three blocks of people move through the centre of {{place}} with drums and handmade signs. On the corner, the police are putting their helmets on.',
    {
      join: 'Join the march',
      film: 'Film it all and post it',
      calm: 'Step in between and ask for calm',
    },
  ),
  street_reporter: card(
    'A microphone on the pavement',
    'A live TV crew stops you on the main street of {{place}}. The reporter asks what you would do about prices and holds out the microphone before you can think.',
    {
      honest: 'Tell the truth, even if it stings',
      spin: 'Say what they want to hear',
      silent: 'Walk past without a word',
    },
  ),
  street_thieves: card(
    'Two on a motorbike',
    'You are walking back late along a badly lit street in {{place}}. A motorbike mounts the pavement and cuts you off: they want your wallet and phone.',
    {
      hand_over: 'Hand everything over',
      fight: 'Fight back',
      shout: 'Shout and run for the avenue',
    },
  ),
  neighbourhood_meeting: card(
    'Meeting at the neighbourhood club',
    'Forty residents of {{place}} argue under a flickering light. There are too few street lamps, too many robberies, and someone suggests that you speak.',
    {
      promise: 'Promise street lamps and pay for the first',
      organize_watch: 'Set up a neighbours’ alert network',
      listen_only: 'Listen and take notes',
    },
  ),
  drought_farmer: card(
    'Months without rain',
    '{{place}}: a farmer shows you the cracked soil and a tank with two fingers of water. If it does not rain this month, he says, he will sell what is left.',
    {
      lend_hand: 'Pay for a water truck and help out',
      tell_press: 'Take the story to the press',
      move_on: 'Wish him luck and move on',
    },
  ),
  land_dispute: card(
    'A fence in dispute',
    '{{place}}: the owner has an eviction order. The families on the other side of the wire have three generations on the land and no papers.',
    {
      back_owner: 'Back the owner, who pays for the favour',
      back_families: 'Side with the families',
      mediate: 'Pay a mediator and get them talking',
    },
  ),
  guard_at_gate: card(
    'The guard at the gate',
    '{{place}}: the sergeant at the barrier has been standing for twelve hours. He checks your papers slowly and complains that the budget will not even cover boots.',
    {
      chat: 'Stay for a chat',
      ask_budget: 'Ask where the money goes',
      leave: 'Say goodbye and move on',
    },
  ),
  young_recruit: card(
    'A recruit’s letter',
    '{{place}}: a nineteen-year-old soldier hands you a letter about punishments and spoiled food. He wants it to reach his mother, or anyone who can do something.',
    {
      carry_letter: 'Take the letter to his mother',
      publish_letter: 'Publish it with the name crossed out',
      advise: 'Explain how to file a complaint',
    },
  ),
  dock_strike: card(
    'Strike at the docks',
    '{{place}}: the cranes have been still since Monday. The union wants safer work after an accident, and the company offers double pay to anyone who goes in.',
    {
      back_strike: 'Back the strike at the gate',
      cross_line: 'Take the double pay and go in',
      bring_food: 'Bring food for the strikers',
    },
  ),
  smuggler_offer: card(
    'A package with no paperwork',
    '{{place}}: a very polite man asks if you could take a box to the next city. He does not say what is in it. He says what he pays, and it is a lot.',
    {
      accept: 'Take the box and ask nothing',
      report: 'Report him to customs',
      refuse: 'Say no',
    },
  ),
  campus_assembly: card(
    'Assembly in the courtyard',
    '{{place}}: the assembly is three hours in and on its twenty-second speaker. They are debating the budget, bus fares and whether to vote today or adjourn.',
    {
      speak: 'Ask for the floor',
      listen_students: 'Listen to the end',
      donate_books: 'Donate books to the library',
    },
  ),
  old_professor: card(
    'A professor with a long memory',
    '{{place}}: a retired professor still comes to the campus café every day. He has seen eleven economy ministers go by and has graded them all. None passed.',
    {
      learn: 'Ask for advice and take notes',
      invite: 'Pay his way to give talks',
      argue: 'Argue with the grades',
    },
  ),
  pilgrims: card(
    'People arriving on foot',
    '{{place}}: a group arrives after walking all night. Some come to ask for work, others to give thanks, and nearly all of them have blisters.',
    {
      walk_along: 'Walk the last stretch with them',
      give_water: 'Hand out water and bandages',
      take_photo: 'Take a photo with the group',
    },
  ),
  shared_table: card(
    'A table for everyone',
    '{{place}}: neighbours of different beliefs share a lunch once a month. The rule is simple: everyone brings a dish and nobody tries to convert anybody.',
    {
      sit_down: 'Sit down to eat with them',
      bring_donations: 'Bring groceries for the soup kitchen',
      make_speech: 'Seize the chance to give a speech',
    },
  ),
  stranded_family: card(
    'A family without papers',
    '{{place}}: a couple with two children has been waiting since yesterday. They are missing a stamp, the office closed early and the night will be cold.',
    {
      host: 'Pay for a room and a meal',
      guide: 'Explain the paperwork step by step',
      call_guards: 'Tell the guards',
    },
  ),
  picket_line: card(
    'Tyres at the gate',
    '{{place}}: thirty people were laid off and the rest have blocked the entrance. The company is looking for an outsider to take them an offer.',
    {
      join_picket: 'Stay on the picket line',
      carry_offer: 'Get paid to carry the offer',
      find_deal: 'Put in money and time for a deal',
    },
  ),
  site_accident: card(
    'The site siren sounds',
    '{{place}}: there has been a collapse and three workers are still inside. The rescue team is an hour away.',
    {
      go_in: 'Go in with their workmates to find them',
      call_help: 'Coordinate the arrival of the rescue team',
      denounce: 'Denounce the lack of inspections',
    },
  ),
  breakdown: card(
    'Smoke from the bonnet',
    'The engine coughed twice and died on the hard shoulder. There is no signal, the sun is fierce and the last town is a long way back.',
    {
      fix_it: 'Pay a local mechanic',
      hitch: 'Leave it all and hitch a ride',
      wait: 'Wait for help and chat with whoever stops',
    },
  ),
  hitchhiker: card(
    'Someone needs a lift',
    'A country nurse waits at the crossroads with a cool box full of vaccines. The bus comes on Tuesdays. Today is Thursday.',
    {
      pick_up: 'Drive her to the clinic',
      ask_vote: 'Drive her and talk about your party',
      drive_on: 'Drive on',
    },
  ),
  roadblock: card(
    'Road blocked',
    'Branches, tyres and a flag from side to side. People from a hamlet with no water let ambulances through and nobody else, unless you chip in.',
    {
      join_fire: 'Stay a while by the fire',
      pay_toll: 'Chip in and drive through',
      negotiate_pass: 'Negotiate to open one lane',
    },
  ),
  roadside_grill: card(
    'A grill by the road',
    'Six lorries parked outside: a good sign. At the only table with room they are arguing about football, freight rates and who governs worse.',
    {
      share_table: 'Buy a round of chorizo sandwiches',
      hear_gossip: 'Listen to what the drivers know',
      play_guitar: 'Ask for the guitar at the back',
    },
  ),
  lost_hikers: card(
    'They never came down the hill',
    'Two teenagers went hiking yesterday and have not come back. Their father is gathering people with torches; the wind has turned and it will get colder.',
    {
      search: 'Go up to look for them tonight',
      radio: 'Call for help by radio',
      light_fire: 'Pay for firewood and light a beacon',
    },
  ),
  camp_in_the_woods: card(
    'A camp that is not on the map',
    'Armed people step into your path, more tired than threatening. They say the state forgot them and that out here, at least, it hears them. There is room by the fire.',
    {
      join_them: 'Stay and go underground',
      talk: 'Talk for a while and move on',
      report_camp: 'Tell the Gendarmerie',
    },
  ),
  crowd_welcome: card(
    'They are waiting in the square',
    'The square in {{place}} is full. There is applause, some whistling and a girl on her father’s shoulders with a drawing for you. Your guards ask you to avoid the barriers.',
    {
      speech: 'Speak from the stage',
      hug_people: 'Jump the barrier and greet people',
      announce_works: 'Announce public works for the city',
    },
  ),
  governor_dinner: card(
    'Dinner with the governor',
    'The provincial government welcomes you to {{place}} with a barbecue and a folder. Inside is a list of works, debts and requests. The list is long; dessert is late.',
    {
      give_funds: 'Sign a transfer',
      demand_cuts: 'Demand cuts first',
      ask_votes: 'Ask for votes and pay for dinner',
    },
  ),
  troops_parade: card(
    'The troops line up in the yard',
    '{{place}}: the formation is flawless; the uniforms, less so. The commanding officer mentions pay twice before you reach the stand.',
    {
      raise_pay: 'Announce a pay rise',
      eat_with_them: 'Have lunch with the troops',
      order_audit: 'Order an audit of spending',
    },
  ),
  works_visit: card(
    'White helmet and guided tour',
    '{{place}}: the company has prepared a tour, a helmet with your name on it and a request. The workers have prepared another one, less nicely bound.',
    {
      open_market: 'Promise fewer export barriers',
      raise_royalties: 'Charge the sector more',
      promise_jobs: 'Commit to new jobs',
    },
  ),
  lab_visit: card(
    'A laboratory with a leaking roof',
    '{{place}}: the team that built a sensor praised around the world works with a bucket under the leak. They show you both with equal pride.',
    {
      fund_labs: 'Fund the laboratories',
      meet_students: 'Sit down and talk with the students',
      cut_budget: 'Warn that cuts are coming',
    },
  ),
  faith_leaders: card(
    'A round with every creed',
    '{{place}}: leaders of several communities are waiting with mate and a short list. They run soup kitchens and know everyone in the line by name.',
    {
      hear_all: 'Listen to everyone equally',
      fund_kitchens: 'Fund the soup kitchens',
      keep_distance: 'Keep your distance: the state takes no side',
    },
  ),
  safe_house: card(
    'A house with the blinds down',
    'Someone you trust lends you a room in {{place}}. There is a mattress, a radio and three young people asking when the important part begins.',
    {
      hide: 'Lie low for a few days',
      recruit: 'Take them in and find a load of weapons',
      paint_walls: 'Go out at night to paint walls',
    },
  ),
  secret_interview: card(
    'A journalist found the way',
    'She came alone, with no phone and an old tape recorder. She wants to know why you left everything to live in hiding. She promises not to say where.',
    {
      show_face: 'Talk with your face uncovered',
      masked: 'Talk with your face covered',
      decline: 'Say no and move somewhere else',
    },
  ),
  farm_shelter: card(
    'A barn for the night',
    'A farming couple lets you use the barn. They do not ask for names. Luckily, neither do the dogs.',
    {
      rest: 'Rest and cover your tracks',
      train_people: 'Train those who want to join',
      share_loot: 'Share money with the neighbours',
    },
  ),
};

const CRISES_EN: TextTree = {
  attack_bomb: card(
    'Explosion in {{place}}',
    'A bomb went off in the centre of {{place}}. People are injured, streets are closed and families are looking for news. Nobody has been arrested yet.',
    {
      send_rescue: 'Send rescue teams and police',
      send_army: 'Send the army to guard the area',
      speak_calm: 'Address the country and ask for calm',
      blame_abroad: 'Publicly accuse the suspected country',
    },
  ),
  attack_hostages: card(
    'Hostages in {{place}}',
    'The Frente Ceniza has seized a public building in {{place}} with people inside. It wants money and a TV camera. The negotiators are waiting for your order.',
    {
      raid: 'Order the police to go in',
      negotiate: 'Pay and negotiate their release',
      surround: 'Surround it with gendarmes and wait',
    },
  ),
  attack_sabotage: card(
    'Facilities sabotaged',
    '{{place}}: cables, valves and access roads were cut in a single night. Work has stopped and every hour costs dollars the country cannot spare.',
    {
      repair: 'Pay for urgent repairs',
      guard_sites: 'Send gendarmes to guard the site',
      ration: 'Ration until it sorts itself out',
    },
  ),
  attack_cyber: card(
    'Black screens',
    'Public systems in {{place}} were locked overnight. Banks will not open, hospitals are writing by hand and a message demands a ransom.',
    {
      shut_down: 'Shut it all down and restore from scratch',
      pay_ransom: 'Pay the ransom quietly',
      strike_back: 'Respond against the country responsible',
    },
  ),
  attack_siege: card(
    '{{place}} under siege',
    'Frente Ceniza columns have cut the roads into {{place}}. No food gets in and nobody gets out. The mayor calls every ten minutes.',
    {
      send_army: 'Send infantry to break the siege',
      send_tanks: 'Send armour',
      send_drones: 'Hit the besiegers with drones',
      evacuate: 'Open a corridor and evacuate',
    },
  ),
  attack_strike: card(
    'Missiles hit {{place}}',
    'Several missiles fell on {{place}} before dawn. The Foreign Ministry knows where they came from. The cabinet looks at you and nobody wants to speak first.',
    {
      close_sky: 'Close the airspace',
      hit_back: 'Respond with a strike',
      go_to_un: 'Take the case to the United Nations',
      evacuate: 'Evacuate the nearby districts',
    },
  ),
  arms_raid: card(
    'An arsenal emptied',
    '{{place}}: the Frente Ceniza got in at night and took rifles and ammunition. The inventory has more crossings-out than lines. The band is still close by.',
    {
      send_police: 'Send the police',
      send_gendarmes: 'Send the Gendarmerie',
      offer_amnesty: 'Offer amnesty to whoever returns the arms',
    },
  ),
  tank_raid: card(
    'An armoured vehicle is missing',
    '{{place}}: the Frente Ceniza drove an armoured vehicle out of the main gate. The guards thought it was an exercise. The tracks continue down the road.',
    {
      send_tanks: 'Send armour to stop it',
      send_army: 'Send infantry',
      send_drones: 'Hit it with drones',
    },
  ),
  war_council: card(
    'War council',
    'Argentina is at war with {{nation}}. In the room there are maps, cold coffee and three generals with three plans. You have to choose where to begin.',
    {
      mobilize: 'Decree a general mobilisation',
      close_borders: 'Close the borders',
      rally_nation: 'Address the country to unite it',
    },
  ),
  caught_in_attack: card(
    'You were there',
    'There was an attack in {{place}} and you were close by. People are running, sirens are sounding and nobody knows whether it is over.',
    {
      help_wounded: 'Stay and help the injured',
      run: 'Get to safety',
      film: 'Film what is happening',
    },
  ),
  cornered: card(
    'You are surrounded',
    'State forces have closed every way out. A loudspeaker repeats your full name, including the middle name you never use.',
    {
      slip_away: 'Escape over the rooftops',
      open_fire: 'Resist with the weapons you have left',
      surrender: 'Give yourself up',
    },
  ),
};

const NATIONS_EN: TextTree = {
  nation_trade_offer: card(
    '{{nation}} wants to trade',
    'The {{nation}} embassy brings a free trade draft: lower tariffs and more ships. Business chambers applaud; small factories do the sums.',
    {
      sign: 'Send the treaty to Congress',
      ask_more: 'Ask for better terms',
      decline: 'Turn the proposal down',
    },
  ),
  nation_loan_offer: card(
    'Credit from {{nation}}',
    'The {{nation}} government offers a large loan. The rate is friendly; the annexes run to forty pages and nobody has finished reading them.',
    {
      sign: 'Send the loan to Congress',
      only_part: 'Take only part of it',
      decline: 'Say no and make it known',
    },
  ),
  nation_disaster: card(
    'Disaster in {{nation}}',
    'A storm has left whole towns under water in {{nation}}. They need doctors, tents and water purifiers. A Hercules is ready, if someone pays for the fuel.',
    {
      send_help: 'Send the plane with aid',
      send_words: 'Send a message of solidarity',
      look_away: 'Do nothing',
    },
  ),
  nation_complaint: card(
    'A complaint from {{nation}}',
    'The {{nation}} government complains about customs delays and remarks by an Argentine official. The note is polite until the third paragraph.',
    {
      apologize: 'Apologise',
      talk: 'Invite them to a round of talks',
      answer_back: 'Answer in the same tone',
    },
  ),
  nation_spy: card(
    'A very curious cultural attaché',
    'Counterintelligence has arrested a {{nation}} spy with blueprints in his suitcase. His embassy insists that he collects maps.',
    {
      expel: 'Expel him in front of the cameras',
      trade_spy: 'Return him in exchange for information',
      hush: 'Let him go quietly',
    },
  ),
  nation_base: card(
    '{{nation}} asks for a base',
    'The {{nation}} government wants to set up a military base on Argentine soil. It offers dollars and equipment, and carefully avoids the word "sovereignty".',
    {
      allow: 'Authorise the base',
      only_training: 'Accept joint exercises only',
      refuse: 'Refuse',
    },
  ),
  nation_asks_strike: card(
    '{{nation}} asks for a strike',
    'The {{nation}} government wants Argentina to attack a third country. On the map they show you, one name is marked: {{rival}}.',
    {
      accept: 'Order the strike',
      mediate: 'Offer to mediate',
      refuse: 'Refuse to join someone else’s fight',
    },
  ),
  nation_sanctions: card(
    'Sanctions from {{nation}}',
    'The {{nation}} government halts purchases and freezes Argentine accounts. Exporters have already called the Foreign Ministry, the Treasury and your home.',
    {
      give_ground: 'Give ground on the main dispute',
      find_partners: 'Look for other buyers',
      sanction_back: 'Respond with sanctions of your own',
    },
  ),
  nation_ultimatum: card(
    'Ultimatum from {{nation}}',
    'The {{nation}} government gives you 48 hours to accept its terms. The text does not say what happens next; the troop movements do.',
    {
      accept_terms: 'Accept the terms',
      buy_time: 'Send envoys and buy time',
      reject: 'Reject it in public',
    },
  ),
  nation_hotline: card(
    'The red phone rings',
    'On the line is the {{nation}} government, with no press and no official interpreter. It wants to ease the tension before someone makes a mistake.',
    {
      pick_up: 'Take the call and look for a deal',
      send_envoy: 'Send someone you trust',
      hang_up: 'Hang up',
    },
  ),
  nation_clash: card(
    'Shots fired with {{nation}}',
    'An Argentine patrol and a {{nation}} patrol have exchanged fire. Each side says the other one started it. The commanders are asking for instructions.',
    {
      pull_back: 'Pull the patrol back',
      hold_line: 'Hold the position without firing',
      fire_back: 'Return fire, even if it means war',
    },
  ),
  nation_declares_war: card(
    '{{nation}} prepares for war',
    'The {{nation}} parliament votes tonight on a declaration of war. There is one call left to make and a room full of silent advisers.',
    {
      last_call: 'Make the last call and give way',
      ask_allies: 'Go to war and call on our closest friend',
      accept_war: 'Accept the war',
    },
  ),
  peace_offer: card(
    '{{nation}} offers peace',
    'A {{nation}} envoy arrives with a draft peace. Both capitals are tired, although neither will say it out loud.',
    {
      sign_peace: 'Sign the peace',
      demand_more: 'Demand better terms',
    },
  ),
  peace_dictated: card(
    'The terms from {{nation}}',
    'The war is going badly and the {{nation}} government knows it. It sends a peace already drafted, with room for one signature: yours.',
    {
      surrender: 'Sign the surrender',
      fight_on: 'Keep fighting',
    },
  ),
};

const AFFAIRS_EN: TextTree = {
  faith_temple: card(
    'Land for a place of worship',
    'The {{faith}} in {{place}} has grown and no longer fits in the hall it rents. It asks for a plot of public land to build its place of worship.',
    {
      give_land: 'Give them the land',
      allow_it: 'Allow the building, with no public money',
      refuse: 'Turn the request down',
    },
  ),
  faith_newcomers: card(
    'New families in {{place}}',
    'Families joining the {{faith}} are arriving in {{place}}. They bring trades, school-age children and a wish to stay. The town hall asks what to do.',
    {
      welcome: 'Welcome them and ease the paperwork',
      integrate: 'Pay for schooling, language and housing',
      limit: 'Set a quota',
    },
  ),
  faith_festival: card(
    'A celebration in {{place}}',
    'The {{faith}} in {{place}} is holding its main celebration. There is music, food for three times the guests and a chair with your name on it.',
    {
      attend: 'Go and stay for the meal',
      invite_all: 'Pay for a party open to the whole area',
      skip: 'Send greetings and stay away',
    },
  ),
  faith_tension: card(
    'Graffiti in {{place}}',
    'Graffiti against the {{faith}} has appeared in {{place}}. Nobody was hurt, but there is fear, and several neighbours went out to clean the walls.',
    {
      interfaith_table: 'Bring every creed to one table',
      protect_minority: 'Protect those receiving threats',
      stay_out: 'Stay out of it',
    },
  ),
  faith_official_movement: card(
    'Signatures for an official religion',
    'A movement from the {{faith}} has gathered thousands of signatures to make its religion the official one. The other communities ask to be heard.',
    {
      send_to_congress: 'Send the bill to Congress',
      referendum: 'Call a public consultation',
      secular_state: 'Uphold a secular state',
    },
  ),
  bill_vote: card(
    'The vote is today',
    'The government has sent "{{bill}}" to the floor. The blocs count seats in the corridors, phones are buzzing and some are still undecided. Your vote will show on the board.',
    {
      vote_yes: 'Vote in favour',
      vote_no: 'Vote against',
      trade_vote: 'Vote in favour in exchange for public works',
      lead_against: 'Lead the opposition and gather votes',
    },
  ),
  chamber_choice: card(
    'Two doors in Congress',
    'You won your seat. The Chamber of Deputies has more noise and more cameras; the Senate has softer armchairs and thicker doors.',
    {
      deputies: 'Take your oath in the Chamber of Deputies',
      senate: 'Take your oath in the Senate',
    },
  ),
  tech_choice: card(
    'The laboratories are free',
    'The science team has finished what it had in hand and is waiting for a direction. There are several folders on the desk and a budget for only one.',
  ),
};

/** Every card of the living world of Conquest: what happens and what the player can answer. */
export const CONQUEST_WORLD_CARDS_ES: Record<string, string> = flattenTexts(PREFIX, {
  ...ENCOUNTERS_ES,
  ...CRISES_ES,
  ...NATIONS_ES,
  ...AFFAIRS_ES,
  ...TRADE_ENCOUNTERS_ES,
  ...MOMENTS_ES,
  ...CRIME_CARDS_ES,
  ...ATOM_CARDS_ES,
  ...GLOBE_CARDS_ES,
  ...GROUP_CARDS_ES,
  ...MONEY_CARDS_ES,
  ...PRISON_CARDS_ES,
  ...ABROAD_CARDS_ES,
  ...STORIES_ES,
});

export const CONQUEST_WORLD_CARDS_EN: Record<string, string> = flattenTexts(PREFIX, {
  ...ENCOUNTERS_EN,
  ...CRISES_EN,
  ...NATIONS_EN,
  ...AFFAIRS_EN,
  ...TRADE_ENCOUNTERS_EN,
  ...MOMENTS_EN,
  ...CRIME_CARDS_EN,
  ...ATOM_CARDS_EN,
  ...GLOBE_CARDS_EN,
  ...GROUP_CARDS_EN,
  ...MONEY_CARDS_EN,
  ...PRISON_CARDS_EN,
  ...ABROAD_CARDS_EN,
  ...STORIES_EN,
});
