import { inTrade, raiseUnrest } from './cards.js';
import type { ConquestCard } from './cards.js';
import type { ConquestTrade } from './types.js';

const TRADE_CARD_WEIGHT = 1.2;

type TradeCard = Pick<ConquestCard, 'id' | 'choices' | 'onDraw'> & { minRank?: number };

/** Cards only one trade is dealt, in the player's home province. */
function cardsFor(trade: ConquestTrade, cards: readonly TradeCard[]): ConquestCard[] {
  return cards.map(({ minRank = 0, ...card }) => ({
    ...card,
    weight: (state) => (inTrade(state, [trade], minRank) ? TRADE_CARD_WEIGHT : 0),
    target: (state) => state.player.home,
  }));
}

export const TRADE_CARDS: readonly ConquestCard[] = [
  ...cardsFor('doctor', [
    {
      id: 'doctor_outbreak',
      onDraw: raiseUnrest(5),
      choices: [
        { funds: -8, renown: 4, unrest: -12 },
        { renown: 3, support: 2, security: -4 },
      ],
    },
    {
      id: 'doctor_walkout',
      choices: [
        { renown: 4, support: 3, unrest: 6 },
        { funds: 8, renown: -2, unrest: -6 },
      ],
    },
    {
      id: 'doctor_director',
      minRank: 2,
      choices: [
        { rank: 1, renown: 2, security: -4 },
        { support: 3, unrest: -4 },
      ],
    },
  ]),
  ...cardsFor('teacher', [
    {
      id: 'teacher_wages',
      choices: [
        { funds: -6, support: 4, unrest: 5 },
        { renown: 2, unrest: -5 },
      ],
    },
    {
      id: 'teacher_roof',
      choices: [
        { funds: -10, support: 4, unrest: -8 },
        { renown: 5, support: 1, unrest: 8 },
      ],
    },
    {
      id: 'teacher_alumni',
      minRank: 2,
      choices: [{ support: 6, renown: -2 }, { renown: 5 }],
    },
  ]),
  ...cardsFor('union', [
    {
      id: 'union_envelope',
      choices: [
        { funds: 25, renown: -6, support: -3 },
        { renown: 4, support: 3, security: -8 },
      ],
    },
    {
      id: 'union_rival_list',
      choices: [
        { renown: 5, support: 2, security: -6 },
        { funds: -12, rank: 1 },
      ],
    },
    {
      id: 'union_general_strike',
      minRank: 2,
      choices: [
        { renown: 6, support: 4, nation: { unrest: 2, dollar: 2, approval: -3 } },
        { funds: 15, renown: -4, nation: { unrest: -1 } },
      ],
    },
  ]),
  ...cardsFor('journalist', [
    {
      id: 'press_folder',
      choices: [
        { renown: 7, security: -12, unrest: 4 },
        { funds: -4, renown: 3 },
      ],
    },
    {
      id: 'press_advertising',
      choices: [
        { funds: 25, renown: -6 },
        { renown: 4, support: 2, security: -4 },
      ],
    },
    {
      id: 'press_lawsuit',
      minRank: 2,
      choices: [
        { funds: -14, renown: 5, support: 2 },
        { renown: -6, security: 6 },
      ],
    },
  ]),
  ...cardsFor('athlete', [
    {
      id: 'sport_injury',
      minRank: 1,
      choices: [
        { renown: 8, rank: -1, unrest: -3 },
        { renown: -1, support: 2 },
      ],
    },
    {
      id: 'sport_sponsor',
      choices: [
        { funds: 28, renown: -3, support: -2 },
        { renown: 3, support: 2 },
      ],
    },
    {
      id: 'sport_school',
      choices: [
        { funds: -10, support: 5, unrest: -8 },
        { funds: 6, renown: 1 },
      ],
    },
  ]),
  ...cardsFor('influencer', [
    {
      id: 'stream_challenge',
      choices: [
        { renown: 9, security: -8, unrest: 3 },
        { renown: 2, support: 1 },
      ],
    },
    {
      id: 'stream_old_posts',
      choices: [
        { renown: -4, support: 1 },
        { renown: 3, support: -4, unrest: 4 },
      ],
    },
    {
      id: 'stream_fundraiser',
      minRank: 1,
      choices: [
        { funds: -8, renown: 3, support: 4, unrest: -8 },
        { funds: 18, renown: -5 },
      ],
    },
  ]),
];
