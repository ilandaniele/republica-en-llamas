import { holdsPresidency } from '../../../presidency.js';
import type { ConquestState } from '../../../types.js';
import { goUnderground } from '../../hiding.js';
import { inForce } from '../../decrees.js';
import { cellDistance, nearestProvince } from '../../grid.js';
import { leadsResistance } from '../../sides.js';
import { unitsWithin } from '../../state.js';
import { hasTech } from '../../tech.js';
import type { FieldUnit } from '../../types.js';
import { gamble } from '../crises.js';
import { leads, option } from '../option.js';
import type { Moment, Occasion } from '../types.js';

const isCommoner = (state: ConquestState) => !holdsPresidency(state) && !leadsResistance(state);

/** Something of the country's that reaches whoever does not run it, wherever they are. */
const reaching =
  (weight: number, cause: (state: ConquestState) => Partial<Occasion> | boolean | null): Moment['arise'] =>
  (state) => {
    const found = isCommoner(state) && cause(state);
    if (!found) return null;
    return { weight, cell: state.world!.hero.cell, ...(found !== true && found) };
  };

const war = ({ world }: ConquestState) => {
  const [first] = world!.wars;
  return first ? { nation: first.nation } : null;
};
const armyNear = (side: FieldUnit['side'], reach: number) => (state: ConquestState) =>
  unitsWithin(state, state.world!.hero.cell, reach).some((unit) => unit.side === side);

/** Wars, decrees, armies and inventions as they are felt on the street. */
export const STREET_MOMENTS: readonly Moment[] = [
  {
    id: 'war_sealed_letter',
    arise: reaching(4, war),
    options: [
      option('sign_up', { renown: 8, security: -14 }),
      option('work_in_supplies', { funds: 5, renown: 2, energy: -12 }),
      option('ask_for_peace', { renown: 4, unrest: 4 }),
    ],
  },
  {
    id: 'war_sirens',
    arise: reaching(4, war),
    options: [
      option('open_your_home', { funds: -4, renown: 5, support: 2 }),
      option('guide_people', { renown: 6, security: -6 }),
      option('stay_inside', { security: 4, energy: 8 }),
    ],
  },
  {
    id: 'curfew_check',
    arise: reaching(4, (state) => inForce(state, 'curfew')),
    options: [
      option('show_papers', { security: 2 }),
      { id: 'cut_through_yards', ...gamble(0.6, { renown: 5 }, { heat: 10, security: -6 }) },
      option('complain', { renown: 4, heat: 5 }),
    ],
  },
  {
    id: 'draft_notice',
    arise: reaching(4, (state) => inForce(state, 'mobilization')),
    options: [
      option('report_for_duty', { security: 6, renown: 4, funds: -4 }),
      option('ask_exemption', { funds: -5 }),
      option('tear_it_up', { heat: 12, renown: 4 }),
    ],
  },
  {
    id: 'knock_at_night',
    arise: reaching(4, armyNear('rebels', 6)),
    options: [
      option('give_food', { funds: -3, heat: 10, security: 6 }),
      option('do_not_open', { security: -6 }),
      { ...option('call_police', { renown: 3, security: -8, unrest: 1 }), sends: 'police' },
    ],
  },
  {
    id: 'soldiers_in_square',
    arise: reaching(1.5, armyNear('state', 3)),
    options: [
      option('bring_mate', { security: 6, support: 1 }),
      option('sell_food', { funds: 9 }),
      option('ask_them_to_leave', { renown: 5, security: -4 }),
    ],
  },
  {
    id: 'candles_at_the_site',
    arise: reaching(5, ({ world }) => {
      const near = world!.scars.find(({ cell }) => cellDistance(cell, world!.hero.cell) <= 10);
      return near ? { cell: near.cell } : null;
    }),
    options: [
      option('light_one', { unrest: -3, support: 2 }),
      leads(option('demand_truth', { renown: 5, unrest: 3 }), 'inquiry_result', 4),
      option('give_blood', { renown: 4, energy: -10 }),
    ],
  },
  {
    id: 'another_flag',
    arise: reaching(
      5,
      ({ world, provinces }) => provinces[nearestProvince(world!.hero.cell)]!.force !== 'state',
    ),
    options: [
      option('keep_head_down', { security: 5, renown: -1 }),
      option('hide_people', { renown: 7, heat: 8, funds: -3 }),
      {
        ...option('join_the_fight', { heat: 10, renown: 3 }, goUnderground),
        error: ({ player }) =>
          player.office === 'civilian' && player.status === 'active' ? null : 'official_office',
      },
    ],
  },
  {
    id: 'faith_school_act',
    arise: reaching(2, ({ world }) => (world!.official ? { faith: world!.official } : null)),
    options: [
      option('attend', { support: 2 }),
      option('invite_everyone', { funds: -3, unrest: -5, renown: 3 }),
      option('ask_neutral_act', { renown: 4, unrest: 2 }),
    ],
  },
  {
    id: 'robot_on_the_line',
    isOnce: true,
    arise: reaching(1.5, (state) => hasTech(state, 'artificial_intelligence')),
    options: [
      option('learn_to_run_it', { funds: -4, renown: 5 }),
      option('defend_jobs', { renown: 4, unrest: 3 }),
      option('start_workshop', { funds: 8 }),
    ],
  },
  {
    id: 'train_is_back',
    isOnce: true,
    arise: reaching(1.2, (state) => hasTech(state, 'railways')),
    options: [
      option('ride_first', { renown: 3, support: 1 }),
      option('open_a_stall', { funds: 7 }),
      option('ask_next_stop', { support: 3, unrest: -2 }),
    ],
  },
];
