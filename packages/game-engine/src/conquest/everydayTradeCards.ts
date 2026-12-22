import { cardsFor } from './cards.js';
import type { ConquestCard } from './cards.js';

/** Cards for the trades that live off the job itself: a wage, a post, a business or a crime. */
export const EVERYDAY_TRADE_CARDS: readonly ConquestCard[] = [
  ...cardsFor('worker', [
    {
      id: 'worker_layoffs',
      choices: [
        { renown: 4, support: 3, unrest: 6, security: -4 },
        { funds: 10, renown: -2, unrest: -3 },
      ],
    },
    {
      id: 'worker_overtime',
      choices: [
        { funds: 14, renown: -1, unrest: 2 },
        { funds: -5, renown: 3, support: 2 },
      ],
    },
    {
      id: 'worker_delegate',
      choices: [
        { renown: 5, support: 2, security: -4 },
        { renown: 1, support: 3 },
      ],
    },
  ]),
  ...cardsFor('business', [
    {
      id: 'business_inspection',
      choices: [
        { funds: -14, renown: 3, support: 1 },
        { renown: -3, heat: 12 },
      ],
    },
    {
      id: 'business_container',
      choices: [
        { funds: -8, support: 3, unrest: -4 },
        { funds: 8, support: -2, unrest: 6 },
      ],
    },
    {
      id: 'business_chamber',
      minRank: 2,
      choices: [
        { renown: 4, nation: { markets: 2, approval: -2 } },
        { funds: 12, renown: -2 },
      ],
    },
  ]),
  ...cardsFor('military', [
    {
      id: 'military_flood',
      choices: [
        { renown: 5, support: 2, unrest: -8, security: -3 },
        { funds: 4, renown: -2 },
      ],
    },
    {
      id: 'military_rations',
      choices: [
        { renown: 4, support: 2, security: -8 },
        { funds: 14, renown: -4 },
      ],
    },
    {
      id: 'military_parade',
      minRank: 1,
      choices: [
        { renown: 3, support: 3 },
        { funds: -4, renown: 5, unrest: 3 },
      ],
    },
  ]),
  ...cardsFor('police', [
    {
      id: 'police_collection',
      choices: [
        { renown: 4, support: 2, security: -10 },
        { funds: 16, renown: -4, heat: 8 },
      ],
    },
    {
      id: 'police_patrol_car',
      choices: [
        { renown: 2, support: 3, unrest: -5 },
        { renown: 4, security: -5, unrest: -3 },
      ],
    },
    {
      id: 'police_derby',
      minRank: 1,
      choices: [
        { renown: -2, unrest: -8, heat: 5 },
        { funds: -6, renown: 2, support: -1, unrest: -4 },
      ],
    },
  ]),
  ...cardsFor('spy', [
    {
      id: 'spy_own_file',
      minRank: 1,
      choices: [
        { security: 8, heat: 8 },
        { rank: 1, security: -6 },
      ],
    },
    {
      id: 'spy_briefcase',
      choices: [
        { funds: 4, support: 3 },
        { funds: 22, heat: 14 },
      ],
    },
    {
      id: 'spy_wiretap',
      choices: [
        { renown: 4, security: -8 },
        { funds: 12, renown: -3, heat: 12 },
      ],
    },
  ]),
  ...cardsFor('criminal', [
    {
      id: 'crime_turf',
      choices: [
        { renown: 4, heat: 14, unrest: 6 },
        { funds: -8, unrest: -4 },
      ],
    },
    {
      id: 'crime_witness',
      choices: [
        { funds: -10, heat: -12 },
        { renown: -3, heat: -20 },
      ],
    },
    {
      id: 'crime_free_zone',
      minRank: 1,
      choices: [
        { funds: -12, heat: -25 },
        { renown: 5, support: 2, security: -6, heat: 10 },
      ],
    },
  ]),
];
