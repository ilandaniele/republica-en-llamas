import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** Life at the head of an armed organisation, next to one, and in the newspaper. */
export const GROUP_CARDS_ES: TextTree = {
  group_lieutenant: card(
    'Alguien quiere más',
    'Quien cuida {{place}} por vos llega sin avisar y no se saca la campera. Dice que hace todo el trabajo y cobra la mitad. Afuera, su gente mira a la tuya.',
    {
      pay_more: 'Pagarle más',
      give_the_zone: 'Dejarle la zona',
      replace_them: 'Reemplazarlo esta misma noche',
    },
  ),
  group_town_asks: card(
    'El pueblo viene a pedir',
    'En {{place}} la salita cerró hace años. Una maestra te pide un médico, no por simpatía: porque nadie más atiende la puerta.',
    {
      build_clinic: 'Pagar médico y salita',
      give_food: 'Mandar comida',
      send_them_away: 'Decirle que no es tu problema',
    },
  ),
  group_reporter: card(
    'Una periodista en la puerta',
    'Llegó sola a {{place}}, con un grabador y tres nombres que nadie debería conocer. Dice que la nota sale igual, con tu versión o sin ella.',
    {
      give_interview: 'Darle la entrevista',
      let_her_write: 'Dejar que publique',
      threaten_her: 'Hacerla callar con miedo',
    },
  ),
  group_state_offer: card(
    'Un sobre con membrete oficial',
    'El gobierno propone algo que no va a admitir: si soltás {{place}}, afloja la presión. El mensajero transpira. Es la primera vez que viene.',
    {
      hand_over_zone: 'Entregar la zona',
      buy_time: 'Pedir tiempo',
      answer_with_arms: 'Contestar armando otra columna',
    },
  ),
  cartel_judge: card(
    'El juez que no afloja',
    'Un juez de {{place}} pidió tus cuentas. Vive con custodia, toma siempre el mismo café y tiene fama de leer hasta la última hoja.',
    {
      send_envelope: 'Ofrecerle plata',
      hire_lawyers: 'Pagar buenos abogados',
      do_nothing: 'Dejar que siga',
    },
  ),
  cartel_extradition: card(
    'Te piden desde afuera',
    '{{nation}} quiere juzgarte y mandó el pedido con foto, huellas y un avión listo. En {{place}} ya hay gente contando cuánto vale saber dónde dormís.',
    {
      move_at_night: 'Cambiar de casa cada noche',
      pay_politicians: 'Pagar para que el pedido se pierda',
      defy_them: 'Desafiarlos en público',
    },
  ),
  cartel_lost_cargo: card(
    'Un camión que no llegó',
    'Falta un cargamento entero cerca de {{place}}. El chofer apareció atado y asustado, y cuenta una historia que cambia cada vez que la repite.',
    {
      take_the_loss: 'Asumir la pérdida',
      steal_it_back: 'Ir a buscarlo a la fuerza',
      find_the_traitor: 'Averiguar quién habló',
    },
  ),
  guerrilla_recruits: card(
    'Quieren sumarse',
    'Seis jóvenes de {{place}} caminaron toda la noche para encontrarte. El menor dice que tiene dieciocho. No los tiene.',
    {
      train_them: 'Entrenar a los mayores',
      send_them_to_school: 'Mandarlos de vuelta a estudiar',
      use_as_messengers: 'Usarlos para llevar mensajes',
    },
  ),
  guerrilla_foreign_friend: card(
    'Un amigo con acento',
    'Alguien que dice hablar por {{nation}} ofrece cajones sin marcas. No pide nada a cambio, y eso es lo que más te preocupa.',
    {
      accept_weapons: 'Aceptar las armas',
      ask_for_doctors: 'Pedir médicos en lugar de armas',
      expose_them: 'Contarle todo a la prensa',
    },
  ),
  rival_rises: card(
    'Camionetas sin patente',
    'Cerca de {{place}} hay camionetas nuevas, gente que nadie conoce y comercios que cierran temprano. Una organización armada se está quedando con la zona.',
    {
      strike_early: 'Denunciar ya, antes de que crezcan',
      warn_the_town: 'Avisar al pueblo',
      look_away: 'Aceptar una propina y mirar a otro lado',
    },
  ),
  rival_tax: card(
    'La cuota de los viernes',
    'Un chico de no más de veinte pasa por los locales de {{place}} con una libreta. No amenaza: anota. Tu nombre ya está en la página.',
    {
      pay_the_fee: 'Pagar la cuota',
      report_it: 'Hacer la denuncia',
      close_the_shop: 'Bajar la persiana en protesta',
    },
  ),
  rival_port: card(
    'Una zona sin Estado',
    'En {{place}} mandan otros. Cobran, castigan y hasta reparten juguetes. El comisario pide refuerzos y, en la misma llamada, un traslado.',
    {
      send_gendarmerie: 'Mandar a la Gendarmería',
      send_the_army: 'Mandar al Ejército',
      make_a_deal: 'Negociar en secreto',
    },
  ),
  press_front_page: card(
    'Tu cara en la tapa',
    'La Llama te dedica la portada. En el kiosco de {{place}} alguien compra dos ejemplares, uno para guardar. El título es bueno. La foto, discutible.',
    {
      thank_people: 'Agradecer y nombrar a tu gente',
      promise_more: 'Aprovechar y prometer algo grande',
      ask_for_quiet: 'Pedir que no te sigan',
    },
  ),
  press_investigation: card(
    'Una nota con números',
    'La Llama publica mañana de dónde sale tu plata. El editor llama por cortesía: hay dos planillas que cierran y una que no.',
    {
      open_the_books: 'Mostrar todas las cuentas',
      deny_everything: 'Negar todo',
      buy_the_ads: 'Comprar publicidad por un año',
    },
  ),
};

export const GROUP_CARDS_EN: TextTree = {
  group_lieutenant: card(
    'Somebody wants more',
    'Whoever minds {{place}} for you turns up unannounced and keeps their jacket on. They do all the work, they say, for half the money. Outside, their people watch yours.',
    {
      pay_more: 'Pay them more',
      give_the_zone: 'Let them have the zone',
      replace_them: 'Replace them tonight',
    },
  ),
  group_town_asks: card(
    'The town comes asking',
    'The clinic in {{place}} closed years ago. A teacher asks you for a doctor, not because she likes you: because nobody else answers the door.',
    {
      build_clinic: 'Pay for a doctor and a clinic',
      give_food: 'Send food',
      send_them_away: 'Tell her it is not your problem',
    },
  ),
  group_reporter: card(
    'A reporter at the door',
    'She came to {{place}} alone, with a recorder and three names nobody should know. The story runs anyway, she says, with your version or without it.',
    {
      give_interview: 'Give her the interview',
      let_her_write: 'Let her publish',
      threaten_her: 'Scare her into silence',
    },
  ),
  group_state_offer: card(
    'An envelope with an official seal',
    'The government proposes something it will never admit: let go of {{place}} and the pressure eases. The messenger is sweating. It is their first time here.',
    {
      hand_over_zone: 'Hand over the zone',
      buy_time: 'Ask for time',
      answer_with_arms: 'Answer by raising another column',
    },
  ),
  cartel_judge: card(
    'The judge who will not budge',
    'A judge in {{place}} has asked for your accounts. He lives under guard, always drinks the same coffee and is known for reading every last page.',
    {
      send_envelope: 'Offer him money',
      hire_lawyers: 'Pay for good lawyers',
      do_nothing: 'Let him carry on',
    },
  ),
  cartel_extradition: card(
    'Wanted abroad',
    '{{nation}} wants to put you on trial and sent the request with a photo, prints and a plane on standby. In {{place}} people are working out what your address is worth.',
    {
      move_at_night: 'Change houses every night',
      pay_politicians: 'Pay for the request to get lost',
      defy_them: 'Defy them in public',
    },
  ),
  cartel_lost_cargo: card(
    'A truck that never arrived',
    'A whole shipment has gone missing near {{place}}. The driver turned up tied and frightened, and tells a story that changes each time he repeats it.',
    {
      take_the_loss: 'Take the loss',
      steal_it_back: 'Go and take it back by force',
      find_the_traitor: 'Find out who talked',
    },
  ),
  guerrilla_recruits: card(
    'They want to join',
    'Six young people from {{place}} walked all night to find you. The youngest claims to be eighteen. That is not true.',
    {
      train_them: 'Train the older ones',
      send_them_to_school: 'Send them back to school',
      use_as_messengers: 'Use them to carry messages',
    },
  ),
  guerrilla_foreign_friend: card(
    'A friend with an accent',
    'Someone who claims to speak for {{nation}} offers unmarked crates. They ask for nothing in return, and that is what worries you most.',
    {
      accept_weapons: 'Take the weapons',
      ask_for_doctors: 'Ask for doctors instead of weapons',
      expose_them: 'Tell the press everything',
    },
  ),
  rival_rises: card(
    'Trucks without plates',
    'Near {{place}} there are new pickups, faces nobody knows and shops that close early. An armed organisation is taking the area over.',
    {
      strike_early: 'Report it now, before they grow',
      warn_the_town: 'Warn the town',
      look_away: 'Take a tip and look the other way',
    },
  ),
  rival_tax: card(
    'The Friday fee',
    'A kid of twenty at most goes round the shops of {{place}} with a notebook. No threats: just notes. Your name is already on the page.',
    {
      pay_the_fee: 'Pay the fee',
      report_it: 'Report it',
      close_the_shop: 'Pull the shutters down in protest',
    },
  ),
  rival_port: card(
    'A place without a state',
    'Others are in charge in {{place}}. They collect, they punish and they even give out toys. The local chief asks for reinforcements and, in the same call, for a transfer.',
    {
      send_gendarmerie: 'Send the Gendarmerie',
      send_the_army: 'Send the Army',
      make_a_deal: 'Negotiate in secret',
    },
  ),
  press_front_page: card(
    'Your face on the front page',
    'La Llama gives you its cover. At the newsstand in {{place}} someone buys two copies, one to keep. The headline is good. The photo is open to debate.',
    {
      thank_people: 'Say thanks and name your people',
      promise_more: 'Seize it and promise something big',
      ask_for_quiet: 'Ask them not to follow you',
    },
  ),
  press_investigation: card(
    'A story with figures',
    'Tomorrow La Llama prints where your money comes from. The editor calls out of courtesy: two of the spreadsheets add up and one does not.',
    {
      open_the_books: 'Show every account',
      deny_everything: 'Deny everything',
      buy_the_ads: 'Buy a year of advertising',
    },
  ),
};
