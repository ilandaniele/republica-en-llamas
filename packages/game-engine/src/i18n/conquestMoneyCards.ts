import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** An empty pocket, a full one, and what each of them pushes people to. */
export const MONEY_CARDS_ES: TextTree = {
  prices_up: card(
    'Todo aumentó otra vez',
    'En {{place}} la fila del almacén avanza en silencio. La dueña tacha un precio y escribe otro mientras vos contás lo que te queda.',
    {
      buy_together: 'Comprar al por mayor con los vecinos',
      ask_for_raise: 'Pedir un aumento',
      second_job: 'Buscar otro trabajo de noche',
    },
  ),
  rent_abuse: card(
    'Te quieren duplicar el alquiler',
    'El dueño vino con un papel ya firmado por él. Dice que hay diez familias esperando la casa y que tenés hasta el viernes.',
    {
      pay_the_rise: 'Pagar lo que pide',
      move_far_away: 'Mudarte lejos, a algo más barato',
      fight_the_rise: 'No firmar y llevarlo a mediación',
    },
  ),
  empty_fridge: card(
    'La heladera vacía',
    'Queda medio limón y una luz que titila. Es martes, faltan días para cobrar y en casa ya nadie pregunta qué hay de comer.',
    {
      soup_kitchen: 'Ir al comedor del barrio',
      sell_the_tv: 'Vender el televisor',
      borrow_from_lender: 'Pedirle a un prestamista',
    },
  ),
  debt_collector: card(
    'Vienen a cobrar',
    'Dos hombres esperan apoyados en tu puerta. Uno sonríe, el otro lee en voz alta cuánto debés y en qué escuela estudia tu sobrino.',
    {
      pay_a_part: 'Pagar una parte',
      hide_from_them: 'Salir por atrás',
      work_it_off: 'Pagar trabajando para ellos',
    },
  ),
  offer_bank: card(
    'Te ofrecen asaltar un banco',
    'Un conocido te invita un café que no podés pagar. Tiene un plano, tres personas y un lugar libre: el tuyo. Dice que con esto se acaba el hambre.',
    { go_in: 'Entrar con ellos', warn_the_bank: 'Avisar al banco', say_no: 'Decir que no y volver a casa' },
  ),
  offer_pensioners: card(
    'La casa de unos jubilados',
    '"Viven solos y guardan todo en el ropero", te dicen. Vos conocés la casa: una vez, de chico, te dieron la merienda ahí.',
    { go_in: 'Entrar a robar', warn_them: 'Avisarles a los viejos', say_no: 'No meterte' },
  ),
  offer_packets: card(
    'Unos paquetes para vender',
    'En una esquina de {{place}} te muestran una mochila. No hace falta saber mucho, dicen: la llevás, la vendés y mañana comés.',
    { sell_them: 'Vender la droga', report_them: 'Denunciarlos', say_no: 'Decir que no' },
  ),
  offer_corner: card(
    'Te ofrecen cuidar una esquina',
    'La banda del barrio busca a alguien que mire y avise. Pagan por noche, en la mano, y nadie pide currículum.',
    {
      keep_watch: 'Aceptar y vigilar para ellos',
      ask_the_parish: 'Pedir ayuda en la parroquia',
      say_no: 'Decir que no y bajar la vista',
    },
  ),
  office_envelope: card(
    'Un sobre en el cajón',
    'Alguien lo dejó en tu despacho sin firmar. Alcanza para tapar todos tus agujeros, y sabés muy bien qué expediente esperan que apures.',
    {
      keep_it: 'Quedártelo',
      hand_it_in: 'Llevarlo a la justicia',
      send_it_back: 'Devolverlo sin decir nada',
    },
  ),
  bank_closing: card(
    'Dicen que mañana cierran los bancos',
    'El rumor llegó antes que el diario. En {{place}} ya hay cola en el cajero y tus ahorros están del otro lado del vidrio.',
    {
      queue_all_night: 'Hacer la cola toda la noche',
      buy_dollars: 'Sacar lo que puedas y comprar dólares',
      trust_the_bank: 'Dejar la plata en el banco',
    },
  ),
  sure_business: card(
    'Un negocio que no puede fallar',
    'Un compañero de la secundaria llega con zapatos nuevos. Promete duplicarte la plata en un mes y no contesta de dónde sale.',
    {
      put_money_in: 'Poner plata',
      open_a_shop: 'Usarla para abrir un local propio',
      warn_the_family: 'Avisar a la familia que no entre',
    },
  ),
  tax_letter: card(
    'Una carta de impuestos',
    'Ahora que te va bien, alguien hizo cuentas. La carta es amable, el número no. Tenés diez días para contestar.',
    {
      pay_it_all: 'Pagar todo',
      hide_it_abroad: 'Esconder la plata afuera',
      hire_accountant: 'Pagarle a un buen contador',
    },
  ),
  looting_near: card(
    'Saqueos a tres cuadras',
    'En {{place}} se oyen persianas que ceden. El almacenero, que te fía hace años, te pide que te quedes con él en la puerta.',
    {
      guard_the_shop: 'Quedarte a cuidar el almacén',
      leave_town_tonight: 'Irte esta misma noche',
      lock_the_door: 'Trabar la puerta y esperar',
    },
  ),
  river_rising: card(
    'El río ya cruzó la avenida',
    'Son las tres de la mañana en {{place}} y el agua sube un escalón por hora. Una lancha pasa ofreciendo lugar para dos.',
    {
      leave_now: 'Subir a la lancha con lo puesto',
      carry_people: 'Quedarte a sacar vecinos',
      stay_on_roof: 'Subir todo al techo y aguantar',
    },
  ),
  building_shakes: card(
    'Tiembla la tierra',
    'En {{place}} la lámpara dibuja círculos y los perros callaron todos juntos. En el tercer piso alguien pide ayuda.',
    {
      run_outside: 'Salir a la calle',
      go_back_for_them: 'Subir a buscar a quien grita',
      open_the_club: 'Abrir el club para los que perdieron la casa',
    },
  ),
};

export const MONEY_CARDS_EN: TextTree = {
  prices_up: card(
    'Everything went up again',
    'In {{place}} the grocery queue moves in silence. The owner crosses out one price and writes another while you count what you have left.',
    {
      buy_together: 'Buy in bulk with the neighbours',
      ask_for_raise: 'Ask for a raise',
      second_job: 'Look for a second job at night',
    },
  ),
  rent_abuse: card(
    'They want to double your rent',
    'The landlord came with a paper he had already signed. He says ten families are waiting for the house and you have until Friday.',
    {
      pay_the_rise: 'Pay what he asks',
      move_far_away: 'Move far away, somewhere cheaper',
      fight_the_rise: 'Refuse to sign and go to mediation',
    },
  ),
  empty_fridge: card(
    'The empty fridge',
    'Half a lemon and a flickering light are all that is left. It is Tuesday, payday is days away and nobody at home asks what is for dinner any more.',
    {
      soup_kitchen: 'Go to the neighbourhood soup kitchen',
      sell_the_tv: 'Sell the television',
      borrow_from_lender: 'Borrow from a loan shark',
    },
  ),
  debt_collector: card(
    'They have come to collect',
    'Two men are leaning on your door. One smiles, the other reads out how much you owe and which school your nephew goes to.',
    {
      pay_a_part: 'Pay part of it',
      hide_from_them: 'Leave through the back',
      work_it_off: 'Work off the debt for them',
    },
  ),
  offer_bank: card(
    'They offer you a bank job',
    'Someone you know buys you a coffee you could not pay for. They have a floor plan, three people and one empty place: yours. They say this ends the hunger.',
    { go_in: 'Go in with them', warn_the_bank: 'Warn the bank', say_no: 'Say no and go home' },
  ),
  offer_pensioners: card(
    'A house with two pensioners',
    '"They live alone and keep everything in the wardrobe," they tell you. You know the house: they once gave you tea there when you were a child.',
    { go_in: 'Break in', warn_them: 'Warn the old couple', say_no: 'Stay out of it' },
  ),
  offer_packets: card(
    'Some packets to sell',
    'On a corner in {{place}} they show you a backpack. You do not need to know much, they say: carry it, sell it, and tomorrow you eat.',
    { sell_them: 'Sell the drugs', report_them: 'Report them', say_no: 'Say no' },
  ),
  offer_corner: card(
    'They offer you a corner to watch',
    'The local gang wants somebody to keep watch and give the word. They pay by the night, in cash, and nobody asks for a résumé.',
    {
      keep_watch: 'Accept and keep watch for them',
      ask_the_parish: 'Ask the parish for help',
      say_no: 'Say no and look down',
    },
  ),
  office_envelope: card(
    'An envelope in the drawer',
    'Somebody left it in your office, unsigned. It would cover every hole you have, and you know very well which file they expect you to hurry.',
    { keep_it: 'Keep it', hand_it_in: 'Take it to court', send_it_back: 'Return it and say nothing' },
  ),
  bank_closing: card(
    'They say the banks close tomorrow',
    'The rumour got here before the newspaper. In {{place}} there is already a queue at the cash machine and your savings are behind the glass.',
    {
      queue_all_night: 'Queue all night',
      buy_dollars: 'Take out what you can and buy dollars',
      trust_the_bank: 'Leave the money in the bank',
    },
  ),
  sure_business: card(
    'A business that cannot fail',
    'An old classmate turns up in new shoes. They promise to double your money in a month and will not say where it comes from.',
    {
      put_money_in: 'Put money in',
      open_a_shop: 'Use it to open your own shop',
      warn_the_family: 'Tell the family to stay out',
    },
  ),
  tax_letter: card(
    'A letter from the tax office',
    'Now that you are doing well, somebody did the sums. The letter is polite, the figure is not. You have ten days to answer.',
    {
      pay_it_all: 'Pay it all',
      hide_it_abroad: 'Hide the money abroad',
      hire_accountant: 'Pay a good accountant',
    },
  ),
  looting_near: card(
    'Looting three blocks away',
    'In {{place}} you can hear shutters giving way. The grocer who has given you credit for years asks you to stay with him at the door.',
    {
      guard_the_shop: 'Stay and guard the shop',
      leave_town_tonight: 'Leave this very night',
      lock_the_door: 'Bar the door and wait',
    },
  ),
  river_rising: card(
    'The river has crossed the avenue',
    'It is three in the morning in {{place}} and the water climbs a step an hour. A boat goes by with room for two.',
    {
      leave_now: 'Get in the boat with what you are wearing',
      carry_people: 'Stay and carry neighbours out',
      stay_on_roof: 'Haul everything to the roof and hold on',
    },
  ),
  building_shakes: card(
    'The ground is shaking',
    'In {{place}} the lamp swings in circles and the dogs all went quiet at once. On the third floor somebody is calling for help.',
    {
      run_outside: 'Get out to the street',
      go_back_for_them: 'Go up for whoever is shouting',
      open_the_club: 'Open the club to those who lost their homes',
    },
  ),
};
