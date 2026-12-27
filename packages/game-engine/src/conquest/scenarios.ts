import { SCENARIO_CALENDARS } from '../constants.js';
import type { ScenarioId } from '../types.js';
import { AI_PARTIES, CONQUEST_PROVINCE_IDS } from './constants.js';
import type { AiPartyId } from './constants.js';
import type { ConquestState, PlayerParty } from './types.js';

export interface ConquestScenario {
  /** The president in office when the scenario opens (classic-mode scenario). */
  president: { name: string; party: AiPartyId; allies: readonly AiPartyId[] };
  /** National vote of each established party at the time; parties that did not exist yet sit at 0. */
  support: Record<AiPartyId, number>;
  /** Party of each province's governor (or appointed head) at the time. */
  governors: Record<string, AiPartyId>;
  /** Governors were appointed, not elected: they hold office without leading the vote. */
  appointedGovernors?: boolean;
  /** Extra starting unrest everywhere: how hot the country was. */
  unrest: number;
  /** Era-specific parties drawn over an established slot (e.g. the 1982 military junta). */
  customParties?: Partial<Record<AiPartyId, PlayerParty>>;
  /** Draw-weight multiplier per conquest card id; missing cards keep weight 1. */
  eventBias: Readonly<Record<string, number>>;
}

function govern(base: AiPartyId, overrides: Record<string, AiPartyId>): Record<string, AiPartyId> {
  return Object.fromEntries(CONQUEST_PROVINCE_IDS.map((id) => [id, overrides[id] ?? base]));
}

function vote(support: Partial<Record<AiPartyId, number>>): Record<AiPartyId, number> {
  return Object.fromEntries(AI_PARTIES.map((party) => [party, support[party] ?? 0])) as Record<
    AiPartyId,
    number
  >;
}

/** A party of its time drawn over an established slot, open to anyone like the one it stands for. */
const eraParty = (name: string, color: string): PlayerParty => ({ name, color, isOpen: true });

const MACRI_ERA = { '02': 'pro', '50': 'ucr', '38': 'ucr', '18': 'ucr', '58': 'provinciales' } as const;
const MILEI_ERA = {
  ...MACRI_ERA,
  '30': 'pro',
  '26': 'pro',
  '74': 'pro',
  '70': 'pro',
  '22': 'ucr',
  '82': 'ucr',
  '54': 'provinciales',
  '62': 'provinciales',
  '78': 'provinciales',
  '86': 'provinciales',
} as const;

/**
 * Approximate, plausible map of each era for the game, not exact electoral data. The national vote is
 * tuned so a sitting president faces a contested re-election (see scripts/simulate-scenarios.ts).
 */
export const CONQUEST_SCENARIOS: Record<ScenarioId, ConquestScenario> = {
  yrigoyen_1930: {
    president: { name: 'Hipólito Yrigoyen', party: 'ucr', allies: [] },
    support: vote({ ucr: 34, libertarios: 23, pj: 16, izquierda: 13, provinciales: 14 }),
    governors: govern('ucr', {
      '30': 'pj',
      '18': 'libertarios',
      '66': 'libertarios',
      '74': 'libertarios',
      '50': 'provinciales',
      '70': 'provinciales',
    }),
    unrest: 10,
    customParties: {
      libertarios: eraParty('Conservadores', '#94a3b8'),
      pj: eraParty('UCR Antipersonalista', '#f59e0b'),
    },
    eventBias: { coup: 1.8, protest: 1.6, media: 1.4, scandal: 1.2, harvest: 0.6, donor: 0.7 },
  },
  peron_1946: {
    president: { name: 'Juan Domingo Perón', party: 'pj', allies: ['provinciales'] },
    support: vote({ pj: 28, ucr: 32, libertarios: 16, izquierda: 11, provinciales: 13 }),
    governors: govern('pj', { '18': 'ucr' }),
    unrest: 0,
    customParties: { libertarios: eraParty('Conservadores', '#94a3b8') },
    eventBias: { union: 1.8, harvest: 1.6, donor: 1.2, media: 1.3, protest: 0.8 },
  },
  frondizi_1958: {
    president: { name: 'Arturo Frondizi', party: 'ucr', allies: [] },
    support: vote({ ucr: 30, libertarios: 28, pj: 18, izquierda: 11, provinciales: 13 }),
    governors: govern('ucr', { '58': 'provinciales' }),
    unrest: 5,
    customParties: {
      ucr: eraParty('UCR Intransigente', '#e5484d'),
      libertarios: eraParty('UCR del Pueblo', '#fb923c'),
    },
    eventBias: { coup: 2, union: 1.8, protest: 1.4, donor: 1.3, threat: 1.2 },
  },
  peron_1973: {
    president: { name: 'Juan Domingo Perón', party: 'pj', allies: ['provinciales'] },
    support: vote({ pj: 27, ucr: 31, provinciales: 18, izquierda: 16, libertarios: 8 }),
    governors: govern('pj', { '58': 'provinciales' }),
    unrest: 5,
    eventBias: { union: 2, threat: 1.6, protest: 1.4, rebellion: 1.4, defector: 1.4, donor: 0.7 },
  },
  duhalde_2002: {
    president: { name: 'Eduardo Duhalde', party: 'pj', allies: ['ucr'] },
    support: vote({ pj: 29, ucr: 21, izquierda: 23, provinciales: 18, libertarios: 9 }),
    governors: govern('pj', {
      '02': 'izquierda',
      '10': 'ucr',
      '22': 'ucr',
      '26': 'ucr',
      '30': 'ucr',
      '50': 'ucr',
      '62': 'ucr',
      '18': 'provinciales',
      '58': 'provinciales',
      '70': 'provinciales',
      '94': 'provinciales',
    }),
    unrest: 20,
    eventBias: { protest: 2.2, union: 1.6, rebellion: 1.6, harvest: 1.2, scandal: 1.2, donor: 0.5 },
  },
  cambiemos_2015: {
    president: { name: 'Mauricio Macri', party: 'pro', allies: ['ucr'] },
    support: vote({ pj: 32, pro: 30, ucr: 16, provinciales: 11, izquierda: 8, libertarios: 3 }),
    governors: govern('pj', {
      ...MACRI_ERA,
      '06': 'pro',
      '82': 'izquierda',
      '26': 'provinciales',
      '54': 'provinciales',
      '62': 'provinciales',
    }),
    unrest: 0,
    eventBias: { donor: 1.4, scandal: 1.3, union: 1.4, protest: 1.2, defector: 1.3 },
  },
  rodrigazo_1975: {
    president: { name: 'Isabel Perón', party: 'pj', allies: ['provinciales'] },
    support: vote({ pj: 31, ucr: 27, provinciales: 19, izquierda: 14, libertarios: 9 }),
    governors: govern('pj', { '58': 'provinciales' }),
    unrest: 10,
    eventBias: { union: 2, protest: 1.8, rebellion: 1.6, coup: 1.8, threat: 1.4, donor: 0.6 },
  },
  malvinas_1982: {
    president: { name: 'Leopoldo Galtieri', party: 'libertarios', allies: [] },
    support: vote({ pj: 28, ucr: 25, libertarios: 24, provinciales: 15, izquierda: 8 }),
    governors: govern('libertarios', {}),
    appointedGovernors: true,
    unrest: 5,
    customParties: { libertarios: { name: 'Junta Militar', color: '#64748b' } },
    eventBias: { incursion: 3, coup: 1.6, rebellion: 1.4, protest: 1.3, media: 1.2, harvest: 0.6 },
  },
  primavera_1983: {
    president: { name: 'Raúl Alfonsín', party: 'ucr', allies: [] },
    support: vote({ pj: 31, ucr: 32, provinciales: 16, izquierda: 11, libertarios: 10 }),
    governors: govern('pj', {
      '02': 'ucr',
      '06': 'ucr',
      '14': 'ucr',
      '26': 'ucr',
      '30': 'ucr',
      '50': 'ucr',
      '54': 'ucr',
      '62': 'ucr',
      '94': 'ucr',
      '18': 'provinciales',
      '58': 'provinciales',
      '70': 'provinciales',
    }),
    unrest: -5,
    eventBias: { coup: 1.8, union: 1.6, media: 1.3, protest: 1.2, donor: 0.8 },
  },
  hiperinflacion_1989: {
    president: { name: 'Raúl Alfonsín', party: 'ucr', allies: ['provinciales'] },
    support: vote({ ucr: 42, pj: 24, provinciales: 15, libertarios: 10, izquierda: 9 }),
    governors: govern('pj', {
      '02': 'ucr',
      '14': 'ucr',
      '62': 'ucr',
      '94': 'ucr',
      '18': 'provinciales',
      '58': 'provinciales',
      '70': 'provinciales',
    }),
    unrest: 15,
    eventBias: { protest: 2, union: 1.6, rebellion: 1.5, scandal: 1.2, harvest: 0.7, donor: 0.6 },
  },
  convertibilidad: {
    president: { name: 'Carlos Menem', party: 'pj', allies: ['libertarios'] },
    support: vote({ pj: 31, ucr: 29, provinciales: 17, izquierda: 13, libertarios: 10 }),
    governors: govern('pj', {
      '10': 'ucr',
      '14': 'ucr',
      '26': 'ucr',
      '62': 'ucr',
      '18': 'provinciales',
      '58': 'provinciales',
      '66': 'provinciales',
      '94': 'provinciales',
    }),
    unrest: -5,
    eventBias: { donor: 1.5, harvest: 1.4, scandal: 1.4, protest: 0.7, union: 0.8 },
  },
  corralito_2001: {
    president: { name: 'Fernando de la Rúa', party: 'ucr', allies: ['izquierda'] },
    support: vote({ ucr: 49, pj: 18, izquierda: 14, provinciales: 11, libertarios: 8 }),
    governors: govern('pj', {
      '02': 'ucr',
      '10': 'ucr',
      '22': 'ucr',
      '26': 'ucr',
      '30': 'ucr',
      '50': 'ucr',
      '62': 'ucr',
      '18': 'provinciales',
      '58': 'provinciales',
      '70': 'provinciales',
      '94': 'provinciales',
    }),
    unrest: 20,
    eventBias: { protest: 2.5, union: 1.8, rebellion: 2, coup: 1.5, donor: 0.5, harvest: 0.6 },
  },
  kirchnerismo_boom: {
    president: { name: 'Néstor Kirchner', party: 'pj', allies: [] },
    support: vote({ pj: 25, ucr: 24, pro: 15, provinciales: 15, izquierda: 13, libertarios: 8 }),
    governors: govern('pj', {
      '10': 'ucr',
      '18': 'ucr',
      '22': 'ucr',
      '50': 'ucr',
      '62': 'ucr',
      '54': 'provinciales',
      '58': 'provinciales',
      '86': 'provinciales',
      '94': 'provinciales',
    }),
    unrest: 0,
    eventBias: { harvest: 2, donor: 1.5, defector: 1.3, union: 1.2, protest: 0.8 },
  },
  crisis_campo_2008: {
    president: { name: 'Cristina Kirchner', party: 'pj', allies: [] },
    support: vote({ pj: 27, ucr: 22, pro: 16, izquierda: 16, provinciales: 14, libertarios: 5 }),
    governors: govern('pj', {
      '02': 'pro',
      '82': 'izquierda',
      '10': 'ucr',
      '18': 'ucr',
      '62': 'ucr',
      '54': 'provinciales',
      '58': 'provinciales',
      '86': 'provinciales',
      '94': 'provinciales',
    }),
    unrest: 5,
    eventBias: { protest: 2, defector: 1.8, harvest: 1.5, scandal: 1.2, union: 0.8 },
  },
  cepo_2011: {
    president: { name: 'Cristina Kirchner', party: 'pj', allies: [] },
    support: vote({ pj: 25, pro: 22, ucr: 19, izquierda: 15, provinciales: 14, libertarios: 5 }),
    governors: govern('pj', {
      '02': 'pro',
      '82': 'izquierda',
      '18': 'ucr',
      '54': 'provinciales',
      '58': 'provinciales',
      '86': 'provinciales',
      '94': 'provinciales',
    }),
    unrest: 0,
    eventBias: { scandal: 1.5, media: 1.5, protest: 1.3, donor: 0.8 },
  },
  corrida_2018: {
    president: { name: 'Mauricio Macri', party: 'pro', allies: ['ucr'] },
    support: vote({ pj: 32, pro: 31, ucr: 16, provinciales: 9, izquierda: 8, libertarios: 4 }),
    governors: govern('pj', {
      ...MACRI_ERA,
      '06': 'pro',
      '82': 'izquierda',
      '54': 'provinciales',
      '62': 'provinciales',
      '86': 'provinciales',
    }),
    unrest: 5,
    eventBias: { protest: 1.5, union: 1.4, media: 1.3, donor: 0.7, harvest: 0.6 },
  },
  pandemia_2020: {
    president: { name: 'Alberto Fernández', party: 'pj', allies: [] },
    support: vote({ pro: 30, pj: 27, ucr: 18, provinciales: 11, izquierda: 9, libertarios: 5 }),
    governors: govern('pj', { ...MACRI_ERA, '54': 'provinciales', '62': 'provinciales' }),
    unrest: 5,
    eventBias: { scandal: 1.4, media: 1.3, protest: 1.3, flood: 1.2, union: 0.7, donor: 0.6 },
  },
  guerra_ucrania_2022: {
    president: { name: 'Alberto Fernández', party: 'pj', allies: [] },
    support: vote({ pj: 30, pro: 26, ucr: 17, libertarios: 10, provinciales: 10, izquierda: 7 }),
    governors: govern('pj', { ...MACRI_ERA, '54': 'provinciales', '62': 'provinciales' }),
    unrest: 5,
    eventBias: { protest: 1.4, union: 1.4, harvest: 1.3, incursion: 1.2 },
  },
  libertad_avanza_2023: {
    president: { name: 'Javier Milei', party: 'libertarios', allies: ['pro'] },
    support: vote({ libertarios: 50, pj: 20, pro: 14, ucr: 8, provinciales: 5, izquierda: 3 }),
    governors: govern('pj', MILEI_ERA),
    unrest: 10,
    eventBias: { protest: 1.8, union: 1.8, media: 1.4, donor: 1.3, scandal: 1.2 },
  },
  conflicto_iran_2024: {
    president: { name: 'Javier Milei', party: 'libertarios', allies: ['pro'] },
    support: vote({ libertarios: 45, pj: 23, pro: 12, ucr: 9, provinciales: 7, izquierda: 4 }),
    governors: govern('pj', MILEI_ERA),
    unrest: 5,
    eventBias: { incursion: 1.8, threat: 1.5, protest: 1.3, harvest: 0.9 },
  },
};

export function isScenarioId(value: unknown): value is ScenarioId {
  return typeof value === 'string' && Object.hasOwn(CONQUEST_SCENARIOS, value);
}

/** Each turn is half a year, so elections every four turns fall every two years. */
const TURNS_PER_YEAR = 2;

/** Calendar year of the current turn in a scenario game; null in a free career. */
export function conquestYear(state: Pick<ConquestState, 'turn' | 'scenarioId'>): number | null {
  if (!state.scenarioId) return null;
  return SCENARIO_CALENDARS[state.scenarioId].startYear + Math.floor((state.turn - 1) / TURNS_PER_YEAR);
}

/** Whether something that first existed in a given year is already around. Today, everything is. */
export function existsBy(state: Pick<ConquestState, 'turn' | 'scenarioId'>, since: number): boolean {
  const year = conquestYear(state);
  return year === null || year >= since;
}

/** Era weight multiplier for a conquest card; 1 outside scenarios or for cards the era does not favour. */
export function scenarioEventBias(state: Pick<ConquestState, 'scenarioId'>, cardId: string): number {
  if (!state.scenarioId) return 1;
  return CONQUEST_SCENARIOS[state.scenarioId].eventBias[cardId] ?? 1;
}
