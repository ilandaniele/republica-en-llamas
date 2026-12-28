import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** Life behind bars, and in the neighbourhoods where a gang lives. */
export const PRISON_CARDS_ES: TextTree = {
  jail_first_night: card(
    'La primera noche adentro',
    'La puerta suena distinta de este lado. Diez personas te miran, hay ocho camas y alguien pregunta por qué estás acá.',
    {
      keep_to_yourself: 'No hablar y dormir sentado',
      share_the_little: 'Convidar lo poco que trajiste',
      stand_up: 'Plantarte ante el que manda',
    },
  ),
  jail_yard: card(
    'El patio tiene dueño',
    'Hasta el sol se paga. El que manda juega a las cartas en el único banco y te hace una seña para que te acerques.',
    {
      pay_the_yard: 'Pagar para estar tranquilo',
      challenge_the_boss: 'Desafiarlo delante de todos',
      become_lookout: 'Trabajar para él',
    },
  ),
  jail_visit: card(
    'Día de visita',
    'Viajaron cuatro horas con una torta que revisaron con un cuchillo. Queda media hora y ninguno sabe por dónde empezar.',
    {
      say_you_are_fine: 'Decir que estás bien',
      ask_for_money: 'Pedirles plata',
      send_a_message: 'Mandar un mensaje afuera',
    },
  ),
  jail_guard: card(
    'El guardia que mira para otro lado',
    'Todos saben lo que vende y a qué hora. Esta vez se frena en tu celda y deja la puerta un segundo más de lo normal.',
    {
      buy_a_phone: 'Comprarle un teléfono',
      report_the_guard: 'Denunciarlo',
      say_nothing: 'Hacerte el dormido',
    },
  ),
  jail_school: card(
    'Una maestra en el pabellón',
    'Trae tizas, veinte libros y ningún miedo. Dice que quien termina el curso sale antes, y que además aprende.',
    {
      finish_school: 'Hacer el curso',
      teach_the_others: 'Ayudarla a enseñar a leer',
      sell_the_books: 'Vender los libros',
    },
  ),
  jail_judge: card(
    'Revisan tu condena',
    'Diez minutos, una mesa y una jueza que ya leyó tu carpeta. Quiere saber quién sos ahora, no quién eras cuando entraste.',
    {
      show_good_conduct: 'Mostrar buena conducta',
      pay_a_lawyer: 'Pagarle a un abogado conocido',
      refuse_to_speak: 'No decir ni una palabra',
    },
  ),
  jail_riot: card(
    'El pabellón se levanta',
    'Hay colchones en llamas y rejas que ya no cierran. Un guardia joven quedó del lado equivocado y todos esperan que alguien decida.',
    {
      lead_the_riot: 'Ponerte al frente',
      protect_a_guard: 'Proteger al guardia',
      hide_under_the_bed: 'Esconderte',
    },
  ),
  jail_transfer: card(
    'Traslado de madrugada',
    'Te despiertan sin explicación y te suben a una camioneta. El que maneja bosteza. La puerta de atrás no cerró del todo.',
    {
      jump_from_the_van: 'Saltar en la primera curva',
      accept_the_transfer: 'Viajar tranquilo',
      pay_to_stay: 'Pagar para quedarte donde estabas',
    },
  ),
  jail_plan: card(
    'Ya te escuchan',
    'Bajaron la voz cuando te sentaste, pero para hacerte lugar. Afuera hay gente sin jefe, y adentro una pared que suena hueca.',
    {
      start_the_cartel: 'Fundar un cartel desde la celda',
      dig_with_them: 'Escapar con ellos',
      stay_out_of_it: 'Seguir solo y cumplir la condena',
    },
  ),
  jail_orders: card(
    'Órdenes desde la celda',
    'El teléfono pasa de mano en mano hasta la tuya. Afuera esperan que digas qué barrio, cuánta gente y cuánto.',
    {
      charge_the_shops: 'Cobrar protección en más barrios',
      arm_a_band: 'Armar otra banda afuera',
      buy_the_block: 'Comprar comida para todo el pabellón',
    },
  ),
  jail_rival: card(
    'Llegó alguien con otro apellido',
    'El nuevo trae gente propia y no saluda. En el comedor quedaron dos mesas, y nadie come en el medio.',
    {
      settle_it: 'Arreglarlo cara a cara',
      share_the_block: 'Repartirse el pabellón',
      ask_for_protection: 'Pedir una celda aparte',
    },
  ),
  jail_gate: card(
    'Se abre el portón',
    'Te devuelven un reloj parado y una bolsa con ropa que ya no es de tu talle. La calle está igual y vos no.',
    {
      start_over: 'Empezar de cero',
      call_old_friends: 'Llamar a los de antes',
      tell_your_story: 'Contar lo que viviste',
    },
  ),
  turf_shootout: card(
    'Tiros de madrugada',
    'En {{place}} dos bandas se pelean una esquina y la bala no pregunta. Los chicos de al lado quedaron en el patio.',
    {
      shelter_the_kids: 'Salir a buscar a los chicos',
      call_the_police: 'Llamar a la policía',
      stay_on_the_floor: 'Quedarte en el piso',
    },
  ),
  turf_shootout_president: card(
    'Otra noche de tiros en {{place}}',
    'Son las seis y ya hay cámaras en la cuadra. La intendencia pide fuerzas, la provincia pide plata y los vecinos piden que alguien vaya.',
    {
      send_gendarmerie: 'Mandar gendarmería',
      follow_the_money: 'Seguir la ruta de la plata',
      blame_the_governor: 'Decir que le toca a la provincia',
    },
  ),
  turf_house_fee: card(
    'Te cobran por cuidarte la casa',
    'Un pibe en moto te deja un papel con un número y un "cualquier cosa, avisá". Los de enfrente no pagaron: tienen la puerta quemada.',
    {
      pay_the_fee: 'Pagar todos los meses',
      organise_the_block: 'Juntar a la cuadra y no pagar nadie',
      say_you_have_nothing: 'Decirles que no tenés',
    },
  ),
  turf_corner: card(
    'El chico de la esquina',
    'Tiene trece años, zapatillas nuevas y avisa cuando pasa un patrullero. Hasta el año pasado te pedía figuritas.',
    {
      find_him_a_job: 'Conseguirle un trabajo',
      talk_to_his_mother: 'Hablar con la madre',
      cross_the_street: 'Cruzar de vereda',
    },
  ),
  turf_police_station: card(
    'La comisaría que no ve nada',
    'En {{place}} las denuncias entran y se pierden. El comisario tiene auto nuevo y te ofrece explicártelo en una cena.',
    {
      clean_the_station: 'Limpiar la comisaría',
      move_the_chief: 'Trasladar al comisario',
      take_your_share: 'Aceptar tu parte',
    },
  ),
};

export const PRISON_CARDS_EN: TextTree = {
  jail_first_night: card(
    'The first night inside',
    'The door sounds different from this side. Ten people look at you, there are eight beds and somebody asks what you are in for.',
    {
      keep_to_yourself: 'Say nothing and sleep sitting up',
      share_the_little: 'Share the little you brought',
      stand_up: 'Stand up to whoever is in charge',
    },
  ),
  jail_yard: card(
    'The yard has an owner',
    'Even the sun is paid for. The one in charge plays cards on the only bench and waves you over.',
    {
      pay_the_yard: 'Pay to be left alone',
      challenge_the_boss: 'Challenge him in front of everyone',
      become_lookout: 'Work for him',
    },
  ),
  jail_visit: card(
    'Visiting day',
    'They travelled four hours with a cake that was searched with a knife. There is half an hour left and nobody knows where to begin.',
    {
      say_you_are_fine: 'Say you are fine',
      ask_for_money: 'Ask them for money',
      send_a_message: 'Send a message outside',
    },
  ),
  jail_guard: card(
    'The guard who looks away',
    'Everyone knows what he sells and at what time. This time he stops at your cell and leaves the door open a second too long.',
    {
      buy_a_phone: 'Buy a phone from him',
      report_the_guard: 'Report him',
      say_nothing: 'Pretend to be asleep',
    },
  ),
  jail_school: card(
    'A teacher on the block',
    'She brings chalk, twenty books and no fear. She says whoever finishes the course leaves sooner, and learns something too.',
    {
      finish_school: 'Take the course',
      teach_the_others: 'Help her teach others to read',
      sell_the_books: 'Sell the books',
    },
  ),
  jail_judge: card(
    'Your sentence is under review',
    'Ten minutes, a table and a judge who has already read your file. She wants to know who you are now, not who you were when you came in.',
    {
      show_good_conduct: 'Show good conduct',
      pay_a_lawyer: 'Pay a well-known lawyer',
      refuse_to_speak: 'Not say a word',
    },
  ),
  jail_riot: card(
    'The block rises up',
    'Mattresses are burning and the gates no longer shut. A young guard is on the wrong side and everyone waits for somebody to decide.',
    { lead_the_riot: 'Take the lead', protect_a_guard: 'Protect the guard', hide_under_the_bed: 'Hide' },
  ),
  jail_transfer: card(
    'Moved before dawn',
    'They wake you without a word and put you in a van. The driver yawns. The back door did not quite shut.',
    {
      jump_from_the_van: 'Jump out at the first bend',
      accept_the_transfer: 'Ride along quietly',
      pay_to_stay: 'Pay to stay where you were',
    },
  ),
  jail_plan: card(
    'They listen to you now',
    'They lowered their voices when you sat down, but to make room for you. Outside there are people without a boss, and inside a wall that sounds hollow.',
    {
      start_the_cartel: 'Found a cartel from the cell',
      dig_with_them: 'Escape with them',
      stay_out_of_it: 'Keep to yourself and serve the sentence',
    },
  ),
  jail_orders: card(
    'Orders from the cell',
    'The phone goes from hand to hand until it reaches yours. Outside they wait for you to say which neighbourhood, how many people and how much.',
    {
      charge_the_shops: 'Charge for protection in more areas',
      arm_a_band: 'Arm another band outside',
      buy_the_block: 'Buy food for the whole block',
    },
  ),
  jail_rival: card(
    'Someone with another name arrived',
    'The newcomer brings their own people and greets nobody. In the dining hall there are now two tables, and nobody eats in between.',
    {
      settle_it: 'Settle it face to face',
      share_the_block: 'Split the block',
      ask_for_protection: 'Ask for a separate cell',
    },
  ),
  jail_gate: card(
    'The gate opens',
    'They hand you a stopped watch and a bag of clothes that no longer fit. The street is the same and you are not.',
    {
      start_over: 'Start over',
      call_old_friends: 'Call the old crowd',
      tell_your_story: 'Tell people what you lived through',
    },
  ),
  turf_shootout: card(
    'Gunfire before dawn',
    'In {{place}} two gangs are fighting over a corner and bullets do not ask. The children next door are still in the yard.',
    {
      shelter_the_kids: 'Go out for the children',
      call_the_police: 'Call the police',
      stay_on_the_floor: 'Stay on the floor',
    },
  ),
  turf_shootout_president: card(
    'Another night of gunfire in {{place}}',
    'It is six o’clock and there are cameras on the block already. The city wants forces, the province wants money and the neighbours want somebody to come.',
    {
      send_gendarmerie: 'Send the gendarmerie',
      follow_the_money: 'Follow the money',
      blame_the_governor: 'Say it is up to the province',
    },
  ),
  turf_house_fee: card(
    'They charge you to watch your house',
    'A kid on a motorbike leaves a note with a figure and "anything you need, just ask". The people opposite did not pay: their door is burnt.',
    {
      pay_the_fee: 'Pay every month',
      organise_the_block: 'Get the whole block not to pay',
      say_you_have_nothing: 'Tell them you have nothing',
    },
  ),
  turf_corner: card(
    'The kid on the corner',
    'He is thirteen, has new trainers and gives the word when a patrol car goes by. Until last year he used to ask you for football stickers.',
    {
      find_him_a_job: 'Find him a job',
      talk_to_his_mother: 'Talk to his mother',
      cross_the_street: 'Cross the street',
    },
  ),
  turf_police_station: card(
    'The station that sees nothing',
    'In {{place}} complaints go in and get lost. The chief has a new car and offers to explain it over dinner.',
    {
      clean_the_station: 'Clean up the station',
      move_the_chief: 'Move the chief elsewhere',
      take_your_share: 'Take your share',
    },
  ),
};
