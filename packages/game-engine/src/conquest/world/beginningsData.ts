import type { ScenarioId } from '../../types.js';
import type { NationalEffect } from '../types.js';
import type { Flashpoint, NationTies } from './types.js';

export const SITUATION_IDS = [
  'default',
  'cartel',
  'split',
  'malvinas',
  'brink',
  'epidemic',
  'trade_war',
  'tailwind',
] as const;
/** What today's country is going through on the first turn. */
export type SituationId = (typeof SITUATION_IDS)[number];

/** A trouble already going on; with no country named, each game picks one. */
export type OpenTopic = Pick<Flashpoint, 'kind' | 'rival' | 'stage'> & { nation?: string };

/** What is already happening when a game begins, on top of an ordinary first turn. */
export interface Beginning {
  nation?: NationalEffect;
  ties?: Record<string, Pick<NationTies, 'relation' | 'tension'>>;
  topics?: readonly OpenTopic[];
  /** Points added to the nuclear alarm. */
  alarm?: number;
  standoff?: { nation: string; rival: string; rung: number };
  /** Where a cartel rules, and how many bands guard each place. */
  cartel?: { cities: readonly string[]; bands: number };
  /** Provinces in rebel hands; the country starts at war with itself. */
  rebels?: readonly string[];
}

export const SITUATIONS: Record<SituationId, Beginning> = {
  default: {
    nation: {
      inflation: 25,
      dollar: 15,
      unemployment: 3,
      deficit: 12,
      markets: -35,
      reserves: -25,
      approval: -8,
      unrest: 8,
    },
    ties: { us: { relation: -12, tension: 0 } },
  },
  cartel: { nation: { unrest: 4, approval: -4 }, cartel: { cities: ['rosario', '82'], bands: 2 } },
  split: {
    nation: { dollar: 6, markets: -12, approval: -6 },
    rebels: ['38', '66', '90', '86', '22'],
  },
  malvinas: {
    nation: { markets: -8, dollar: 3 },
    ties: { gb: { relation: -65, tension: 5 }, us: { relation: -10, tension: 0 } },
    alarm: 8,
  },
  brink: {
    nation: { markets: -10, dollar: 4 },
    alarm: 38,
    standoff: { nation: 'us', rival: 'ru', rung: 3 },
  },
  epidemic: {
    nation: { unemployment: 3, deficit: 6, unrest: 5 },
    topics: [
      { kind: 'epidemic', stage: 3 },
      { kind: 'canal_block', stage: 1 },
      { kind: 'bad_harvest', stage: 1 },
    ],
  },
  trade_war: {
    nation: { markets: -8, dollar: 4 },
    topics: [{ kind: 'trade_war', nation: 'us', rival: 'cn', stage: 3 }],
    ties: { us: { relation: 5, tension: 1 }, cn: { relation: 5, tension: 1 } },
  },
  tailwind: {
    nation: {
      inflation: -15,
      dollar: -12,
      unemployment: -2,
      deficit: -10,
      markets: 25,
      reserves: 30,
      approval: 8,
      unrest: -8,
    },
  },
};

const FALKLANDS_WAR = { relation: -80, tension: 6 };

/** What the rest of the world was busy with in each era. */
export const ERA_BEGINNINGS: Partial<Record<ScenarioId, Beginning>> = {
  yrigoyen_1930: {
    ties: { gb: { relation: 25, tension: 0 } },
    topics: [{ kind: 'debt_crisis', nation: 'at', stage: 2 }],
  },
  peron_1946: {
    ties: { us: { relation: -35, tension: 1 }, gb: { relation: 5, tension: 0 } },
    topics: [{ kind: 'bad_harvest', nation: 'fr', stage: 2 }],
  },
  frondizi_1958: { topics: [{ kind: 'coup', nation: 'cu', stage: 1 }] },
  peron_1973: {
    topics: [
      { kind: 'oil_shock', nation: 'sa', stage: 2 },
      { kind: 'border_clash', nation: 'il', rival: 'eg', stage: 2 },
    ],
  },
  rodrigazo_1975: { topics: [{ kind: 'oil_shock', nation: 'sa', stage: 1 }] },
  malvinas_1982: { ties: { gb: FALKLANDS_WAR, us: { relation: -20, tension: 0 } } },
  primavera_1983: {
    ties: { gb: { relation: -55, tension: 2 } },
    topics: [{ kind: 'debt_crisis', nation: 'mx', stage: 2 }],
  },
  hiperinflacion_1989: {
    ties: { gb: { relation: -40, tension: 1 } },
    topics: [{ kind: 'debt_crisis', nation: 'pe', stage: 2 }],
  },
  convertibilidad: { topics: [{ kind: 'border_clash', nation: 'iq', rival: 'kw', stage: 3 }] },
  corralito_2001: { topics: [{ kind: 'debt_crisis', nation: 'tr', stage: 2 }] },
  kirchnerismo_boom: { topics: [{ kind: 'oil_shock', nation: 'iq', stage: 1 }] },
  crisis_campo_2008: { topics: [{ kind: 'debt_crisis', nation: 'ie', stage: 2 }] },
  cepo_2011: { topics: [{ kind: 'debt_crisis', nation: 'gr', stage: 2 }] },
  cambiemos_2015: { topics: [{ kind: 'epidemic', nation: 'br', stage: 1 }] },
  corrida_2018: {
    topics: [
      { kind: 'trade_war', nation: 'us', rival: 'cn', stage: 1 },
      { kind: 'debt_crisis', nation: 'tr', stage: 1 },
    ],
  },
  pandemia_2020: { topics: [{ kind: 'epidemic', nation: 'it', stage: 3 }] },
  guerra_ucrania_2022: { topics: [{ kind: 'border_clash', nation: 'ru', rival: 'ua', stage: 3 }] },
  libertad_avanza_2023: { topics: [{ kind: 'border_clash', nation: 'ru', rival: 'ua', stage: 2 }] },
  conflicto_iran_2024: {
    topics: [
      { kind: 'border_clash', nation: 'ir', rival: 'il', stage: 2 },
      { kind: 'canal_block', nation: 'ye', stage: 1 },
    ],
  },
};
