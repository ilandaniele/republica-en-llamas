import { CAPITAL } from './constants.js';
import { isKnown, raiseUnrest } from './cards.js';
import type { ConquestCard } from './cards.js';
import { conquestYear } from './scenarios.js';
import type { ConquestState } from './types.js';

const BUENOS_AIRES = '06';
const CORDOBA = '14';
const ENTRE_RIOS = '30';
const JUJUY = '38';
const LA_PAMPA = '42';
const SANTA_FE = '82';

export const NEWS_CARD_PREFIX = 'news_';
const NEWS_WEIGHT = 0.6;
const TODAY = 2015;

interface NewsCard {
  /** The classic card that tells the news. */
  classicId: string;
  /** Where it happens; at home when missing. */
  province?: string;
  /** Unrest it brings to that province. */
  unrest?: number;
  /** Names or problems that only make sense in recent years. */
  recent?: boolean;
  /** The answers are those of somebody people listen to. */
  needsName?: boolean;
  choices: ConquestCard['choices'];
}

const NEWS: readonly NewsCard[] = [
  {
    classicId: 'eco_001',
    choices: [
      { funds: -6, support: 3, unrest: -4 },
      { renown: 3, unrest: 3 },
    ],
  },
  {
    classicId: 'eco_002',
    needsName: true,
    province: BUENOS_AIRES,
    choices: [
      { support: 2, renown: 2 },
      { funds: 12, renown: -3 },
    ],
  },
  {
    classicId: 'eco_003',
    choices: [
      { renown: 3, unrest: 3 },
      { unrest: -4, support: -1 },
    ],
  },
  {
    classicId: 'eco_007',
    needsName: true,
    province: CORDOBA,
    recent: true,
    choices: [
      { funds: -8, support: 3, renown: 2 },
      { funds: 8, support: -2 },
    ],
  },
  {
    classicId: 'arg_005',
    needsName: true,
    province: CAPITAL,
    recent: true,
    choices: [{ renown: 3 }, { funds: 12, renown: -4 }],
  },
  {
    classicId: 'arg_008',
    province: CAPITAL,
    unrest: 6,
    choices: [
      { renown: 3, support: 2, security: -4 },
      { unrest: -8, renown: 2 },
    ],
  },
  {
    classicId: 'pol_001',
    needsName: true,
    province: CAPITAL,
    choices: [
      { renown: 4, security: -5 },
      { funds: 6, renown: -2 },
    ],
  },
  {
    classicId: 'pol_002',
    choices: [
      { support: 3, funds: -5 },
      { funds: 6, support: -3 },
    ],
  },
  {
    classicId: 'pol_005',
    province: BUENOS_AIRES,
    choices: [
      { renown: 3, security: -6, unrest: 2 },
      { support: 2, unrest: -2 },
    ],
  },
  {
    classicId: 'pol_006',
    province: BUENOS_AIRES,
    choices: [
      { support: 3, funds: -4 },
      { renown: 2, unrest: -4 },
    ],
  },
  {
    classicId: 'pol_007',
    province: CAPITAL,
    choices: [
      { renown: 3, nation: { unrest: 1 } },
      { support: 2, unrest: -3 },
    ],
  },
  {
    classicId: 'soc_001',
    province: CAPITAL,
    unrest: 8,
    choices: [
      { renown: 4, security: -5 },
      { funds: -5, support: 3 },
    ],
  },
  {
    classicId: 'soc_002',
    choices: [
      { funds: -5, support: 3, unrest: -2 },
      { renown: 2, unrest: 3 },
    ],
  },
  {
    classicId: 'soc_003',
    unrest: 4,
    choices: [
      { funds: -10, support: 4, unrest: -6 },
      { renown: 3, unrest: 2 },
    ],
  },
  {
    classicId: 'soc_004',
    choices: [
      { funds: -8, support: 3, unrest: -4 },
      { renown: 4, security: -3 },
    ],
  },
  {
    classicId: 'soc_006',
    province: SANTA_FE,
    unrest: 5,
    choices: [
      { security: 4, support: 2, funds: -4 },
      { renown: 2, support: -1, unrest: -2 },
    ],
  },
  {
    classicId: 'int_006',
    needsName: true,
    province: CAPITAL,
    choices: [{ renown: 3 }, { funds: 6, security: -2 }],
  },
  {
    classicId: 'int_007',
    needsName: true,
    province: SANTA_FE,
    choices: [{ support: 3 }, { funds: 12, renown: -2 }],
  },
  {
    classicId: 'new_001',
    province: LA_PAMPA,
    unrest: 6,
    choices: [
      { funds: -8, support: 4, unrest: -5 },
      { renown: 2, unrest: 1 },
    ],
  },
  {
    classicId: 'new_002',
    province: BUENOS_AIRES,
    unrest: 6,
    recent: true,
    choices: [
      { funds: -6, support: 3, unrest: -4 },
      { renown: 3, unrest: 4, security: -2 },
    ],
  },
  {
    classicId: 'new_004',
    needsName: true,
    province: CAPITAL,
    recent: true,
    choices: [
      { renown: 5, security: -6 },
      { security: 5, renown: -1 },
    ],
  },
  {
    classicId: 'new_005',
    province: JUJUY,
    recent: true,
    choices: [
      { renown: 3, support: 2, unrest: 2 },
      { funds: 6, unrest: -2 },
    ],
  },
  {
    classicId: 'new_007',
    province: BUENOS_AIRES,
    unrest: 5,
    choices: [
      { funds: -5, support: 3 },
      { renown: 2, unrest: -4 },
    ],
  },
  {
    classicId: 'new_008',
    province: CAPITAL,
    recent: true,
    choices: [
      { support: 3, security: -4, renown: 2 },
      { funds: -5, unrest: -4, renown: 1 },
    ],
  },
  {
    classicId: 'new_010',
    province: ENTRE_RIOS,
    unrest: 8,
    choices: [
      { security: -5, renown: 4, unrest: -4 },
      { funds: -6, support: 3, unrest: -3 },
    ],
  },
  {
    classicId: 'scn_004',
    recent: true,
    choices: [
      { funds: -8, support: 4 },
      { renown: 3, security: -3 },
    ],
  },
  {
    classicId: 'law_007',
    needsName: true,
    province: CAPITAL,
    recent: true,
    choices: [
      { support: 2, renown: 2, security: -3 },
      { funds: 10, support: -3 },
    ],
  },
];

const isRecent = (state: ConquestState) => {
  const year = conquestYear(state);
  return year === null || year >= TODAY;
};

/** The president decides the classic cards; everybody else lives them as news and takes a side. */
/** Classic cards whose news names a province. */
export const NEWS_PLACES: Readonly<Record<string, string>> = Object.fromEntries(
  NEWS.flatMap(({ classicId, province }) => (province ? [[classicId, province]] : [])),
);

export const NEWS_CARDS: readonly ConquestCard[] = NEWS.map(
  ({ classicId, province, unrest, recent, needsName, choices }) => ({
    id: `${NEWS_CARD_PREFIX}${classicId}`,
    weight: (state) =>
      state.player.office === 'presidente' || (recent && !isRecent(state)) ? 0 : NEWS_WEIGHT,
    target: (state) => province ?? state.player.home,
    ...(needsName && { fits: isKnown }),
    ...(unrest && { onDraw: raiseUnrest(unrest) }),
    choices,
  }),
);
