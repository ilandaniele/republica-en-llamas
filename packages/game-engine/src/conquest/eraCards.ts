import { isKnown, raiseUnrest } from './cards.js';
import type { ConquestCard } from './cards.js';
import { DECADES } from './decadeCards.js';
import { nationalEconomy } from './economy.js';
import { conquestYear } from './scenarios.js';
import type { ConquestState } from './types.js';

export type ConquestEra = 'junta' | 'hyperinflation' | 'crisis2001' | 'today';

const HYPERINFLATION = 100;
const JUNTA_YEARS = [1976, 1983] as const;
const DECADE_WEIGHT = 1.2;
const TODAY = 2023;

const yearIn = (state: ConquestState, from: number, to: number) => {
  const year = conquestYear(state);
  return year !== null && year >= from && year <= to;
};

/** When each era is lived. A free career has no calendar: it happens today. */
const ERAS: Record<ConquestEra, { isNow: (state: ConquestState) => boolean; weight: number }> = {
  junta: { isNow: (state) => yearIn(state, ...JUNTA_YEARS) && !!state.customParties, weight: 3 },
  hyperinflation: {
    isNow: (state) => (nationalEconomy(state)?.inflation ?? 0) >= HYPERINFLATION,
    weight: 1.2,
  },
  crisis2001: { isNow: (state) => yearIn(state, 2001, 2002), weight: 2 },
  today: { isNow: (state) => !state.scenarioId || yearIn(state, TODAY, Infinity), weight: 0.6 },
};

type EraCard = Pick<ConquestCard, 'id' | 'choices' | 'onDraw' | 'fits'>;

/** Cards of one time, dealt at home. Online matches keep the shared deck. */
const cardsWhile = (
  isNow: (state: ConquestState) => boolean,
  weight: number,
  cards: readonly EraCard[],
): ConquestCard[] =>
  cards.map((card) => ({
    ...card,
    weight: (state) => (state.politics && isNow(state) ? weight : 0),
    target: (state) => state.player.home,
  }));

const cardsOf = (era: ConquestEra, cards: readonly EraCard[]): ConquestCard[] =>
  cardsWhile(ERAS[era].isNow, ERAS[era].weight, cards);

export const ERA_CARDS: readonly ConquestCard[] = [
  ...DECADES.flatMap(({ from, to, cards }) =>
    cardsWhile((state) => yearIn(state, from, to), DECADE_WEIGHT, cards),
  ),
  ...cardsOf('junta', [
    {
      id: 'era_concert_raid',
      choices: [
        { renown: 5, support: 2, security: -10 },
        { renown: -3, security: 3 },
      ],
    },
    {
      id: 'era_banned_committee',
      choices: [
        { support: 5, security: -8 },
        { funds: 4, unrest: -2 },
      ],
    },
    {
      id: 'era_ballot_boxes',
      choices: [
        { renown: 5, security: -6, nation: { unrest: 1, support: 1 } },
        { renown: 2, unrest: -4 },
      ],
    },
  ]),
  ...cardsOf('hyperinflation', [
    {
      id: 'era_price_tags',
      choices: [
        { funds: -10, support: 4, unrest: -8 },
        { funds: 18, renown: -4, unrest: 4 },
      ],
    },
    {
      id: 'era_payday_run',
      choices: [
        { funds: 12, nation: { dollar: 2 } },
        { funds: -8, support: 3, nation: { inflation: -2 } },
      ],
    },
    {
      id: 'era_looting',
      onDraw: raiseUnrest(6),
      choices: [
        { funds: -12, renown: 3, unrest: -14 },
        { support: -3, unrest: -6 },
      ],
    },
  ]),
  ...cardsOf('crisis2001', [
    {
      id: 'era_pots_and_pans',
      choices: [
        { renown: 4, support: 3, nation: { unrest: 0.5 } },
        { renown: -1, unrest: -8 },
      ],
    },
    {
      id: 'era_barter_club',
      choices: [
        { funds: -8, support: 4, unrest: -8, nation: { unemployment: -0.5 } },
        { funds: 8, renown: -1 },
      ],
    },
    {
      id: 'era_provincial_scrip',
      choices: [
        { funds: 10, unrest: -6, nation: { inflation: 2 } },
        { renown: 3, support: 1, unrest: 3 },
      ],
    },
  ]),
  ...cardsOf('today', [
    {
      id: 'era_token',
      fits: isKnown,
      choices: [
        { funds: 30, renown: -8, unrest: 5 },
        { renown: 3, support: 2 },
      ],
    },
    {
      id: 'era_fake_video',
      fits: isKnown,
      choices: [
        { funds: -8, renown: 4, support: 2 },
        { renown: 3, support: -2 },
      ],
    },
    {
      id: 'era_riders',
      choices: [
        { renown: 3, support: 3, unrest: 4 },
        { funds: -6, support: 2, unrest: -6 },
      ],
    },
  ]),
];
