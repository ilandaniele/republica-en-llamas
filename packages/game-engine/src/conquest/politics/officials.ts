import { AI_PARTIES, CAPITAL } from '../constants.js';
import { textHash } from '../textHash.js';
import type { ConquestPartyId, ConquestState } from '../types.js';
import type { City } from '../world/grid.js';
import { heldProvinces } from './nominees.js';

/** Invented people: any likeness to a real politician would be chance. */
const FIRST_NAMES = {
  f: ['Azucena', 'Brígida', 'Carmela', 'Delia', 'Elvira', 'Felisa', 'Griselda', 'Hebe', 'Ofelia', 'Zulema'],
  m: [
    'Anselmo',
    'Basilio',
    'Cirilo',
    'Demetrio',
    'Efraín',
    'Facundo',
    'Gregorio',
    'Heriberto',
    'Nicanor',
    'Zenón',
  ],
} as const;
const LAST_NAMES = [
  'Achával',
  'Barrionuevo Paz',
  'Cañete',
  'Dávalos',
  'Echagüe',
  'Funes Roca',
  'Garmendia',
  'Huarpe',
  'Irusta',
  'Leguizamón',
  'Maidana',
  'Nahuel',
  'Oyarzábal',
  'Paredes Soto',
  'Quiroz',
  'Riquelme Sosa',
  'Santillán',
  'Toledo Vega',
  'Urquieta',
  'Villafañe',
] as const;
/** Out of a hundred towns, those run by the party that governs their province. */
const LOYAL_TOWNS = 62;

export interface Official {
  office: 'gobernador' | 'intendente';
  name: string;
  party: ConquestPartyId;
  isYou: boolean;
  /** For the interface to give the same person always the same face. */
  look: { gender: 'f' | 'm'; roll: number };
}

type Seat = Pick<Official, 'office' | 'party'>;

/** The same person all through a term, and somebody else when the seat changes hands. */
function invented(state: ConquestState, place: string, { office, party }: Seat): Official {
  const roll = textHash(`${state.seed} ${office} ${place} ${party}`);
  const gender = roll % 2 ? 'f' : 'm';
  const firstNames = FIRST_NAMES[gender];
  const first = firstNames[Math.floor(roll / 2) % firstNames.length]!;
  const last = LAST_NAMES[Math.floor(roll / 97) % LAST_NAMES.length]!;
  return { office, party, name: `${first} ${last}`, isYou: false, look: { gender, roll } };
}

const holdsOffice = ({ player }: ConquestState, office: Official['office'], province: string) =>
  player.status === 'active' && player.office === office && player.home === province;

const you = (official: Official, { player }: ConquestState): Official => ({
  ...official,
  name: player.name,
  party: player.party ?? official.party,
  isYou: true,
});

/** Who governs a province: the player, somebody they put forward or an invented politician of the party in power. */
export function governorOf(state: ConquestState, province: string): Official {
  const official = invented(state, province, {
    office: 'gobernador',
    party: state.provinces[province]!.governor,
  });
  if (holdsOffice(state, 'gobernador', province)) return you(official, state);
  const nominee = heldProvinces(state).includes(province) && state.politics!.nominees[province];
  if (!nominee) return official;
  const gender = nominee.split(' ')[0]!.endsWith('a') ? 'f' : 'm';
  return { ...official, name: nominee, look: { ...official.look, gender } };
}

/** Who runs a city, often from the party of the governor; the capital of the country has no mayor of its own. */
export function mayorOf(state: ConquestState, { id, province }: City): Official | null {
  if (province === CAPITAL) return null;
  const { governor } = state.provinces[province]!;
  const roll = textHash(`${state.seed} ${id}`);
  const others = AI_PARTIES.filter((party) => party !== governor);
  const party = roll % 100 < LOYAL_TOWNS ? governor : others[Math.floor(roll / 100) % others.length]!;
  const official = invented(state, id, { office: 'intendente', party });
  return id === province && holdsOffice(state, 'intendente', province) ? you(official, state) : official;
}
