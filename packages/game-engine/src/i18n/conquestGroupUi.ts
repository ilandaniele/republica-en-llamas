import { flattenTexts } from './conquestWorldNames.js';

/** The newspaper, the player's own organisation and what each army carries. */
export const CONQUEST_GROUP_UI_ES: Record<string, string> = flattenTexts('conquest.world', {
  paper: {
    issue: 'Edición del turno {{turn}}',
    world: 'En el mundo',
    home: 'En el país',
    settled: 'Se terminó',
    quiet: 'Nada grave en el mundo esta semana. Los corresponsales piden franco.',
    noHome: 'Todavía no hay noticias del país.',
    since_zero: 'Noticia de este turno',
    since_one: 'Empezó hace un turno',
    since_other: 'Empezó hace {{count}} turnos',
    stage: { '1': 'Recién empieza', '2': 'Empeora', '3': 'Fuera de control' },
    real: 'Tema de las noticias reales',
    source:
      'Los temas y los países con los que arrancó esta partida salen de las noticias del {{date}}. Los titulares y lo que pasa después son ficción.',
    gdelt: 'Fuente: GDELT Project',
  },
  group: {
    title: 'Tu organización',
    intro:
      'Con nombre propio podés tomar zonas: puertos, fronteras, ciudades, campos y yacimientos. Cada una paga todos los turnos y te sirve para reclutar.',
    kind: 'Qué vas a fundar',
    name: { cartel: 'Un cartel', guerrilla: 'Una guerrilla' },
    hint: {
      cartel:
        'Cobra más, sobre todo en puertos y fronteras. Compra blindados y drones. El Estado lo busca más.',
      guerrilla: 'Cobra menos y llama menos la atención. Suma artillería tomada al Ejército.',
    },
    called: 'Nombre',
    found: 'Fundar',
    protection: 'Los barrios que cuidás te dejan {{funds}} de plata por turno.',
    introInside:
      'Con 35 de respeto adentro podés fundar tu organización desde la celda: afuera arranca una banda y los primeros negocios ya te pagan.',
    grip: {
      1: '{{name}} vende en algunas esquinas.',
      2: '{{name}} maneja barrios enteros y cobra por cuidar las casas.',
      3: 'Nadie abre un negocio sin pagarle a {{name}}.',
    },
    noZones:
      'Todavía no controlás ninguna zona. Andá a un puerto, una frontera, un campo o una ciudad y tomalo, o mandá una unidad.',
    income_one: 'Una zona te deja {{funds}} de plata por turno. Dejá gente cerca: el Estado la va a buscar.',
    income_other:
      '{{count}} zonas te dejan {{funds}} de plata por turno. Dejá gente cerca: el Estado las va a buscar.',
    pays: '+{{funds}} por turno',
  },
  gear: {
    rifle: 'Fusil',
    tank: 'Blindado',
    howitzer: 'Artillería',
    warship: 'Buques de clase',
    submarine: 'Submarinos de clase',
    drone: 'Dron',
  },
});

export const CONQUEST_GROUP_UI_EN: Record<string, string> = flattenTexts('conquest.world', {
  paper: {
    issue: 'Issue of turn {{turn}}',
    world: 'Around the world',
    home: 'At home',
    settled: 'It is over',
    quiet: 'Nothing serious in the world this week. The correspondents are asking for a day off.',
    noHome: 'There is no news from the country yet.',
    since_zero: 'News of this turn',
    since_one: 'Began one turn ago',
    since_other: 'Began {{count}} turns ago',
    stage: { '1': 'Just starting', '2': 'Getting worse', '3': 'Out of control' },
    real: 'A topic from the real news',
    source:
      'The topics and countries this game began with come from the news of {{date}}. The headlines and what happens next are fiction.',
    gdelt: 'Source: GDELT Project',
  },
  group: {
    title: 'Your organisation',
    intro:
      'With a name of its own it can take zones: ports, borders, cities, farms and oil fields. Each one pays every turn and lets you recruit there.',
    kind: 'What you will found',
    name: { cartel: 'A cartel', guerrilla: 'A guerrilla' },
    hint: {
      cartel:
        'Earns more, above all in ports and at borders. Buys armour and drones. The state hunts it harder.',
      guerrilla: 'Earns less and draws less attention. Adds artillery taken from the Army.',
    },
    called: 'Name',
    found: 'Found it',
    protection: 'The areas you look after bring in {{funds}} money a turn.',
    introInside:
      'With 35 respect inside you can found your organisation from the cell: a band starts outside and the first shops already pay you.',
    grip: {
      1: '{{name}} sells on a few corners.',
      2: '{{name}} runs whole neighbourhoods and charges to watch the houses.',
      3: 'Nobody opens a shop without paying {{name}}.',
    },
    noZones:
      'You control no zone yet. Go to a port, a border, a farm or a city and take it, or send a unit there.',
    income_one: 'One zone brings you {{funds}} funds a turn. Keep people nearby: the state will come for it.',
    income_other:
      '{{count}} zones bring you {{funds}} funds a turn. Keep people nearby: the state will come for them.',
    pays: '+{{funds}} a turn',
  },
  gear: {
    rifle: 'Rifle',
    tank: 'Armour',
    howitzer: 'Artillery',
    warship: 'Ship class',
    submarine: 'Submarine class',
    drone: 'Drone',
  },
});
