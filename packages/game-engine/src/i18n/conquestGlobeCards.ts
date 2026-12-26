import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** Trouble in the rest of the world, on the president's desk and out in the street. */
export const GLOBE_CARDS_ES: TextTree = {
  globe_oil_shock: card(
    'El petróleo se dispara',
    'Se corta la producción en {{nation}} y el barril sube cada hora. El ministro trae dos planillas: en una explotan las tarifas, en la otra explota el déficit.',
    {
      raise_prices: 'Trasladar la suba al surtidor',
      freeze_prices: 'Congelar los precios y pagar la diferencia',
      sell_our_oil: 'Exportar todo lo que dé Vaca Muerta',
    },
  ),
  globe_trade_war: card(
    'Dos socios, una sola silla',
    '{{nation}} y {{rival}} se cierran la aduana. Los dos embajadores piden la misma audiencia, el mismo día, y quieren saber de qué lado está la Argentina.',
    {
      back_first: 'Apoyar a {{nation}}',
      back_second: 'Apoyar a {{rival}}',
      sell_to_both: 'Venderles a los dos sin hacer ruido',
    },
  ),
  globe_border_clash: card(
    'Disparos en una frontera lejana',
    'Hay combates entre {{nation}} y {{rival}}. La Cancillería recuerda que la Argentina ya medió en otras guerras. El Ejército recuerda que los dos compran raciones.',
    {
      send_mediator: 'Mandar una misión de paz',
      sell_supplies: 'Venderle alimentos y ropa a {{nation}}',
      stay_out: 'No meterse',
    },
  ),
  globe_coup: card(
    'Tanques frente a otro palacio',
    'Una junta tomó el poder en {{nation}}. Su primer cable pide reconocimiento. El segundo, de su embajador acá, pide asilo.',
    {
      recognise: 'Reconocer al nuevo gobierno',
      condemn: 'Condenar el golpe',
      open_embassy: 'Abrir la embajada a los perseguidos',
    },
  ),
  globe_debt_crisis: card(
    'Otro país deja de pagar',
    '{{nation}} anunció que no paga su deuda. En las pantallas de los bancos, la Argentina aparece en la misma lista, un renglón más abajo.',
    {
      lend_hand: 'Prestarles reservas',
      guard_reserves: 'Cuidar los dólares propios',
      court_investors: 'Salir a buscar a los que se van de ahí',
    },
  ),
  globe_epidemic: card(
    'Un virus con pasaporte',
    'En {{nation}} los hospitales no dan abasto. Mañana aterrizan tres vuelos en Ezeiza. La ministra de Salud no se sienta: espera la orden de pie.',
    {
      stop_flights: 'Suspender los vuelos',
      send_doctors: 'Mandar médicos y vacunas',
      wait_and_see: 'Esperar a tener más datos',
    },
  ),
  globe_bad_harvest: card(
    'Falta trigo en el mundo',
    'La sequía arruinó la cosecha de {{nation}} y el precio del grano vuela. En Rosario hacen cola los barcos. En los barrios, la gente mira el pan.',
    {
      sell_everything: 'Exportar todo lo posible',
      tax_exports: 'Subir las retenciones',
      send_wheat: 'Mandar un barco de ayuda',
    },
  ),
  globe_canal_block: card(
    'Nadie pasa por el canal',
    'El paso de {{nation}} está cerrado y hay cientos de barcos parados. Algunos ya preguntan por la vuelta larga: la que pasa por el sur argentino.',
    {
      pay_long_route: 'Pagar el flete más caro',
      escort_ships: 'Escoltar los barcos propios',
      offer_port: 'Ofrecer los puertos del sur',
    },
  ),
  street_flash_oil_shock: card(
    'La cola del surtidor',
    'Por el corte en {{nation}}, la nafta aumentó dos veces hoy. En la estación de {{place}} la cola dobla la esquina y un playero ya no contesta más preguntas.',
    {
      share_rides: 'Organizar viajes compartidos',
      fill_drums: 'Llenar bidones y revender',
      protest_at_pump: 'Cortar la calle con los taxistas',
    },
  ),
  street_flash_trade_war: card(
    'Repuestos que no llegan',
    '{{nation}} y {{rival}} se pelean y el taller de {{place}} se queda sin piezas. El dueño mira una máquina vieja: con ganas, esa parte se podría hacer acá.',
    {
      sell_to_first: 'Conseguir pedidos de {{nation}}',
      make_it_here: 'Fabricarla en el taller',
      stock_up: 'Comprar de más y apostar a la suba',
    },
  ),
  street_flash_border_clash: card(
    'Llegan familias de lejos',
    'Una familia que escapó de la guerra entre {{nation}} y {{rival}} baja del micro en {{place}}. Traen dos valijas y una dirección escrita a mano que ya no existe.',
    {
      host_family: 'Darles un lugar',
      march_for_peace: 'Marchar por la paz',
      write_report: 'Viajar a contar lo que pasa',
    },
  ),
  street_flash_coup: card(
    'Velas frente al consulado',
    'Hubo un golpe en {{nation}}. En {{place}}, sus vecinos de siempre prenden velas y llaman a teléfonos que no contestan. Alguien pregunta en voz baja si tenés una pieza.',
    {
      join_vigil: 'Quedarte en la vigilia',
      hide_exile: 'Esconder a un perseguido',
      keep_working: 'Seguir con lo tuyo',
    },
  ),
  street_flash_debt_crisis: card(
    'La fila del banco',
    '{{nation}} no paga su deuda y en {{place}} la gente recuerda otras filas. El cajero dice que hay plata para todos. Lo dice tres veces.',
    {
      buy_dollars: 'Comprar dólares',
      calm_the_queue: 'Calmar a la gente',
      buy_cheap_bonds: 'Comprar bonos baratos',
    },
  ),
  street_flash_epidemic: card(
    'Barbijos en la farmacia',
    'El virus de {{nation}} llegó al barrio. En la salita de {{place}} hay cuarenta sillas, sesenta personas y una sola enfermera.',
    {
      volunteer: 'Ofrecerte para ayudar',
      sew_masks: 'Coser barbijos y venderlos',
      stay_home: 'Quedarte en casa',
    },
  ),
  street_flash_bad_harvest: card(
    'El pan de cada semana',
    'Falló la cosecha en {{nation}} y el mundo compra trigo argentino. El campo de {{place}} busca brazos y la panadería ya no fía.',
    {
      work_harvest: 'Ir a trabajar a la cosecha',
      community_oven: 'Armar un horno comunitario',
      hoard_flour: 'Guardar harina y esperar',
    },
  ),
  street_flash_canal_block: card(
    'Estantes vacíos',
    'Con el paso de {{nation}} cerrado, en {{place}} faltan celulares, remedios y juguetes. En la feria, lo usado empieza a valer como nuevo.',
    {
      fix_old_parts: 'Arreglar cosas viejas',
      organise_swap: 'Organizar una feria de trueque',
      resell_stock: 'Revender lo que queda, más caro',
    },
  ),
};

export const GLOBE_CARDS_EN: TextTree = {
  globe_oil_shock: card(
    'Oil goes through the roof',
    'Output stops in {{nation}} and the barrel climbs by the hour. The minister brings two spreadsheets: in one the bills explode, in the other the deficit does.',
    {
      raise_prices: 'Pass the rise on to the pump',
      freeze_prices: 'Freeze prices and pay the difference',
      sell_our_oil: 'Export all that Vaca Muerta can give',
    },
  ),
  globe_trade_war: card(
    'Two partners, one chair',
    '{{nation}} and {{rival}} close customs on each other. Both ambassadors ask for the same meeting, on the same day, and want to know whose side Argentina is on.',
    {
      back_first: 'Back {{nation}}',
      back_second: 'Back {{rival}}',
      sell_to_both: 'Quietly sell to both',
    },
  ),
  globe_border_clash: card(
    'Shots on a distant border',
    '{{nation}} and {{rival}} are fighting. The Foreign Ministry recalls that Argentina has mediated wars before. The Army recalls that both of them buy rations.',
    {
      send_mediator: 'Send a peace mission',
      sell_supplies: 'Sell food and clothing to {{nation}}',
      stay_out: 'Stay out of it',
    },
  ),
  globe_coup: card(
    'Tanks outside another palace',
    'A junta has seized power in {{nation}}. Its first cable asks for recognition. The second, from its ambassador here, asks for asylum.',
    {
      recognise: 'Recognise the new government',
      condemn: 'Condemn the coup',
      open_embassy: 'Open the embassy to the persecuted',
    },
  ),
  globe_debt_crisis: card(
    'Another country stops paying',
    '{{nation}} has announced it will not pay its debt. On the banks’ screens Argentina is on the same list, one line below.',
    {
      lend_hand: 'Lend them reserves',
      guard_reserves: 'Guard our own dollars',
      court_investors: 'Go after those who are leaving',
    },
  ),
  globe_epidemic: card(
    'A virus with a passport',
    'Hospitals in {{nation}} are overwhelmed. Three flights land at Ezeiza tomorrow. The Health Minister will not sit down: she waits for the order on her feet.',
    {
      stop_flights: 'Suspend the flights',
      send_doctors: 'Send doctors and vaccines',
      wait_and_see: 'Wait for better data',
    },
  ),
  globe_bad_harvest: card(
    'The world is short of wheat',
    'Drought ruined the harvest in {{nation}} and grain prices soar. In Rosario the ships queue up. In the neighbourhoods, people are looking at the bread.',
    {
      sell_everything: 'Export as much as possible',
      tax_exports: 'Raise export duties',
      send_wheat: 'Send a relief ship',
    },
  ),
  globe_canal_block: card(
    'Nobody gets through the canal',
    'The passage at {{nation}} is closed and hundreds of ships are stuck. Some already ask about the long way round: the one past southern Argentina.',
    {
      pay_long_route: 'Pay the dearer freight',
      escort_ships: 'Escort our own ships',
      offer_port: 'Offer the southern ports',
    },
  ),
  street_flash_oil_shock: card(
    'The queue at the pump',
    'With {{nation}} cut off, petrol has gone up twice today. At the station in {{place}} the queue turns the corner and the attendant has stopped answering questions.',
    {
      share_rides: 'Organise shared rides',
      fill_drums: 'Fill drums and resell',
      protest_at_pump: 'Block the street with the taxi drivers',
    },
  ),
  street_flash_trade_war: card(
    'Parts that never arrive',
    '{{nation}} and {{rival}} are at odds and the workshop in {{place}} runs out of parts. The owner eyes an old machine: with some will, that piece could be made here.',
    {
      sell_to_first: 'Win orders from {{nation}}',
      make_it_here: 'Make it in the workshop',
      stock_up: 'Overbuy and bet on the rise',
    },
  ),
  street_flash_border_clash: card(
    'Families from far away',
    'A family who fled the war between {{nation}} and {{rival}} steps off the bus in {{place}}. They carry two suitcases and a handwritten address that no longer exists.',
    {
      host_family: 'Give them a place to stay',
      march_for_peace: 'March for peace',
      write_report: 'Travel and tell the story',
    },
  ),
  street_flash_coup: card(
    'Candles outside the consulate',
    'There was a coup in {{nation}}. In {{place}}, lifelong neighbours light candles and call phones nobody answers. Someone asks under their breath whether you have a spare room.',
    {
      join_vigil: 'Stay at the vigil',
      hide_exile: 'Hide someone on the run',
      keep_working: 'Get on with your own work',
    },
  ),
  street_flash_debt_crisis: card(
    'The queue at the bank',
    '{{nation}} is not paying its debt and in {{place}} people remember other queues. The teller says there is money for everyone. He says it three times.',
    {
      buy_dollars: 'Buy dollars',
      calm_the_queue: 'Calm people down',
      buy_cheap_bonds: 'Buy cheap bonds',
    },
  ),
  street_flash_epidemic: card(
    'Face masks at the chemist',
    'The virus from {{nation}} has reached the neighbourhood. The clinic in {{place}} has forty chairs, sixty people and a single nurse.',
    {
      volunteer: 'Offer to help',
      sew_masks: 'Sew masks and sell them',
      stay_home: 'Stay at home',
    },
  ),
  street_flash_bad_harvest: card(
    'Our weekly bread',
    'The harvest failed in {{nation}} and the world is buying Argentine wheat. The fields of {{place}} need hands and the bakery no longer gives credit.',
    {
      work_harvest: 'Go and work the harvest',
      community_oven: 'Set up a community oven',
      hoard_flour: 'Store flour and wait',
    },
  ),
  street_flash_canal_block: card(
    'Empty shelves',
    'With the passage at {{nation}} closed, {{place}} is short of phones, medicine and toys. At the street market, second-hand is starting to cost like new.',
    {
      fix_old_parts: 'Repair old things',
      organise_swap: 'Organise a swap market',
      resell_stock: 'Resell what is left, for more',
    },
  ),
};
