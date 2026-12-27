import { raiseUnrest } from './cards.js';
import type { ConquestCard } from './cards.js';

/** What each stretch of history is remembered for; an old game goes through them as its years go by. */
export interface Decade {
  from: number;
  to: number;
  cards: readonly Pick<ConquestCard, 'id' | 'choices' | 'onDraw'>[];
}

export const DECADES: readonly Decade[] = [
  {
    from: 1930,
    to: 1943,
    cards: [
      {
        id: 'era_unemployed_camp',
        onDraw: raiseUnrest(4),
        choices: [
          { funds: -8, support: 4, unrest: -8 },
          { renown: 4, unrest: 3 },
        ],
      },
      {
        id: 'era_rigged_ballot',
        choices: [
          { renown: 5, support: 2, security: -8 },
          { funds: 10, renown: -4 },
        ],
      },
      {
        id: 'era_meat_pact',
        choices: [
          { support: 4, unrest: 3, nation: { reserves: -1 } },
          { funds: 12, support: -3, nation: { reserves: 1 } },
        ],
      },
    ],
  },
  {
    from: 1944,
    to: 1955,
    cards: [
      {
        id: 'era_first_bonus',
        choices: [
          { support: 5, funds: -8 },
          { funds: 10, unrest: 5, support: -2 },
        ],
      },
      {
        id: 'era_new_trains',
        choices: [
          { renown: 5, support: 2, nation: { deficit: 1 } },
          { funds: 8, renown: -1 },
        ],
      },
      {
        id: 'era_black_bread',
        onDraw: raiseUnrest(5),
        choices: [
          { funds: -8, unrest: -9, support: 2 },
          { renown: 2, unrest: -2, nation: { reserves: 1 } },
        ],
      },
    ],
  },
  {
    from: 1956,
    to: 1972,
    cards: [
      {
        id: 'era_blank_vote',
        choices: [
          { renown: 4, support: 3, security: -5 },
          { funds: 8, support: -2, unrest: -2 },
        ],
      },
      {
        id: 'era_oil_rush',
        choices: [
          { funds: 14, support: -2, nation: { reserves: 1 } },
          { renown: 4, support: 2, nation: { reserves: -1 } },
        ],
      },
      {
        id: 'era_lay_or_free',
        onDraw: raiseUnrest(4),
        choices: [
          { renown: 4, unrest: 3 },
          { support: 3, renown: -1 },
        ],
      },
    ],
  },
  {
    from: 1973,
    to: 1976,
    cards: [
      {
        id: 'era_charter_return',
        onDraw: raiseUnrest(4),
        choices: [
          { funds: -8, support: 5, renown: 2 },
          { renown: 3, security: 4 },
        ],
      },
      {
        id: 'era_price_pact',
        onDraw: raiseUnrest(3),
        choices: [
          { funds: -6, support: 3, nation: { inflation: -2 } },
          { funds: 14, renown: -4, nation: { inflation: 1 } },
        ],
      },
      {
        id: 'era_factory_vote',
        onDraw: raiseUnrest(3),
        choices: [
          { support: 4, renown: 2, unrest: 4 },
          { funds: 8, unrest: -5, support: -2 },
        ],
      },
    ],
  },
  {
    from: 1984,
    to: 1988,
    cards: [
      {
        id: 'era_food_box',
        choices: [
          { funds: -8, support: 5, unrest: -6 },
          { renown: 3, support: 1 },
        ],
      },
      {
        id: 'era_easter_barracks',
        onDraw: raiseUnrest(6),
        choices: [
          { renown: 6, security: -8, nation: { approval: 2 } },
          { security: 4, renown: -2 },
        ],
      },
      {
        id: 'era_new_currency',
        choices: [
          { funds: -5, support: 3, nation: { inflation: -2 } },
          { funds: 12, renown: -2, nation: { dollar: 1 } },
        ],
      },
    ],
  },
  {
    from: 1991,
    to: 2000,
    cards: [
      {
        id: 'era_one_to_one',
        choices: [
          { funds: -10, renown: 5 },
          { funds: 10, support: 1, nation: { unemployment: 0.3 } },
        ],
      },
      {
        id: 'era_last_train',
        onDraw: raiseUnrest(4),
        choices: [
          { renown: 3, support: 4, unrest: 3 },
          { funds: 12, support: -3 },
        ],
      },
      {
        id: 'era_white_tent',
        onDraw: raiseUnrest(2),
        choices: [
          { support: 4, funds: -6 },
          { renown: 3, unrest: -2 },
        ],
      },
    ],
  },
  {
    from: 2003,
    to: 2007,
    cards: [
      {
        id: 'era_recovered_factory',
        choices: [
          { funds: -8, support: 4, nation: { unemployment: -0.4 } },
          { funds: 12, renown: -3, unrest: 3 },
        ],
      },
      {
        id: 'era_soy_fever',
        choices: [
          { funds: 16, unrest: 3 },
          { support: 3, renown: 2 },
        ],
      },
      {
        id: 'era_debt_swap',
        choices: [
          { funds: 8, nation: { deficit: -1 } },
          { renown: 3, security: -2, nation: { markets: -1 } },
        ],
      },
    ],
  },
  {
    from: 2008,
    to: 2010,
    cards: [
      {
        id: 'era_road_block',
        onDraw: raiseUnrest(6),
        choices: [
          { support: 4, unrest: 4, funds: -4 },
          { renown: 3, unrest: -6 },
        ],
      },
      {
        id: 'era_bicentenary_parade',
        choices: [
          { funds: -6, renown: 5, support: 2 },
          { funds: 10, renown: -1 },
        ],
      },
      {
        id: 'era_pension_funds',
        choices: [
          { support: 3, nation: { deficit: -1, markets: -2 } },
          { renown: 3, nation: { markets: 1 } },
        ],
      },
    ],
  },
  {
    from: 2011,
    to: 2015,
    cards: [
      {
        id: 'era_corner_dollars',
        choices: [
          { funds: 14, renown: -3, nation: { dollar: 1 } },
          { renown: 2, support: 2 },
        ],
      },
      {
        id: 'era_summer_blackout',
        onDraw: raiseUnrest(7),
        choices: [
          { funds: -10, support: 5, unrest: -8 },
          { renown: 4, unrest: 4 },
        ],
      },
      {
        id: 'era_import_permit',
        choices: [
          { funds: -10, nation: { unemployment: -0.3 } },
          { funds: 6, renown: -2, nation: { reserves: 1 } },
        ],
      },
    ],
  },
  {
    from: 2016,
    to: 2019,
    cards: [
      {
        id: 'era_gas_bill',
        onDraw: raiseUnrest(5),
        choices: [
          { support: 4, renown: 2, unrest: 3 },
          { funds: -8, unrest: -7 },
        ],
      },
      {
        id: 'era_carry_trade',
        choices: [
          { funds: 18, renown: -4, nation: { dollar: 1 } },
          { renown: 3, support: 1 },
        ],
      },
      {
        id: 'era_closed_mill',
        onDraw: raiseUnrest(4),
        choices: [
          { funds: -10, support: 4, nation: { unemployment: -0.3 } },
          { renown: 2, unrest: -3 },
        ],
      },
    ],
  },
  {
    from: 2020,
    to: 2021,
    cards: [
      {
        id: 'era_balcony_clap',
        choices: [
          { support: 3, renown: 2 },
          { renown: 4, support: -2, unrest: 2 },
        ],
      },
      {
        id: 'era_virtual_school',
        onDraw: raiseUnrest(2),
        choices: [
          { funds: -10, support: 5 },
          { renown: 3, unrest: 2 },
        ],
      },
      {
        id: 'era_vaccine_queue',
        onDraw: raiseUnrest(3),
        choices: [
          { renown: 4, support: 2, unrest: 2 },
          { security: 5, renown: -6 },
        ],
      },
    ],
  },
  {
    from: 2022,
    to: 2022,
    cards: [
      {
        id: 'era_cup_parade',
        choices: [
          { renown: 4, unrest: -8 },
          { funds: 14, unrest: -4 },
        ],
      },
      {
        id: 'era_gas_ship',
        onDraw: raiseUnrest(2),
        choices: [
          { funds: -6, support: 3, nation: { reserves: -1, unrest: -1 } },
          { renown: 2, nation: { inflation: 1 } },
        ],
      },
      {
        id: 'era_sticker_album',
        choices: [
          { support: 3, renown: 2, funds: -4 },
          { funds: 12, renown: -2 },
        ],
      },
    ],
  },
];
