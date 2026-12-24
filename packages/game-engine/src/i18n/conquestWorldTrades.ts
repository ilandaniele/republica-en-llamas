import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** What each trade finds in the places where it belongs. */
export const TRADE_ENCOUNTERS_ES: TextTree = {
  worker_night_shift: card(
    'Falta uno en el turno noche',
    'En {{place}} el portón está abierto y la planilla tiene un hueco. El capataz te mira las manos y pregunta si sabés manejar la máquina del fondo.',
    {
      cover_shift: 'Cubrir el turno',
      teach_newcomer: 'Enseñarle al pibe que recién entró',
      stop_line: 'Parar la línea hasta que arreglen la guarda',
    },
  ),
  business_warehouse: card(
    'Un galpón en venta',
    'El dueño de un depósito en {{place}} se jubila y lo entrega barato. El techo gotea, el lugar es inmejorable y hay otro interesado que llega a las cinco.',
    {
      buy_it: 'Comprarlo antes de las cinco',
      rent_a_corner: 'Alquilar un rincón y revender',
      tip_a_friend: 'Pasarle el dato a alguien que lo necesita',
    },
  ),
  military_old_unit: card(
    'Tu promoción, de guardia',
    'En {{place}} te reconoce quien durmió dos años en la cucheta de abajo. Hoy tiene gente a cargo, botas gastadas y cinco minutos para vos.',
    {
      train_with_them: 'Salir a correr con la tropa',
      hear_complaints: 'Escuchar lo que no va en los partes',
      ask_for_gear: 'Pedirle equipo que sobre',
    },
  ),
  police_crossed_file: card(
    'Un expediente con tachaduras',
    'Buscando otra cosa en la comisaría de {{place}} encontrás una carpeta con tu firma. La declaración que tomaste dice lo contrario de lo que te contaron.',
    {
      reopen_case: 'Reabrir el caso',
      hand_it_over: 'Dejársela a la fiscalía',
      leave_it: 'Devolverla al cajón, por un arreglo',
    },
  ),
  spy_wrong_suitcase: card(
    'La valija equivocada',
    'En {{place}} te entregan una valija igual a la tuya. Pesa el doble, tiene candado diplomático y alguien ya la está buscando con la mirada.',
    {
      open_it: 'Abrirla en el baño',
      swap_back: 'Devolverla con cara de distracción',
      report_it: 'Informar y esperar órdenes',
    },
  ),
  criminal_lost_cargo: card(
    'Carga sin dueño',
    'Un camión quedó cruzado cerca de {{place}}, con las luces puestas y nadie al volante. Atrás hay cajas sin remito y un teléfono que no para de sonar.',
    {
      take_it: 'Llevarte la carga',
      find_owner: 'Atender y pedir recompensa',
      burn_it: 'Borrar huellas e irte',
    },
  ),
  doctor_on_the_spot: card(
    '¿Hay un médico?',
    'Se abre una ronda en {{place}} y todos preguntan lo mismo. En el medio hay alguien en el piso, y la ambulancia más cercana está a cuarenta minutos.',
    {
      treat_there: 'Atenderlo ahí mismo',
      open_clinic: 'Dejar armada una salita',
      send_to_hospital: 'Llevarlo al hospital en un auto',
    },
  ),
  teacher_small_school: card(
    'Una escuela, un aula, once chicos',
    'Cerca de {{place}} una maestra da siete grados a la vez. Al verte entrar baja la tiza: hace dos años que no pasa por ahí nadie que sepa enseñar.',
    {
      give_class: 'Dar la clase de la tarde',
      raise_money: 'Juntar plata para otra aula',
      write_ministry: 'Escribir al ministerio',
    },
  ),
  union_at_the_gate: card(
    'Te esperan en el portón',
    'En {{place}} hay gente reunida desde las cinco de la mañana. Echaron a tres por pedir guantes, y alguien ya fue a buscar un cajón para que subas.',
    {
      call_vote: 'Votar el paro a mano alzada',
      sit_with_bosses: 'Entrar a negociar',
      share_pot: 'Quedarte a cocinar para todos',
    },
  ),
  journalist_source: card(
    'Una fuente que no da el nombre',
    'Alguien se sienta a tu lado en {{place}}, deja un sobre y se queda mirando al frente. Adentro hay tres recibos y un apellido que conoce todo el país.',
    {
      publish_now: 'Publicarlo esta noche',
      check_first: 'Chequear cada recibo',
      drop_it: 'Olvidarlo, a cambio de publicidad',
    },
  ),
  athlete_dirt_pitch: card(
    'Falta uno para el picado',
    'En una cancha de tierra de {{place}} se frena el partido. Tardan un segundo en reconocerte y dos en discutir para qué equipo jugás.',
    {
      play_along: 'Jugar hasta que no se vea la pelota',
      sign_shirts: 'Firmar camisetas',
      donate_nets: 'Pagar redes y luces',
    },
  ),
  influencer_recognised: card(
    'Te piden una foto, y otra',
    'En {{place}} se corre la voz y se arma una fila. Una señora no quiere foto: quiere que cuentes que hace ocho días no tienen agua.',
    {
      go_live: 'Transmitir en vivo con ella',
      lend_phone: 'Prestarle tu cuenta por una hora',
      sell_ad: 'Aprovechar y grabar una publicidad',
    },
  ),
};

export const TRADE_ENCOUNTERS_EN: TextTree = {
  worker_night_shift: card(
    'One short on the night shift',
    'At {{place}} the gate is open and the roster has a gap. The foreman looks at your hands and asks if you can run the machine at the back.',
    {
      cover_shift: 'Cover the shift',
      teach_newcomer: 'Teach the kid who just started',
      stop_line: 'Stop the line until the guard is fixed',
    },
  ),
  business_warehouse: card(
    'A warehouse for sale',
    'The owner of a depot at {{place}} is retiring and letting it go cheap. The roof leaks, the spot is perfect and another buyer arrives at five.',
    {
      buy_it: 'Buy it before five',
      rent_a_corner: 'Rent a corner and trade from it',
      tip_a_friend: 'Pass the tip to someone who needs it',
    },
  ),
  military_old_unit: card(
    'Your old class, on guard',
    'At {{place}} you are spotted by someone who slept two years in the bunk below yours. Now they have people under them, worn boots and five minutes for you.',
    {
      train_with_them: 'Go for a run with the troops',
      hear_complaints: 'Hear what never makes the reports',
      ask_for_gear: 'Ask for spare gear',
    },
  ),
  police_crossed_file: card(
    'A file full of crossings-out',
    'Looking for something else at the station in {{place}} you find a folder with your signature. The statement you took says the opposite of what you were told.',
    {
      reopen_case: 'Reopen the case',
      hand_it_over: 'Leave it with the prosecutors',
      leave_it: 'Put it back in the drawer, for a price',
    },
  ),
  spy_wrong_suitcase: card(
    'The wrong suitcase',
    'At {{place}} you are handed a suitcase just like yours. It weighs twice as much, has a diplomatic lock and someone is already looking around for it.',
    {
      open_it: 'Open it in the toilets',
      swap_back: 'Give it back, looking confused',
      report_it: 'Report it and wait for orders',
    },
  ),
  criminal_lost_cargo: card(
    'A load with no owner',
    'A lorry stands across the road near {{place}}, lights on and nobody at the wheel. In the back are boxes with no papers and a phone that will not stop ringing.',
    {
      take_it: 'Take the load',
      find_owner: 'Pick up and ask for a reward',
      burn_it: 'Wipe your prints and leave',
    },
  ),
  doctor_on_the_spot: card(
    'Is there a doctor?',
    'A circle opens in {{place}} and everyone asks the same thing. Someone is on the ground in the middle, and the nearest ambulance is forty minutes away.',
    {
      treat_there: 'Treat them right there',
      open_clinic: 'Leave a small clinic running',
      send_to_hospital: 'Drive them to hospital',
    },
  ),
  teacher_small_school: card(
    'One school, one room, eleven children',
    'Near {{place}} one teacher runs seven grades at once. She lowers the chalk when you walk in: nobody who can teach has come by in two years.',
    {
      give_class: 'Teach the afternoon class',
      raise_money: 'Raise money for a second room',
      write_ministry: 'Write to the ministry',
    },
  ),
  union_at_the_gate: card(
    'They are waiting at the gate',
    'People have been gathering at {{place}} since five in the morning. Three were fired for asking for gloves, and someone has gone to fetch a crate for you to stand on.',
    {
      call_vote: 'Vote the strike by show of hands',
      sit_with_bosses: 'Go in and negotiate',
      share_pot: 'Stay and cook for everyone',
    },
  ),
  journalist_source: card(
    'A source who gives no name',
    'Someone sits next to you at {{place}}, leaves an envelope and keeps looking ahead. Inside are three receipts and a surname the whole country knows.',
    {
      publish_now: 'Publish it tonight',
      check_first: 'Check every receipt',
      drop_it: 'Forget it, in exchange for advertising',
    },
  ),
  athlete_dirt_pitch: card(
    'One short for the match',
    'On a dirt pitch in {{place}} the game stops. It takes them a second to recognise you and two to argue over whose team you are on.',
    {
      play_along: 'Play until nobody can see the ball',
      sign_shirts: 'Sign shirts',
      donate_nets: 'Pay for nets and lights',
    },
  ),
  influencer_recognised: card(
    'A photo, and then another',
    'Word spreads in {{place}} and a queue forms. One woman does not want a photo: she wants you to tell people they have had no water for eight days.',
    {
      go_live: 'Go live with her',
      lend_phone: 'Lend her your account for an hour',
      sell_ad: 'Use the crowd to shoot an ad',
    },
  ),
};
