import { PRESIDENT_IDS, PRESIDENT_LABELS } from '../presidents.js';
import { partyForPresident } from '../parties.js';
import type { PartyId } from '../parties.js';
import { CAPITAL, SCENARIO_PRESIDENT_START } from './constants.js';
import type { AiPartyId } from './constants.js';
import type { GroupKind } from './world/types.js';
import type { ConquestOffice, ConquestPath, ConquestPlayer } from './types.js';

export type CharacterGroup = 'president' | 'figure' | 'civilian';

type Means = Partial<Pick<ConquestPlayer, 'funds' | 'renown' | 'security' | 'heat' | 'supplies'>>;

export interface ConquestCharacter {
  id: string;
  group: CharacterGroup;
  /** What they bring to the first turn; the rest starts like anyone's. */
  means: Means;
  office?: ConquestOffice;
  path?: ConquestPath;
  rank?: number;
  /** A real president: their name, seat and party come with them. */
  president?: { name: string; party: AiPartyId };
  /** Lives from pay to pay and never runs for office. */
  isVoter?: boolean;
  /** Starts outside the law, at the head of an armed organisation. */
  leads?: GroupKind;
}

const MAP_PARTY: Record<PartyId, AiPartyId> = {
  libertario: 'libertarios',
  peronista: 'pj',
  pro: 'pro',
  izquierda: 'izquierda',
  federal: 'provinciales',
};

const PRESIDENTS: readonly ConquestCharacter[] = PRESIDENT_IDS.map((id) => ({
  id,
  group: 'president',
  means: SCENARIO_PRESIDENT_START,
  office: 'presidente',
  president: { name: PRESIDENT_LABELS[id]!, party: MAP_PARTY[partyForPresident(id)!] },
}));

const FIGURES: readonly ConquestCharacter[] = [
  { id: 'governor', group: 'figure', office: 'gobernador', means: { funds: 60, renown: 62, security: 60 } },
  { id: 'deputy', group: 'figure', office: 'diputado', means: { funds: 50, renown: 48, security: 52 } },
  { id: 'mayor', group: 'figure', office: 'intendente', means: { funds: 45, renown: 38, security: 48 } },
  { id: 'general', group: 'figure', path: 'military', rank: 4, means: { renown: 32, security: 78 } },
  { id: 'commissioner', group: 'figure', path: 'police', rank: 3, means: { renown: 20, security: 70 } },
  { id: 'union_leader', group: 'figure', path: 'union', rank: 3, means: { funds: 50, renown: 38 } },
  {
    id: 'tycoon',
    group: 'figure',
    path: 'business',
    rank: 3,
    means: { funds: 130, renown: 26, security: 55 },
  },
  { id: 'spymaster', group: 'figure', path: 'spy', rank: 3, means: { funds: 60, renown: 6, security: 66 } },
  {
    id: 'kingpin',
    group: 'figure',
    path: 'criminal',
    rank: 3,
    leads: 'cartel',
    means: { funds: 75, renown: 14, security: 62, heat: 18 },
  },
  {
    id: 'commander',
    group: 'figure',
    leads: 'guerrilla',
    means: { funds: 60, renown: 30, security: 58, heat: 12 },
  },
];

const CIVILIANS: readonly ConquestCharacter[] = [
  { id: 'neighbour', group: 'civilian', means: {} },
  { id: 'worker', group: 'civilian', path: 'worker', means: { funds: 45 } },
  { id: 'teacher', group: 'civilian', path: 'teacher', means: { funds: 34, renown: 8 } },
  { id: 'doctor', group: 'civilian', path: 'doctor', means: { funds: 46, renown: 5 } },
  { id: 'outlaw', group: 'civilian', path: 'criminal', means: { funds: 52, security: 42, heat: 12 } },
  { id: 'family', group: 'civilian', isVoter: true, means: {} },
];

/** Everybody the player can be: a sitting president, somebody who counts, or anyone at all. */
export const CONQUEST_CHARACTERS: readonly ConquestCharacter[] = [...PRESIDENTS, ...FIGURES, ...CIVILIANS];

const BY_ID = new Map(CONQUEST_CHARACTERS.map((character) => [character.id, character]));

export const characterOf = (id: string | undefined): ConquestCharacter | undefined =>
  id === undefined ? undefined : BY_ID.get(id);

export const isCharacterId = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id);

/** Turns whoever starts from nothing into the character, inside the party that already has their seat. */
export function asCharacter(
  player: ConquestPlayer,
  { means, office, path, rank, president }: ConquestCharacter,
  seatParty: AiPartyId,
): ConquestPlayer {
  return {
    ...player,
    ...means,
    ...(office && { office, party: seatParty }),
    ...(path && { path, rank: rank ?? 0 }),
    ...(president && { name: president.name, party: president.party, home: CAPITAL }),
  };
}
