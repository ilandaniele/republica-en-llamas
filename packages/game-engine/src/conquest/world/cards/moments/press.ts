import type { ConquestState } from '../../../types.js';
import { gamble } from '../crises.js';
import { option } from '../option.js';
import type { Moment, Occasion } from '../types.js';

const FAMOUS = 35;
const SUSPICIOUS = { funds: 110, heat: 25 } as const;

const inPrint =
  (weight: number, isNews: (state: ConquestState) => boolean) =>
  (state: ConquestState): Occasion | null =>
    isNews(state) ? { weight, cell: state.world!.hero.cell } : null;

/** The newspaper also writes about the player. */
export const PRESS_MOMENTS: readonly Moment[] = [
  {
    id: 'press_front_page',
    arise: inPrint(1.5, ({ player }) => player.renown >= FAMOUS),
    options: [
      option('thank_people', { support: 3, renown: 1 }),
      option('promise_more', { renown: 5, unrest: 2 }),
      option('ask_for_quiet', { security: 5, renown: -1 }),
    ],
  },
  {
    id: 'press_investigation',
    arise: inPrint(2, ({ player }) => player.funds >= SUSPICIOUS.funds || player.heat >= SUSPICIOUS.heat),
    options: [
      option('open_the_books', { funds: -8, renown: 6, heat: -8 }),
      { id: 'deny_everything', ...gamble(0.5, { renown: 2, heat: -4 }, { renown: -8, heat: 10 }) },
      option('buy_the_ads', { funds: -15, heat: -6, renown: -2 }),
    ],
  },
];
