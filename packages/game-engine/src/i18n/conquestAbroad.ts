import type { TextTree } from './flattenTexts.js';
import { card } from './worldCardText.js';

/** People and trouble in the country next door, and the political career of a foreigner there. */
export const ABROAD_CARDS_ES: TextTree = {
  abroad_consulate: card(
    'El consulado de los viernes',
    'En {{nation}} el consulado argentino atiende dos horas por semana. Hay treinta personas, un solo mostrador y una señora que no entiende el formulario.',
    {
      help_with_forms: 'Ayudar a llenar los formularios',
      complain_aloud: 'Quejarte en voz alta por todos',
      wait_your_turn: 'Esperar tu número',
    },
  ),
  abroad_football_bar: card(
    'El único de celeste y blanco',
    'Juegan las dos selecciones y entraste al bar equivocado. Se dan vuelta todos a la vez, pero alguien te corre una silla.',
    {
      laugh_along: 'Bancarte las cargadas y reírte',
      defend_the_shirt: 'Gritar el gol en la cara',
      pay_a_round: 'Pagar una ronda para todos',
    },
  ),
  abroad_border_workers: card(
    'La fila del puente',
    'Son las seis y ya hay doscientas personas que cruzan a {{nation}} para trabajar por día. Hoy la casilla abrió una sola ventanilla.',
    {
      share_the_mate: 'Convidar mate en la fila',
      speak_up_for_them: 'Ir a reclamar que abran otra',
      take_a_shift: 'Cruzar con ellos y trabajar el día',
    },
  ),
  abroad_radio: card(
    'La radio del barrio',
    'El estudio está forrado con cajas de huevos. "Hoy nos visita alguien de Argentina del que se empieza a hablar", dice el conductor, y se prende la luz roja.',
    {
      tell_your_story: 'Contar cómo llegaste',
      criticise_the_mayor: 'Hablar del intendente de acá',
      greet_home: 'Mandar un saludo a los de allá',
    },
  ),
  abroad_shopping_bags: card(
    'El día que convino cruzar',
    'El cambio se movió y media Argentina vino a {{nation}} a comprar. En el techo de un auto entran cuatro cubiertas, una tele y una frazada.',
    {
      buy_to_resell: 'Comprar para revender allá',
      help_load: 'Ayudar a cargar por una propina',
      share_the_prices: 'Anotar los precios y avisar a todos',
    },
  ),
  abroad_asado: card(
    'El asado de los que se fueron',
    'Un patio prestado, una guitarra y quince argentinos que discuten cómo se prende el fuego. Cada uno dice que se vuelve el año que viene.',
    {
      sing_with_them: 'Quedarte a cantar',
      organise_the_community: 'Proponer que se organicen',
      ask_for_contacts: 'Preguntar quién tiene trabajo',
    },
  ),
  abroad_student_march: card(
    'La marcha no es tuya, pero casi',
    'Los estudiantes de {{nation}} cortan la avenida por el boleto. Una chica te ofrece la punta de una bandera y te pregunta de dónde sos.',
    {
      march_in_front: 'Agarrar la bandera y marchar adelante',
      film_it: 'Filmar y contarlo',
      watch_from_the_kerb: 'Mirar desde la vereda',
    },
  ),
  abroad_boarding_house: card(
    'Pieza con ventana, sin preguntas',
    'La dueña de la pensión muestra un cuarto donde entra la cama o entrás vos. "Los argentinos hablan mucho, pero pagan", dice.',
    {
      rent_the_room: 'Alquilar la pieza',
      pay_with_repairs: 'Pagarle con arreglos',
      sleep_at_the_station: 'Dormir en la terminal',
    },
  ),
  abroad_papers: card(
    'Papeles, por favor',
    'Un patrullero te corta el paso y dos policías de {{nation}} te piden el permiso de estadía. Venció hace rato y los dos lo saben.',
    {
      show_and_explain: 'Mostrar lo que tenés y explicar',
      pay_the_fine: 'Pagar la multa y pedir el recibo',
      argue_with_them: 'Discutirles delante de la gente',
    },
  ),
  abroad_union_hall: card(
    'Le toca al compañero de afuera',
    'El galpón está lleno y alguien grita que hable el argentino. En {{nation}} nunca subió nadie de otro país a esa tarima.',
    {
      speak_from_the_stage: 'Subir y hablar',
      listen_and_note: 'Escuchar y tomar nota',
      bring_food: 'Encargarte de la comida',
    },
  ),
  abroad_tv_debate: card(
    'La silla de la punta',
    'Te invitan al debate de la televisión de {{nation}}. La primera pregunta es por qué tendrían que escuchar a alguien que nació en otro lado.',
    {
      attack_hard: 'Contestar con todo',
      speak_for_both_countries: 'Hablar de lo que une a los dos países',
      stay_calm: 'Responder sin levantar la voz',
    },
  ),
  abroad_go_home: card(
    '"Volvete a tu país"',
    'Lo pintaron en tu pared. Un hombre te lo repite en la cara y dos vecinos salen a defenderte. En {{nation}} ya te siguen de cerca: un problema más y te expulsan.',
    {
      lower_your_profile: 'No aparecer por unas semanas',
      invite_the_block: 'Invitar a comer a toda la cuadra',
      answer_back: 'Contestarle ahí mismo',
    },
  ),
  abroad_embassy_offer: card(
    'Un sobre sobre la mesa',
    'Alguien de la embajada te cita en un café. Sabe que en {{nation}} te escuchan y quiere que le cuentes quién es quién en cada reunión.',
    {
      take_the_envelope: 'Guardar el sobre',
      refuse_and_tell: 'Decir que no y contarlo',
      be_a_bridge: 'Ofrecer acercar a los dos gobiernos',
    },
  ),
  abroad_join: card(
    'Tres sombrillas en la plaza',
    'En {{nation}} las tres mesas te hacen señas: a la izquierda {{left}}, en el centro {{centre}} y a la derecha {{right}}. Un extranjero puede militar y llegar a concejal, no a presidente.',
    {
      join_left: 'Sumarte a {{left}}',
      join_centre: 'Sumarte a {{centre}}',
      join_right: 'Sumarte a {{right}}',
      keep_looking: 'Seguir mirando',
    },
  ),
  abroad_council_night: card(
    'Ganó alguien de afuera',
    'El último sobre te da la banca de concejal. Es lo más alto a lo que llega un extranjero en {{nation}}, y en el local nadie se quiere ir a dormir.',
    {
      thank_the_neighbours: 'Agradecer casa por casa',
      speak_to_both_shores: 'Hablarles también a los de Argentina',
      promise_order: 'Prometer cuentas claras',
    },
  ),
  abroad_deported: card(
    'Un avión de madrugada',
    'El gobierno de {{nation}} te puso en un avión a Argentina y te cerró la frontera por unos meses. Detrás de la reja, unos pocos te despiden con velas.',
    {
      tell_the_press: 'Contarlo en cada radio',
      appeal_the_ban: 'Pagar a alguien que apele',
      start_again: 'Dormir y empezar de nuevo acá',
    },
  ),
};

export const ABROAD_CARDS_EN: TextTree = {
  abroad_consulate: card(
    'The consulate on Fridays',
    'In {{nation}} the Argentine consulate opens two hours a week. There are thirty people, one counter and a woman who cannot make sense of the form.',
    {
      help_with_forms: 'Help fill in the forms',
      complain_aloud: 'Complain out loud for everyone',
      wait_your_turn: 'Wait for your number',
    },
  ),
  abroad_football_bar: card(
    'The only one in sky blue and white',
    'The two national teams are playing and you walked into the wrong bar. Everyone turns round at once, but somebody pulls out a chair for you.',
    {
      laugh_along: 'Take the teasing and laugh',
      defend_the_shirt: 'Shout the goal in their faces',
      pay_a_round: 'Buy everyone a round',
    },
  ),
  abroad_border_workers: card(
    'The queue at the bridge',
    'It is six in the morning and two hundred people are already crossing to {{nation}} for a day of work. Today the booth opened a single window.',
    {
      share_the_mate: 'Share your mate in the queue',
      speak_up_for_them: 'Go and demand another window',
      take_a_shift: 'Cross with them and work the day',
    },
  ),
  abroad_radio: card(
    'The neighbourhood radio',
    'The studio is lined with egg cartons. "Today we have somebody from Argentina people are starting to talk about", says the host, and the red light comes on.',
    {
      tell_your_story: 'Tell how you got here',
      criticise_the_mayor: 'Talk about the mayor of this town',
      greet_home: 'Send a greeting to those back home',
    },
  ),
  abroad_shopping_bags: card(
    'The day it paid to cross',
    'The exchange rate moved and half of Argentina came to {{nation}} to shop. Four tyres, a television and a blanket fit on the roof of a car.',
    {
      buy_to_resell: 'Buy to sell back home',
      help_load: 'Help load for a tip',
      share_the_prices: 'Note the prices and tell everyone',
    },
  ),
  abroad_asado: card(
    'The barbecue of those who left',
    'A borrowed yard, a guitar and fifteen Argentines arguing over how to light the fire. Every one of them says they are going back next year.',
    {
      sing_with_them: 'Stay and sing',
      organise_the_community: 'Suggest they get organised',
      ask_for_contacts: 'Ask who has work',
    },
  ),
  abroad_student_march: card(
    'Not your march, but almost',
    'The students of {{nation}} block the avenue over the bus fare. A girl offers you one end of a banner and asks where you are from.',
    {
      march_in_front: 'Take the banner and march in front',
      film_it: 'Film it and tell the story',
      watch_from_the_kerb: 'Watch from the kerb',
    },
  ),
  abroad_boarding_house: card(
    'Room with a window, no questions',
    'The landlady shows a room where either the bed fits or you do. "Argentines talk a lot, but they pay", she says.',
    {
      rent_the_room: 'Rent the room',
      pay_with_repairs: 'Pay her with repairs',
      sleep_at_the_station: 'Sleep at the bus station',
    },
  ),
  abroad_papers: card(
    'Papers, please',
    'A patrol car blocks your way and two officers of {{nation}} ask for your permit to stay. It ran out a while ago and all three of you know it.',
    {
      show_and_explain: 'Show what you have and explain',
      pay_the_fine: 'Pay the fine and ask for a receipt',
      argue_with_them: 'Argue in front of everyone',
    },
  ),
  abroad_union_hall: card(
    'Let the one from abroad speak',
    'The hall is full and somebody shouts for the Argentine to speak. In {{nation}} nobody from another country ever stood on that stage.',
    {
      speak_from_the_stage: 'Go up and speak',
      listen_and_note: 'Listen and take notes',
      bring_food: 'Take care of the food',
    },
  ),
  abroad_tv_debate: card(
    'The chair at the end',
    'You are invited to the debate on the television of {{nation}}. The first question is why they should listen to somebody born elsewhere.',
    {
      attack_hard: 'Answer with everything',
      speak_for_both_countries: 'Talk about what joins both countries',
      stay_calm: 'Answer without raising your voice',
    },
  ),
  abroad_go_home: card(
    '"Go back to your country"',
    'They painted it on your wall. A man repeats it to your face and two neighbours come out to defend you. {{nation}} is watching you closely: one more problem and you are out.',
    {
      lower_your_profile: 'Keep out of sight for some weeks',
      invite_the_block: 'Invite the whole block to eat',
      answer_back: 'Answer him right there',
    },
  ),
  abroad_embassy_offer: card(
    'An envelope on the table',
    'Somebody from the embassy asks you to a café. They know people in {{nation}} listen to you and want to hear who is who at every meeting.',
    {
      take_the_envelope: 'Keep the envelope',
      refuse_and_tell: 'Say no and tell everyone',
      be_a_bridge: 'Offer to bring both governments closer',
    },
  ),
  abroad_join: card(
    'Three umbrellas in the square',
    'In {{nation}} the three tables wave at you: on the left {{left}}, in the centre {{centre}} and on the right {{right}}. A foreigner can campaign and reach the council, not the presidency.',
    {
      join_left: 'Join {{left}}',
      join_centre: 'Join {{centre}}',
      join_right: 'Join {{right}}',
      keep_looking: 'Keep looking',
    },
  ),
  abroad_council_night: card(
    'Somebody from abroad won',
    'The last envelope gives you the seat on the council. It is as high as a foreigner gets in {{nation}}, and nobody at the office wants to go to bed.',
    {
      thank_the_neighbours: 'Thank them door by door',
      speak_to_both_shores: 'Speak to those in Argentina too',
      promise_order: 'Promise clean accounts',
    },
  ),
  abroad_deported: card(
    'A plane before dawn',
    'The government of {{nation}} put you on a plane to Argentina and closed the border to you for some months. Behind the fence, a few people say goodbye with candles.',
    {
      tell_the_press: 'Tell it on every radio',
      appeal_the_ban: 'Pay somebody to appeal',
      start_again: 'Sleep and start again here',
    },
  ),
};

type Named = Record<'news' | 'act' | 'actHint' | 'error' | 'movement' | 'abroadRank', Record<string, string>>;

/** What is done in the country next door, who the player can be there and what each thing is called. */
export const ABROAD_NAMES_ES: Named = {
  news: {
    abroad_joined: 'Turno {{turn}}: empezaste a militar en {{nation}}.',
    abroad_referent: 'Turno {{turn}}: ya sos referente de tu movimiento en {{nation}}.',
    abroad_leader: 'Turno {{turn}}: dirigís tu movimiento en {{nation}}.',
    abroad_resident: 'Turno {{turn}}: conseguiste la residencia en {{nation}}.',
    abroad_elected: 'Turno {{turn}}: te eligieron concejal en {{nation}}.',
    abroad_lost: 'Turno {{turn}}: perdiste la elección de concejal en {{nation}}.',
    abroad_seat_lost: 'Turno {{turn}}: tanto tiempo afuera te costó la banca en {{nation}}.',
    abroad_expelled: 'Turno {{turn}}: el gobierno de {{nation}} te expulsó del país.',
    state_visit: 'Turno {{turn}}: hiciste una visita oficial a {{nation}}.',
  },
  act: {
    meet_locals: 'Conocer gente de acá',
    work_abroad: 'Trabajar por el día',
    seek_movement: 'Buscar un movimiento',
    militate_abroad: 'Militar acá',
    speak_abroad: 'Hablar en la plaza',
    seek_residency: 'Pedir la residencia',
    run_abroad: 'Ser candidato a concejal',
    state_visit: 'Hacer una visita oficial',
  },
  actHint: {
    meet_locals: 'Te empiezan a conocer en este país.',
    work_abroad: 'Pagan en el día y sin preguntar mucho, pero sin papeles te exponés.',
    seek_movement: 'Con 18 de fama local, tres movimientos te reciben.',
    militate_abroad: 'Subís dentro de tu movimiento: referente con 30, dirigente con 70.',
    speak_abroad: 'Se entera mucha gente, también la policía y los de allá.',
    seek_residency: 'Con 30 de fama local. Después llamás la mitad de la atención.',
    run_abroad: 'Pide residencia, ser dirigente y 50 de fama. Es lo más alto para un extranjero.',
    state_visit: 'Mejora la relación entre los dos países. Una cada seis turnos.',
  },
  error: {
    needs_movement: 'Primero sumate a un movimiento de este país.',
    needs_fame: 'Todavía no te conocen lo suficiente en este país.',
    needs_residency: 'Primero conseguí la residencia.',
    needs_leadership: 'Primero tenés que dirigir tu movimiento acá.',
  },
  movement: {
    uy_left: 'Movimiento del Puerto',
    uy_centre: 'Encuentro de las Orillas',
    uy_right: 'Unión de los Ceibos',
    cl_left: 'Marea Cordillerana',
    cl_centre: 'Puente Ciudadano',
    cl_right: 'Orden y Cobre',
    py_left: 'Tierra Colorada',
    py_centre: 'Encuentro del Río',
    py_right: 'Alianza del Lapacho',
    bo_left: 'Voces del Altiplano',
    bo_centre: 'Camino del Valle',
    bo_right: 'Frente de los Viñedos',
    br_left: 'Onda del Sur',
    br_centre: 'Puente Gaúcho',
    br_right: 'Fuerza del Campo',
  },
  abroadRank: {
    guest: 'De visita',
    militant: 'Militante',
    referent: 'Referente',
    leader: 'Dirigente',
    councillor: 'Concejal',
  },
};

/** What the panels say about the country next door. */
export const ABROAD_UI_ES: Record<string, string> = {
  title: 'Tu vida en {{nation}}',
  lives: 'Tu vida en otros países',
  fame: 'Fama local',
  attention: 'Atención de las autoridades',
  militancy: 'Militancia',
  resident: 'Con residencia',
  noResidency: 'Sin residencia',
  danger: 'Si la atención llega a 100, te expulsan.',
  banned_one: 'No te dejan entrar por {{count}} turno.',
  banned_other: 'No te dejan entrar por {{count}} turnos.',
  war: 'Hay guerra: la frontera está cerrada.',
  unknown: 'Nadie te conoce todavía. Andá y hacete un nombre: podés trabajar, militar y llegar a concejal.',
  presidentHint: 'Con una visita oficial mejora la relación entre los dos países.',
  where: '{{city}}, {{nation}}',
  otherCountry: 'Otro país',
  dossier: 'Ver el país',
  goCity: 'Ir a {{city}}',
  toCity: 'En {{city}} podés hacer más cosas.',
  fameChange: 'Fama en {{nation}} {{change}}',
  militancyChange: 'Militancia {{change}}',
  attentionChange: 'Atención {{change}}',
  noCrime: 'Estás en {{nation}}: acá no te alcanzan los robos de Argentina.',
};

export const ABROAD_NAMES_EN: Named = {
  news: {
    abroad_joined: 'Turn {{turn}}: you began to campaign in {{nation}}.',
    abroad_referent: 'Turn {{turn}}: you are now an organiser of your movement in {{nation}}.',
    abroad_leader: 'Turn {{turn}}: you lead your movement in {{nation}}.',
    abroad_resident: 'Turn {{turn}}: you got your residency in {{nation}}.',
    abroad_elected: 'Turn {{turn}}: you were elected to the council in {{nation}}.',
    abroad_lost: 'Turn {{turn}}: you lost the council election in {{nation}}.',
    abroad_seat_lost: 'Turn {{turn}}: so long away cost you your seat in {{nation}}.',
    abroad_expelled: 'Turn {{turn}}: the government of {{nation}} expelled you.',
    state_visit: 'Turn {{turn}}: you paid an official visit to {{nation}}.',
  },
  act: {
    meet_locals: 'Meet people here',
    work_abroad: 'Work by the day',
    seek_movement: 'Look for a movement',
    militate_abroad: 'Campaign here',
    speak_abroad: 'Speak in the square',
    seek_residency: 'Apply for residency',
    run_abroad: 'Run for the council',
    state_visit: 'Pay an official visit',
  },
  actHint: {
    meet_locals: 'People begin to know you in this country.',
    work_abroad: 'They pay the same day and ask little, but without papers you are exposed.',
    seek_movement: 'With 18 of local fame, three movements will have you.',
    militate_abroad: 'You rise within your movement: organiser at 30, leader at 70.',
    speak_abroad: 'Many people hear of it, the police and those back home too.',
    seek_residency: 'With 30 of local fame. Afterwards you draw half the attention.',
    run_abroad: 'Takes residency, leading the movement and 50 of fame. As high as a foreigner gets.',
    state_visit: 'Improves relations between both countries. One every six turns.',
  },
  error: {
    needs_movement: 'Join a movement of this country first.',
    needs_fame: 'People here do not know you well enough yet.',
    needs_residency: 'Get your residency first.',
    needs_leadership: 'You have to lead your movement here first.',
  },
  movement: {
    uy_left: 'Harbour Movement',
    uy_centre: 'Two Shores Forum',
    uy_right: 'Union of the Ceibo',
    cl_left: 'Andean Tide',
    cl_centre: 'Citizens’ Bridge',
    cl_right: 'Order and Copper',
    py_left: 'Red Earth',
    py_centre: 'River Forum',
    py_right: 'Lapacho Alliance',
    bo_left: 'Voices of the Highlands',
    bo_centre: 'Valley Road',
    bo_right: 'Vineyard Front',
    br_left: 'Southern Wave',
    br_centre: 'Gaucho Bridge',
    br_right: 'Strength of the Fields',
  },
  abroadRank: {
    guest: 'Visitor',
    militant: 'Activist',
    referent: 'Organiser',
    leader: 'Leader',
    councillor: 'Councillor',
  },
};

/** What the panels say about the country next door. */
export const ABROAD_UI_EN: Record<string, string> = {
  title: 'Your life in {{nation}}',
  lives: 'Your life in other countries',
  fame: 'Local fame',
  attention: 'Attention from the authorities',
  militancy: 'Campaigning',
  resident: 'Resident',
  noResidency: 'Without residency',
  danger: 'If attention reaches 100, they expel you.',
  banned_one: 'They will not let you in for {{count}} turn.',
  banned_other: 'They will not let you in for {{count}} turns.',
  war: 'There is a war: the border is closed.',
  unknown: 'Nobody knows you yet. Go and make a name: you can work, campaign and reach the council.',
  presidentHint: 'An official visit improves relations between both countries.',
  where: '{{city}}, {{nation}}',
  otherCountry: 'Another country',
  dossier: 'See the country',
  goCity: 'Go to {{city}}',
  toCity: 'There is more to do in {{city}}.',
  fameChange: 'Fame in {{nation}} {{change}}',
  militancyChange: 'Campaigning {{change}}',
  attentionChange: 'Attention {{change}}',
  noCrime: 'You are in {{nation}}: the robberies of Argentina do not reach you here.',
};
