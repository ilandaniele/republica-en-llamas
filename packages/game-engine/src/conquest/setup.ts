import { ELECTION_DISTRICTS } from '../electionNight.js';
import { PROVINCES } from '../world/constants.js';
import type { ProvinceId } from '../world/types.js';
import { clamp, createRng } from '../utils.js';
import { CONQUEST_ADJACENCY } from './adjacency.js';
import { AI_PARTIES, BASE_SUPPORT, CONQUEST_DEFAULTS, STRONGHOLDS } from './constants.js';
import { rollBetween, shiftSupport, supportLeader } from './support.js';
import type { ConquestOptions, ConquestPartyId, ConquestProvince, ConquestState } from './types.js';

// The main game's six simulated provinces keep their documented base unrest here.
const WORLD_PROVINCE_CODES: Record<string, ProvinceId> = {
  '06': 'buenos_aires',
  '14': 'cordoba',
  '82': 'santa_fe',
  '50': 'mendoza',
  '90': 'tucuman',
  '58': 'neuquen',
};

function initialSupport(id: string, rng: () => number): Record<ConquestPartyId, number> {
  let support = { ...BASE_SUPPORT };
  support = shiftSupport(support, STRONGHOLDS[id]!, 16);
  for (const party of AI_PARTIES) support = shiftSupport(support, party, rollBetween(rng, -5, 5));
  return support;
}

function createProvince(id: string, weight: number, rng: () => number): ConquestProvince {
  const support = initialSupport(id, rng);
  const worldProvince = WORLD_PROVINCE_CODES[id];
  const baseUnrest = worldProvince ? PROVINCES[worldProvince].baseUnrest : rollBetween(rng, 15, 35);
  return {
    id,
    weight,
    adjacent: CONQUEST_ADJACENCY[id] ?? [],
    governor: supportLeader(support),
    support,
    unrest: clamp(baseUnrest + rollBetween(rng, -5, 10), 0, 100),
    baseUnrest,
    force: 'state',
    troops: 2 + Math.min(6, Math.round(weight / 20)) + rollBetween(rng, 0, 2),
  };
}

export function isConquestProvince(id: string): boolean {
  return ELECTION_DISTRICTS.some(([districtId]) => districtId === id);
}

export function createConquestGame(seed: number, options: ConquestOptions): ConquestState {
  if (!isConquestProvince(options.home)) throw new Error(`Unknown province: ${options.home}`);
  const rng = createRng(seed);
  const provinces = Object.fromEntries(
    ELECTION_DISTRICTS.map(([id, , weight]) => [id, createProvince(id, weight, rng)]),
  );
  return {
    version: 1,
    seed,
    rngStep: 0,
    turn: 1,
    turnLimit: options.turnLimit ?? CONQUEST_DEFAULTS.turnLimit,
    electionEvery: options.electionEvery ?? CONQUEST_DEFAULTS.electionEvery,
    warMode: options.warMode ?? false,
    actionPoints: CONQUEST_DEFAULTS.actionPoints,
    score: 0,
    provinces,
    player: {
      name: options.playerName.trim().slice(0, 24) || 'Ciudadano',
      home: options.home,
      party: null,
      office: 'civilian',
      candidacy: null,
      allies: [],
      funds: CONQUEST_DEFAULTS.funds,
      renown: 0,
      security: CONQUEST_DEFAULTS.security,
      supplies: 0,
      status: 'active',
    },
    playerParty: null,
    pendingEvent: null,
    log: [],
    isOver: false,
  };
}
