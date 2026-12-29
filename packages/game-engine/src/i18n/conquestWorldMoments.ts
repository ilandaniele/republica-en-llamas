import type { TextTree } from './flattenTexts.js';
import { card } from './worldCardText.js';

/** What comes up at the start of a turn because of an office, a war, a decree or an invention. */
export const MOMENTS_ES: TextTree = {
  section_leaking_roof: card(
    'Gotea el techo del local',
    'La unidad básica de {{place}} tiene nueve sillas, dos baldes y una reunión en media hora. El techo no aguanta otra lluvia, y todos te miran a vos: ahora la sección es tuya.',
    {
      raffle: 'Organizar una rifa',
      own_pocket: 'Pagarlo de tu bolsillo',
      ask_the_mayor: 'Pedirle una mano al intendente',
    },
  ),
  section_list_night: card(
    'La noche de las listas',
    'Hay que cerrar la lista de la sección antes de medianoche. Sobran nombres, faltan lugares, y alguien ya se llevó la birome para que no se firme nada.',
    {
      open_the_list: 'Dar lugar a la gente nueva',
      reward_loyal: 'Premiar a los de siempre',
      sell_a_place: 'Cederle un lugar a quien paga la campaña',
    },
  ),
  council_last_bus: card(
    'El último colectivo del barrio',
    'La empresa avisa que saca la línea que llega al fondo de {{place}}: dice que viaja vacía. En la parada hay treinta personas y una silla de plástico.',
    {
      ride_it: 'Subirte y contar cuántos viajan',
      pay_subsidy: 'Conseguir plata para sostenerla',
      side_with_company: 'Darle la razón a la empresa',
    },
  ),
  council_empty_lot: card(
    'Un baldío, dos proyectos',
    'El Concejo de {{place}} vota qué hacer con la manzana vacía. Una carpeta tiene dibujos de chicos con hamacas; la otra trae torres, y un almuerzo incluido.',
    {
      vote_square: 'Votar la plaza',
      vote_towers: 'Votar las torres',
      ask_neighbours: 'Consultar a los vecinos',
    },
  ),
  mayor_blocked_stream: card(
    'Se tapó el arroyo',
    'Hay heladeras, ramas y medio auto trabando el arroyo que cruza {{place}}. Quien maneja la única topadora pide decidir antes de que cambie el viento.',
    {
      clean_it: 'Limpiarlo entero',
      patch_it: 'Destapar solo el puente',
      leave_for_later: 'Dejarlo para el mes que viene',
    },
  ),
  mayor_rubbish_strike: card(
    'Cuatro días sin recolección',
    'Las bolsas ya tapan los tachos en {{place}}. Los choferes reclaman frenos nuevos, y un perro se convirtió en el dueño de la avenida.',
    {
      meet_drivers: 'Comprar los frenos y arreglar',
      grab_a_shovel: 'Salir a juntar basura vos',
      hire_others: 'Contratar a otra empresa',
    },
  ),
  governor_police_camp: card(
    'La policía acampa en tu puerta',
    'Hay patrulleros cruzados y carpas azules frente a la gobernación de {{place}}. No cobran lo que se les prometió, y esta noche no sale nadie a la calle.',
    {
      raise_wages: 'Pagar el aumento',
      call_gendarmes: 'Pedir gendarmes para cubrir la calle',
      sit_on_the_kerb: 'Sentarte en el cordón a escucharlos',
    },
  ),
  governor_dry_river: card(
    'El río llega seco',
    'Río arriba, la provincia vecina cerró las compuertas. En {{place}} el dique muestra el fondo, y la gente saca fotos de un puente que nadie había visto entero.',
    {
      negotiate_quotas: 'Negociar un reparto del agua',
      go_to_court: 'Llevar el caso a la Corte',
      open_the_gates: 'Vaciar el dique para regar',
    },
  ),
  deputy_envelope: card(
    'Un sobre sin remitente',
    'Aparece debajo de la puerta de tu despacho, en pleno debate. Adentro hay billetes ordenados y una tarjeta que solo dice "gracias por adelantado".',
    {
      keep_it: 'Guardarlo en un cajón',
      film_it: 'Abrirlo en vivo, frente a la cámara',
      send_it_back: 'Devolverlo por mesa de entradas',
    },
  ),
  deputy_long_night: card(
    'Las cuatro de la mañana en el recinto',
    'Faltan veinte oradores, el café se terminó y dos bancas roncan. Te toca hablar, y quedan justo las cámaras que nadie apagó.',
    {
      speak_for_hours: 'Dar el discurso de tu vida',
      make_a_deal: 'Cerrar un acuerdo en el pasillo',
      go_home: 'Pedir la palabra otro día',
    },
  ),
  senator_province_share: card(
    'La parte de tu provincia',
    'La ley sale si votás a favor. A cambio, en un papelito doblado, te ofrecen los fondos que tu provincia espera hace dos años.',
    {
      trade_the_vote: 'Aceptar el papelito',
      hold_the_session: 'Frenar la sesión hasta que sea ley',
      share_with_neighbours: 'Pedir lo mismo para las provincias vecinas',
    },
  ),
  senator_tied_vote: card(
    'Treinta y seis a treinta y seis',
    'El tablero quedó empatado y falta tu voto. El recinto entero gira la cabeza, y en tu teléfono hay catorce llamadas perdidas.',
    {
      vote_conscience: 'Votar lo que pensás',
      leave_the_room: 'Salir a tomar aire justo ahora',
      ask_for_works: 'Preguntar qué obra viene con el voto',
    },
  ),
  war_sealed_letter: card(
    'Una carta con sello oficial',
    'La guerra con {{nation}} llegó al buzón. Piden gente para el frente, manos para los depósitos y, en letra más chica, paciencia.',
    {
      sign_up: 'Anotarte para el frente',
      work_in_supplies: 'Trabajar en los depósitos',
      ask_for_peace: 'Salir a pedir la paz',
    },
  ),
  war_sirens: card(
    'Sirenas a la madrugada',
    'La radio pide apagar las luces: puede haber aviones de {{nation}}. En la escalera del edificio hay un bebé que llora y nadie sabe dónde queda el refugio.',
    {
      open_your_home: 'Abrir tu sótano a todos',
      guide_people: 'Guiar a la gente con una linterna',
      stay_inside: 'Quedarte adentro, lejos de la ventana',
    },
  ),
  curfew_check: card(
    'Son las once y tres',
    'El toque de queda empezó hace tres minutos. Una linterna te apunta a la cara y una voz joven pregunta adónde vas.',
    {
      show_papers: 'Mostrar los documentos',
      cut_through_yards: 'Escaparte por los patios',
      complain: 'Preguntar quién firmó la orden',
    },
  ),
  draft_notice: card(
    'Te citan del distrito militar',
    'La movilización tiene tu nombre, mal escrito, en una lista pegada en la escuela. Hay que presentarse el lunes con una muda de ropa y sin preguntas.',
    {
      report_for_duty: 'Presentarte el lunes',
      ask_exemption: 'Tramitar una excepción',
      tear_it_up: 'Romper la citación en la vereda',
    },
  ),
  knock_at_night: card(
    'Golpean tres veces',
    'Son dos, traen barro hasta las rodillas y fusiles envueltos en una manta. Piden pan y agua, y miran más el camino que a vos.',
    {
      give_food: 'Darles de comer',
      do_not_open: 'No abrir',
      call_police: 'Llamar a la policía en voz baja',
    },
  ),
  soldiers_in_square: card(
    'Una columna acampa en la plaza',
    'Amaneció con camiones estacionados y soldados afeitándose en la fuente. Los chicos preguntan si se pueden subir, y los grandes, cuánto se quedan.',
    {
      bring_mate: 'Llevarles mate',
      sell_food: 'Venderles comida',
      ask_them_to_leave: 'Pedir que se vayan',
    },
  ),
  candles_at_the_site: card(
    'Velas donde pasó',
    'En {{place}} la vereda está llena de flores, fotos y cera derretida. Alguien reparte velas, y otra persona junta firmas para que se sepa la verdad.',
    {
      light_one: 'Prender una vela',
      demand_truth: 'Firmar y hablar por las familias',
      give_blood: 'Ir al hospital a donar sangre',
    },
  ),
  another_flag: card(
    'Hay otra bandera en la plaza',
    'La cambiaron de noche. En el municipio atienden caras nuevas, con las mismas planillas, y piden que cada familia diga quién vive en su casa.',
    {
      keep_head_down: 'Contestar y seguir tu día',
      hide_people: 'Esconder a quienes buscan',
      join_the_fight: 'Pasar a la clandestinidad',
    },
  ),
  faith_school_act: card(
    'El acto de la escuela empieza con un rezo',
    'Desde que hay una religión oficial ({{faith}}), el acto escolar cambió. Hay familias emocionadas, y otras que se quedan de pie junto a la puerta.',
    {
      attend: 'Ir y acompañar',
      invite_everyone: 'Organizar un acto con todos los credos',
      ask_neutral_act: 'Pedir que el acto sea para todos igual',
    },
  ),
  robot_on_the_line: card(
    'Le pusieron nombre al robot',
    'La máquina nueva hace el trabajo de cuatro y no toma mate. En el vestuario la bautizaron, le pegaron una calcomanía y ahora discuten a quién reemplaza.',
    {
      learn_to_run_it: 'Aprender a manejarla',
      defend_jobs: 'Defender los cuatro puestos',
      start_workshop: 'Poner un taller que las repare',
    },
  ),
  train_is_back: card(
    'Se escucha un tren',
    'Hacía treinta años que no pasaba. La gente sale a la vía con sillas, y una mujer mayor guarda el boleto del último, por si todavía sirve.',
    {
      ride_first: 'Viajar en el primero',
      open_a_stall: 'Poner un puesto en el andén',
      ask_next_stop: 'Pedir que pare en el próximo pueblo',
    },
  ),
  nation_buys_drones: card(
    'Quieren comprar tus drones',
    '{{nation}} vio volar los drones argentinos y mandó una delegación con anteojos oscuros. Preguntan el precio, el alcance y si se puede no hacer preguntas.',
    {
      sell_armed: 'Venderlos con armamento',
      sell_civilian: 'Vender solo los de uso civil',
      refuse: 'No vender',
    },
  ),
  nation_asks_vaccines: card(
    'Piden vacunas del otro lado',
    '{{nation}} tiene un brote y las cámaras frigoríficas vacías. La vacuna argentina funciona, y la frontera queda a dos horas de camión.',
    {
      donate: 'Donar un cargamento',
      sell_doses: 'Venderlas a precio de costo',
      locals_first: 'Primero, la gente de acá',
    },
  ),
  salt_flat_water: card(
    'El agua del salar',
    'Las baterías de litio se venden solas. Cerca de {{place}}, las comunidades muestran un pozo que bajó tres metros desde que prendieron las bombas.',
    {
      share_royalties: 'Repartir regalías y cuidar los pozos',
      push_on: 'Seguir: el mundo no espera',
      pause_project: 'Frenar hasta medir el agua',
    },
  ),
  reactor_town: card(
    'Un pueblo para el reactor',
    'La central ya tiene planos y falta el lugar. Cerca de {{place}} hay agua, viento y una pintada recién hecha: "acá no".',
    {
      hold_referendum: 'Que decida el pueblo con su voto',
      build_it: 'Construirla ahí',
      move_it: 'Buscar otro lugar, más caro',
    },
  ),
  algorithm_fires: card(
    'El algoritmo eligió a 312',
    'Una empresa de {{place}} dejó que la inteligencia artificial hiciera la lista de despidos. En el puesto 47 está quien la programó.',
    {
      retrain_people: 'Pagar cursos y nuevos empleos',
      tax_machines: 'Cobrar un impuesto a la automatización',
      let_it_run: 'No meterse',
    },
  ),
  station_reopens: card(
    'La estación tiene horario otra vez',
    'Pintaron el cartel de {{place}} y pusieron en hora el reloj. El primer tren sale mañana, y todavía no está claro qué lleva: gente o granos.',
    {
      ride_along: 'Viajar en la cabina',
      cheap_tickets: 'Poner boletos baratos',
      freight_first: 'Darle prioridad a la carga',
    },
  ),
  photo_from_above: card(
    'Una foto desde el espacio',
    'El satélite argentino pasó por {{place}} y vio lo que nadie había encontrado: carpas, un fogón y un camión tapado con ramas.',
    {
      raid_the_camp: 'Mandar infantería',
      strike_the_camp: 'Golpear desde el aire',
      publish_photo: 'Publicar la foto para que se dispersen',
    },
  ),
  first_crew: card(
    'La tripulación ya tiene nombre',
    'En {{place}}, cuatro personas entrenan para la primera misión tripulada del país. La comandante pide dos cosas: presupuesto, y que alguien le explique al perro.',
    {
      fund_mission: 'Financiar la misión completa',
      bring_schools: 'Llevar a las escuelas al lanzamiento',
      sell_seats: 'Vender un asiento a una empresa',
    },
  ),
  leaked_register: card(
    'Se filtró el padrón',
    'El Estado digital guardaba todo en un mismo lugar, y ese lugar tenía la contraseña "1810". Alguien avisa, con capturas, antes de publicarlo.',
    {
      tell_everyone: 'Contarlo ya y pedir disculpas',
      fix_in_silence: 'Arreglarlo sin decir nada',
      hire_the_hacker: 'Contratar a quien lo encontró',
    },
  ),
  column_missing_names: card(
    'Faltan doce en la lista',
    'Al pasar revista hay doce camas de campaña vacías y dobladas con prolijidad. Dejaron los fusiles y una nota: "no es contra ustedes".',
    {
      go_after_them: 'Salir a buscarlos',
      talk_to_them: 'Mandarles sueldo y una promesa',
      let_them_go: 'Dejar que se vayan',
    },
  ),
  column_no_supplies: card(
    'El camión de víveres no llegó',
    'La columna está lejos de todo y queda comida para un día. Hay humo de cocina en un campo cercano y muchas miradas puestas en vos.',
    {
      buy_from_farms: 'Comprarles a los vecinos',
      take_what_you_need: 'Tomar lo que haga falta',
      tighten_belts: 'Media ración para todos',
    },
  ),
  column_prisoners: card(
    'Se rindieron con las manos en alto',
    'Después del combate quedan nueve personas sentadas en el pasto. La más chica tiene diecisiete años y pregunta si puede avisar en su casa.',
    {
      treat_them_well: 'Darles comida y un teléfono',
      win_them_over: 'Intentar que cambien de lado',
      exchange_them: 'Cambiarlos por los tuyos',
    },
  ),
  column_brave_one: card(
    'Cruzó el río tres veces',
    'Alguien de tu columna volvió por cada herido, sin que se lo pidieran. Ahora se seca las botas junto al fuego y no quiere hablar del tema.',
    {
      promote: 'Darle un ascenso',
      tell_the_press: 'Contar la historia en los diarios',
      give_leave: 'Mandarle a casa con licencia',
    },
  ),
  someone_talked: card(
    'Alguien habló',
    'La policía llegó a la casa de ayer con el plano de la casa de hoy. Son seis los que sabían, y los seis están comiendo en tu mesa.',
    {
      move_everyone: 'Mudarse esta misma noche',
      feed_false_lead: 'Dar una dirección falsa a cada uno',
      forgive: 'Decirlo en voz alta y perdonar',
    },
  ),
  comrade_arrested: card(
    'Cayó alguien de los tuyos',
    'Fue en un control, por una luz rota en el auto. No dijo nada, y eso también lo saben los que preguntan.',
    {
      pay_lawyer: 'Pagar una buena defensa',
      break_them_out: 'Sacarle de ahí por la fuerza',
      march_for_them: 'Llenar la calle de gente',
    },
  ),
  nation_quiet_offer: card(
    'Un contacto con acento',
    'Alguien que trabaja para {{nation}} ofrece cajas sin marcas y no pide recibo. Sí pide algo: que un día, cuando llame, atiendas.',
    {
      take_crates: 'Aceptar las cajas',
      tell_the_press: 'Contárselo a un diario',
      refuse: 'Decir que no',
    },
  ),
  mothers_ask_truce: card(
    'Las madres piden una tregua',
    'Son madres de soldados y de gente tuya, sentadas en el mismo banco. Trajeron una carta con dos firmas por renglón y ninguna consigna.',
    {
      accept_truce: 'Aceptar una tregua',
      ask_for_time: 'Pedir unos días para pensarlo',
      say_no: 'Decir que todavía no',
    },
  ),
  five_minutes_on_air: card(
    'Cinco minutos al aire',
    'Una radio de pueblo te presta la antena hasta que lleguen a cortarla. El operador levanta la mano: tres, dos, uno.',
    {
      call_to_streets: 'Llamar a salir a la calle',
      read_names: 'Leer los nombres de los presos',
      play_a_song: 'Poner una canción prohibida',
    },
  ),
  two_ways_forward: card(
    'Dos maneras de seguir',
    'La reunión se parte en dos. La mitad quiere más fusiles; la otra mitad, un local, un sello y candidatos. Todos te miran a vos.',
    {
      more_bands: 'Armar otra banda',
      open_a_party: 'Abrir un local y hacer política',
      do_both: 'Hacer las dos cosas a la vez',
    },
  ),
};

export const MOMENTS_EN: TextTree = {
  section_leaking_roof: card(
    'The branch roof is leaking',
    'The party branch in {{place}} has nine chairs, two buckets and a meeting in half an hour. The roof will not take another storm, and everyone looks at you: the section is yours now.',
    {
      raffle: 'Hold a raffle',
      own_pocket: 'Pay for it yourself',
      ask_the_mayor: 'Ask the mayor for a hand',
    },
  ),
  section_list_night: card(
    'The night of the lists',
    'The section has to close its list before midnight. There are too many names, too few places, and someone has taken the only pen so that nothing gets signed.',
    {
      open_the_list: 'Make room for new people',
      reward_loyal: 'Reward the old hands',
      sell_a_place: 'Give a place to whoever pays for the campaign',
    },
  ),
  council_last_bus: card(
    'The last bus to the outskirts',
    'The company is dropping the line that reaches the far end of {{place}}: it says the bus runs empty. At the stop there are thirty people and one plastic chair.',
    {
      ride_it: 'Get on and count the passengers',
      pay_subsidy: 'Find the money to keep it',
      side_with_company: 'Side with the company',
    },
  ),
  council_empty_lot: card(
    'One empty lot, two plans',
    'The council of {{place}} votes on the vacant block. One folder has children’s drawings of swings; the other has towers, and lunch included.',
    {
      vote_square: 'Vote for the square',
      vote_towers: 'Vote for the towers',
      ask_neighbours: 'Ask the neighbours',
    },
  ),
  mayor_blocked_stream: card(
    'The stream is blocked',
    'Fridges, branches and half a car are choking the stream that crosses {{place}}. The driver of the only digger wants a decision before the wind turns.',
    {
      clean_it: 'Clean all of it',
      patch_it: 'Clear only the bridge',
      leave_for_later: 'Leave it for next month',
    },
  ),
  mayor_rubbish_strike: card(
    'Four days without collection',
    'Bags have buried the bins in {{place}}. The drivers want new brakes, and a dog has become the owner of the avenue.',
    {
      meet_drivers: 'Buy the brakes and settle',
      grab_a_shovel: 'Go out and collect it yourself',
      hire_others: 'Hire another company',
    },
  ),
  governor_police_camp: card(
    'The police are camping at your door',
    'Patrol cars and blue tents block the government house in {{place}}. They were not paid what they were promised, and tonight nobody is going on patrol.',
    {
      raise_wages: 'Pay the rise',
      call_gendarmes: 'Ask for gendarmes to cover the streets',
      sit_on_the_kerb: 'Sit on the kerb and hear them out',
    },
  ),
  governor_dry_river: card(
    'The river arrives dry',
    'Upstream, the next province closed its gates. In {{place}} the reservoir shows its bed, and people photograph a bridge nobody had ever seen whole.',
    {
      negotiate_quotas: 'Negotiate shares of the water',
      go_to_court: 'Take it to the Supreme Court',
      open_the_gates: 'Empty the reservoir to irrigate',
    },
  ),
  deputy_envelope: card(
    'An envelope with no sender',
    'It slides under your office door in the middle of the debate. Inside are neatly stacked notes and a card that only says "thanks in advance".',
    {
      keep_it: 'Put it in a drawer',
      film_it: 'Open it live, on camera',
      send_it_back: 'Return it through the front desk',
    },
  ),
  deputy_long_night: card(
    'Four in the morning on the floor',
    'Twenty speakers to go, the coffee has run out and two seats are snoring. It is your turn, and the only cameras left are the ones nobody turned off.',
    {
      speak_for_hours: 'Give the speech of your life',
      make_a_deal: 'Close a deal in the corridor',
      go_home: 'Speak another day',
    },
  ),
  senator_province_share: card(
    'What your province is owed',
    'The law passes if you vote for it. In return, on a folded slip of paper, they offer the funds your province has been waiting two years for.',
    {
      trade_the_vote: 'Take the slip of paper',
      hold_the_session: 'Hold up the session until it is law',
      share_with_neighbours: 'Ask the same for the provinces next door',
    },
  ),
  senator_tied_vote: card(
    'Thirty-six to thirty-six',
    'The board is tied and only your vote is missing. The whole chamber turns to look, and your phone shows fourteen missed calls.',
    {
      vote_conscience: 'Vote for what you believe',
      leave_the_room: 'Step out for some air right now',
      ask_for_works: 'Ask what gets built for that vote',
    },
  ),
  war_sealed_letter: card(
    'A letter with an official seal',
    'The war with {{nation}} has reached the letterbox. They want people for the front, hands for the depots and, in smaller print, patience.',
    {
      sign_up: 'Sign up for the front',
      work_in_supplies: 'Work in the depots',
      ask_for_peace: 'Go out and ask for peace',
    },
  ),
  war_sirens: card(
    'Sirens before dawn',
    'The radio asks for lights out: there may be planes from {{nation}}. On the stairs of the building a baby is crying and nobody knows where the shelter is.',
    {
      open_your_home: 'Open your basement to everyone',
      guide_people: 'Lead people with a torch',
      stay_inside: 'Stay in, away from the window',
    },
  ),
  curfew_check: card(
    'Three minutes past eleven',
    'The curfew began three minutes ago. A torch points at your face and a young voice asks where you are going.',
    {
      show_papers: 'Show your papers',
      cut_through_yards: 'Get away through the back yards',
      complain: 'Ask who signed the order',
    },
  ),
  draft_notice: card(
    'A call from the recruiting office',
    'The mobilization has your name, misspelt, on a list stuck to the school wall. Report on Monday with a change of clothes and no questions.',
    {
      report_for_duty: 'Report on Monday',
      ask_exemption: 'Apply for an exemption',
      tear_it_up: 'Tear up the notice in the street',
    },
  ),
  knock_at_night: card(
    'Three knocks',
    'There are two of them, muddy to the knees, with rifles wrapped in a blanket. They ask for bread and water, and watch the road more than they watch you.',
    {
      give_food: 'Give them food',
      do_not_open: 'Do not open',
      call_police: 'Call the police in a low voice',
    },
  ),
  soldiers_in_square: card(
    'A column camps in the square',
    'Morning came with lorries parked and soldiers shaving at the fountain. The children ask if they can climb up, and the adults, how long they are staying.',
    {
      bring_mate: 'Bring them mate',
      sell_food: 'Sell them food',
      ask_them_to_leave: 'Ask them to leave',
    },
  ),
  candles_at_the_site: card(
    'Candles where it happened',
    'In {{place}} the pavement is covered in flowers, photos and melted wax. Someone hands out candles, and someone else collects signatures for the truth to come out.',
    {
      light_one: 'Light a candle',
      demand_truth: 'Sign and speak for the families',
      give_blood: 'Go to the hospital and give blood',
    },
  ),
  another_flag: card(
    'Another flag in the square',
    'They changed it overnight. New faces work at the town hall, with the same forms, and ask each family to say who lives at home.',
    {
      keep_head_down: 'Answer and get on with your day',
      hide_people: 'Hide those they are looking for',
      join_the_fight: 'Go underground',
    },
  ),
  faith_school_act: card(
    'The school ceremony opens with a prayer',
    'Since there is an official religion ({{faith}}), the school ceremony has changed. Some families are moved, and others stay standing by the door.',
    {
      attend: 'Go along',
      invite_everyone: 'Organise one with every creed',
      ask_neutral_act: 'Ask for a ceremony equal for all',
    },
  ),
  robot_on_the_line: card(
    'They gave the robot a name',
    'The new machine does the work of four and never stops for mate. The changing room christened it, put a sticker on it and now argues over who it replaces.',
    {
      learn_to_run_it: 'Learn to run it',
      defend_jobs: 'Defend the four jobs',
      start_workshop: 'Open a workshop to repair them',
    },
  ),
  train_is_back: card(
    'You can hear a train',
    'None had come by in thirty years. People bring chairs out to the track, and an old woman has kept the ticket from the last one, in case it is still good.',
    {
      ride_first: 'Ride the first one',
      open_a_stall: 'Open a stall on the platform',
      ask_next_stop: 'Ask it to stop at the next town',
    },
  ),
  nation_buys_drones: card(
    'They want to buy your drones',
    '{{nation}} saw the Argentine drones fly and sent a delegation in dark glasses. They ask about the price, the range and whether questions can be avoided.',
    {
      sell_armed: 'Sell them armed',
      sell_civilian: 'Sell only the civilian model',
      refuse: 'Do not sell',
    },
  ),
  nation_asks_vaccines: card(
    'They need vaccines across the border',
    '{{nation}} has an outbreak and empty cold stores. The Argentine vaccine works, and the border is two hours away by lorry.',
    {
      donate: 'Donate a shipment',
      sell_doses: 'Sell them at cost',
      locals_first: 'People here come first',
    },
  ),
  salt_flat_water: card(
    'The water under the salt flat',
    'Lithium batteries sell themselves. Near {{place}}, the local communities show a well that has dropped three metres since the pumps were switched on.',
    {
      share_royalties: 'Share royalties and protect the wells',
      push_on: 'Press on: the world will not wait',
      pause_project: 'Stop until the water is measured',
    },
  ),
  reactor_town: card(
    'A town for the reactor',
    'The plant has its blueprints and lacks a place. Near {{place}} there is water, wind and freshly painted graffiti: "not here".',
    {
      hold_referendum: 'Let the town vote on it',
      build_it: 'Build it there',
      move_it: 'Look for another, dearer site',
    },
  ),
  algorithm_fires: card(
    'The algorithm picked 312 people',
    'A company in {{place}} let artificial intelligence write its list of layoffs. Number 47 is the person who programmed it.',
    {
      retrain_people: 'Pay for courses and new jobs',
      tax_machines: 'Tax automation',
      let_it_run: 'Stay out of it',
    },
  ),
  station_reopens: card(
    'The station has a timetable again',
    'They painted the sign in {{place}} and set the clock right. The first train leaves tomorrow, and it is not yet clear what it will carry: people or grain.',
    {
      ride_along: 'Ride in the cab',
      cheap_tickets: 'Make tickets cheap',
      freight_first: 'Give freight priority',
    },
  ),
  photo_from_above: card(
    'A photo from space',
    'The Argentine satellite passed over {{place}} and saw what nobody had found: tents, a fire pit and a lorry covered in branches.',
    {
      raid_the_camp: 'Send infantry',
      strike_the_camp: 'Strike from the air',
      publish_photo: 'Publish it so that they scatter',
    },
  ),
  first_crew: card(
    'The crew has been named',
    'In {{place}}, four people are training for the country’s first crewed mission. The commander asks for two things: a budget, and someone to explain it to her dog.',
    {
      fund_mission: 'Fund the whole mission',
      bring_schools: 'Bring schools to the launch',
      sell_seats: 'Sell a seat to a company',
    },
  ),
  leaked_register: card(
    'The register has leaked',
    'The digital state kept everything in one place, and that place had the password "1810". Someone warns you, with screenshots, before publishing it.',
    {
      tell_everyone: 'Announce it now and apologise',
      fix_in_silence: 'Fix it and say nothing',
      hire_the_hacker: 'Hire whoever found it',
    },
  ),
  column_missing_names: card(
    'Twelve names do not answer',
    'At roll call there are twelve empty camp beds, neatly folded. They left their rifles and a note: "it is nothing against you".',
    {
      go_after_them: 'Go out and find them',
      talk_to_them: 'Send them pay and a promise',
      let_them_go: 'Let them go',
    },
  ),
  column_no_supplies: card(
    'The supply lorry never came',
    'The column is far from everything with food for one day. There is kitchen smoke on a farm nearby and a lot of eyes on you.',
    {
      buy_from_farms: 'Buy from the neighbours',
      take_what_you_need: 'Take whatever is needed',
      tighten_belts: 'Half rations for everyone',
    },
  ),
  column_prisoners: card(
    'They gave up with their hands raised',
    'After the fighting nine people are left sitting on the grass. The youngest is seventeen and asks if they can call home.',
    {
      treat_them_well: 'Give them food and a phone',
      win_them_over: 'Try to win them over',
      exchange_them: 'Exchange them for your own',
    },
  ),
  column_brave_one: card(
    'Across the river, three times',
    'Someone in your column went back for each of the wounded without being asked. Now they are drying their boots by the fire and would rather not talk about it.',
    {
      promote: 'Promote them',
      tell_the_press: 'Tell the story to the papers',
      give_leave: 'Send them home on leave',
    },
  ),
  someone_talked: card(
    'Somebody talked',
    'The police reached yesterday’s house with a plan of today’s. Six people knew, and all six are eating at your table.',
    {
      move_everyone: 'Move out tonight',
      feed_false_lead: 'Give each one a false address',
      forgive: 'Say it out loud and forgive',
    },
  ),
  comrade_arrested: card(
    'One of yours has been caught',
    'It was at a checkpoint, over a broken car light. They said nothing, and those asking the questions know that too.',
    {
      pay_lawyer: 'Pay for a good defence',
      break_them_out: 'Get them out by force',
      march_for_them: 'Fill the streets with people',
    },
  ),
  nation_quiet_offer: card(
    'A contact with an accent',
    'Someone who works for {{nation}} offers unmarked crates and wants no receipt. They do want one thing: that one day, when they call, you pick up.',
    {
      take_crates: 'Accept the crates',
      tell_the_press: 'Tell a newspaper',
      refuse: 'Say no',
    },
  ),
  mothers_ask_truce: card(
    'The mothers ask for a truce',
    'Mothers of soldiers and of your own people share one bench. They brought a letter with two signatures on every line and not a single slogan.',
    {
      accept_truce: 'Accept a truce',
      ask_for_time: 'Ask for a few days to think',
      say_no: 'Say not yet',
    },
  ),
  five_minutes_on_air: card(
    'Five minutes on air',
    'A small-town radio lends you its aerial until they come to cut it off. The operator raises a hand: three, two, one.',
    {
      call_to_streets: 'Call people out to the streets',
      read_names: 'Read out the names of the prisoners',
      play_a_song: 'Play a banned song',
    },
  ),
  two_ways_forward: card(
    'Two ways forward',
    'The meeting splits in half. One side wants more rifles; the other, an office, a rubber stamp and candidates. Everyone is looking at you.',
    {
      more_bands: 'Raise another band',
      open_a_party: 'Open an office and do politics',
      do_both: 'Do both at once',
    },
  ),
};
