import { ELECTION_DISTRICTS } from '../electionNight.js';
import type { ConquestOffice, ConquestPartyId, ConquestTrade, NeighbourCountry } from './types.js';

export type AiPartyId = Exclude<ConquestPartyId, 'player'>;

export const AI_PARTIES: readonly AiPartyId[] = [
  'libertarios',
  'pj',
  'ucr',
  'pro',
  'izquierda',
  'provinciales',
];
export const CONQUEST_PARTIES: readonly ConquestPartyId[] = [...AI_PARTIES, 'player'];

export const PARTY_COLORS: Record<AiPartyId, string> = {
  libertarios: '#8b5cf6',
  pj: '#3b82f6',
  ucr: '#e5484d',
  pro: '#facc15',
  izquierda: '#9f1239',
  provinciales: '#22c55e',
};

export const PLAYER_PARTY_COLORS = ['#f97316', '#14b8a6', '#ec4899', '#a3e635', '#e2e8f0'] as const;

export const CAPITAL = '02';
export const CONQUEST_PROVINCE_IDS: readonly string[] = ELECTION_DISTRICTS.map(([id]) => id);

const SHORT_NAMES: Record<string, string> = { '02': 'CABA', '94': 'Tierra del Fuego' };

export function conquestProvinceName(id: string): string {
  return SHORT_NAMES[id] ?? ELECTION_DISTRICTS.find(([districtId]) => districtId === id)?.[1] ?? id;
}

export const BASE_SUPPORT: Record<ConquestPartyId, number> = {
  libertarios: 24,
  pj: 25,
  ucr: 14,
  pro: 14,
  izquierda: 8,
  provinciales: 15,
  player: 0,
};

// Fictional regional strongholds for the game map; not electoral data.
export const STRONGHOLDS: Record<string, AiPartyId> = {
  '02': 'pro',
  '06': 'pj',
  '10': 'pj',
  '14': 'libertarios',
  '18': 'ucr',
  '22': 'pj',
  '26': 'provinciales',
  '30': 'pro',
  '34': 'pj',
  '38': 'ucr',
  '42': 'pj',
  '46': 'pj',
  '50': 'ucr',
  '54': 'provinciales',
  '58': 'provinciales',
  '62': 'provinciales',
  '66': 'provinciales',
  '70': 'provinciales',
  '74': 'pj',
  '78': 'izquierda',
  '82': 'ucr',
  '86': 'pj',
  '90': 'pj',
  '94': 'libertarios',
};

/** The country across each border province. */
export const BORDER_COUNTRIES: Readonly<Record<string, NeighbourCountry>> = {
  '34': 'paraguay',
  '38': 'bolivia',
  '50': 'chile',
  '54': 'brasil',
  '58': 'chile',
  '66': 'bolivia',
  '78': 'chile',
  '94': 'chile',
};

export const OFFICE_LADDER: readonly ConquestOffice[] = [
  'civilian',
  'concejal',
  'intendente',
  'gobernador',
  'diputado',
  'senador',
  'presidente',
];

/** How far up each office is: the last three are all within reach of whoever got to govern a province. */
export const CAREER_STAGE: Record<ConquestOffice, number> = {
  civilian: 0,
  concejal: 1,
  intendente: 2,
  gobernador: 3,
  diputado: 4,
  senador: 4,
  presidente: 4,
};

/** What each office is worth when it pays and when it asks for donations. */
export const OFFICE_WAGE: Record<ConquestOffice, number> = {
  civilian: 0,
  concejal: 1,
  intendente: 2,
  gobernador: 4,
  diputado: 3,
  senador: 4,
  presidente: 5,
};

/** Troops the player may send in one move from their home province, growing with the office held. */
export const TROOP_COMMAND: Record<ConquestOffice, number> = {
  civilian: 0,
  concejal: 1,
  intendente: 2,
  diputado: 3,
  senador: 3,
  gobernador: Number.POSITIVE_INFINITY,
  presidente: Number.POSITIVE_INFINITY,
};

export const OFFICE_POINTS: Record<ConquestOffice, number> = {
  civilian: 0,
  concejal: 1,
  intendente: 2,
  gobernador: 5,
  diputado: 5,
  senador: 6,
  presidente: 10,
};

export const RENOWN_REQUIRED: Record<ConquestOffice, number> = {
  civilian: 0,
  concejal: 5,
  intendente: 18,
  gobernador: 40,
  diputado: 45,
  senador: 52,
  presidente: 60,
};

/** Renown above an office's requirement needed to carry an established party's full vote. */
export const NOMINATION_MARGIN = 30;

/** Share of an established party's vote that follows whoever chairs its section at home, on top of their fame. */
export const SECTION_PULL = 0.15;

/** Support the player's party loses each turn in office: governing wears you down. */
export const OFFICE_WEAR = 1;

/** Minimum vote share for proportional seats; plurality offices use 0. */
export const SEAT_THRESHOLD: Partial<Record<ConquestOffice, number>> = {
  concejal: 10,
  diputado: 18,
  senador: 25,
};

/** Election-day swing on the projected share; the national race is the least predictable. */
export const ELECTION_SWING: Record<ConquestOffice, number> = {
  civilian: 6,
  concejal: 6,
  intendente: 6,
  gobernador: 6,
  diputado: 6,
  senador: 6,
  presidente: 10,
};

/** Security lost each turn from public exposure in office. */
export const EXPOSURE: Record<ConquestOffice, number> = {
  civilian: 0,
  concejal: 0,
  intendente: 1,
  gobernador: 2,
  diputado: 1,
  senador: 1,
  presidente: 3,
};

/** Actions a turn in the living world, where there is more to do than in the classic game. */
export const WORLD_ACTION_POINTS = 3;
/** Longer mandates than the classic game: wars, treaties and inventions take time. */
export const WORLD_ELECTION_EVERY = 6;

export const CONQUEST_DEFAULTS = {
  /** Only the classic board and its ranking end by the calendar; the living world has no last turn. */
  turnLimit: 40,
  electionEvery: 4,
  actionPoints: 2,
  funds: 40,
  security: 50,
} as const;

/** A historical president starts known, funded and guarded, but must still win re-election. */
export const SCENARIO_PRESIDENT_START = { funds: 60, renown: 90, security: 70 } as const;

export const COSTS = {
  foundParty: 30,
  alliance: 20,
  campaign: 10,
  security: 20,
  train: 10,
  supplies: 15,
} as const;

export const MAX_ALLIES = 2;

export const CONQUEST_TRADES: readonly ConquestTrade[] = [
  'worker',
  'business',
  'military',
  'police',
  'spy',
  'criminal',
  'doctor',
  'teacher',
  'union',
  'journalist',
  'athlete',
  'influencer',
];

export const MAX_PATH_RANK = 5;

export const PATH_COSTS = {
  business: 20,
  spyCourse: 15,
  invest: 25,
} as const;

/** Funds each business rank pays at the end of every turn. */
export const DIVIDEND_PER_RANK = 4;
export const HEAT_DECAY = 3;
/** Heat at which the police can come knocking. */
export const ARREST_HEAT = 60;
/** Lowest military or police rank that commands the home province's troops. */
export const PATH_COMMAND_RANK = 2;
/** From this rank the command also reaches the neighbouring state-held provinces. */
export const PATH_REGIONAL_RANK = 4;
/** Renown a civilian party leader needs to arm a rebel home province. */
export const REBEL_LEADER_RENOWN = 40;
export const SECURITY_HIRE_GAIN = 25;
export const ASSASSINATION_THRESHOLD = 15;
export const ASSASSINATION_CHANCE = 0.6;
export const TROOPS_PER_TRAINING = 3;
export const SUPPLIES_PER_DEVELOPMENT = 20;
export const SUPPLIES_PER_BATTLE = 5;
export const MAX_BATTLE_CLASHES = 6;
export const MAX_HOSTILE_TROOPS = 12;
export const REBELLION_UNREST = 45;
export const COUP_UNREST = 55;
export const REVOLT_UNREST = 60;
/** A calm country tips into war when this many provinces sit at rebellion unrest, or the capital at coup unrest. */
export const CRISIS_PROVINCES = 5;
/** In war mode the whole country runs hotter. */
export const WAR_UNREST_PRESSURE = 15;
