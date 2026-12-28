import type { ConquestState } from '../../../types.js';
import { holdsPresidency } from '../../../presidency.js';
import { cityAt, nearestProvince } from '../../grid.js';
import { leadsResistance } from '../../sides.js';
import { gamble } from '../crises.js';
import { option } from '../option.js';
import type { Moment } from '../types.js';

const FURIOUS = 62;
/** Provinces the big rivers reach. */
const RIVERSIDE = ['06', '18', '30', '34', '54', '82'];
const RAINY = 4;

const near = (state: ConquestState) => nearestProvince(state.world!.hero.cell);
const now =
  (weight: number, holds: (state: ConquestState) => boolean): Moment['arise'] =>
  (state) => {
    const isPerson = !holdsPresidency(state) && !leadsResistance(state);
    return isPerson && holds(state) ? { weight, cell: state.world!.hero.cell } : null;
  };

/** Minutes to decide: stay, leave or help. */
export const URGENT_MOMENTS: readonly Moment[] = [
  {
    id: 'looting_near',
    arise: now(4, (state) => state.provinces[near(state)]!.unrest >= FURIOUS),
    options: [
      { id: 'guard_the_shop', ...gamble(0.6, { renown: 8, unrest: -3 }, { security: -16 }) },
      option('leave_town_tonight', { funds: -6, security: 6 }),
      option('lock_the_door', { security: -3 }),
    ],
  },
  {
    id: 'river_rising',
    arise: now(2, (state) => RIVERSIDE.includes(near(state)) && state.turn % (RAINY * 3) < RAINY),
    options: [
      option('leave_now', { funds: -6, security: 5 }),
      { id: 'carry_people', ...gamble(0.7, { renown: 10, support: 2 }, { renown: 4, security: -15 }) },
      { id: 'stay_on_roof', ...gamble(0.5, { security: 2 }, { funds: -10, security: -8 }) },
    ],
  },
  {
    id: 'building_shakes',
    arise: now(1.6, (state) => ['70', '50'].includes(near(state)) && !!cityAt(state.world!.hero.cell)),
    options: [
      option('run_outside', { security: 3 }),
      { id: 'go_back_for_them', ...gamble(0.65, { renown: 11 }, { renown: 5, security: -18 }) },
      option('open_the_club', { funds: -5, renown: 6, support: 2 }),
    ],
  },
];
