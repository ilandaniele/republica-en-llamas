import type { ConquestTrade } from '../../types.js';
import { gamble } from './crises.js';
import { at } from './encounters.js';
import { leads, option } from './option.js';
import type { Spot, WorldCardDefinition } from './types.js';

type Place = NonNullable<Spot['kind']>;

/** Someone in their trade is far more likely to find its people than anyone else's. */
const LIKELIHOOD = 3;
const inTrade =
  (trade: ConquestTrade, ...kinds: Place[]): NonNullable<WorldCardDefinition['when']> =>
  (state, spot) =>
    state.player.path === trade ? at(...kinds)(state, spot) * LIKELIHOOD : 0;

/** What a place holds only for whoever knows the trade. */
export const TRADE_ENCOUNTERS: readonly WorldCardDefinition[] = [
  {
    id: 'worker_night_shift',
    when: inTrade('worker', 'oil', 'mine', 'port', 'farm'),
    options: [
      option('cover_shift', { funds: 10, security: -4 }),
      option('teach_newcomer', { renown: 4, unrest: -2 }),
      option('stop_line', { renown: 5, unrest: 3, funds: -2 }),
    ],
  },
  {
    id: 'business_warehouse',
    when: inTrade('business', 'port', 'farm', 'mine', 'oil'),
    options: [
      leads(option('buy_it', { funds: -14 }), 'warehouse_news', 4),
      option('rent_a_corner', { funds: 5 }),
      option('tip_a_friend', { renown: 3, support: 1 }),
    ],
  },
  {
    id: 'military_old_unit',
    when: inTrade('military', 'base', 'naval', 'border'),
    options: [
      option('train_with_them', { security: 8, renown: 2 }),
      option('hear_complaints', { renown: 5, unrest: -2 }),
      option('ask_for_gear', { security: 5, funds: 3, renown: -2 }),
    ],
  },
  {
    id: 'police_crossed_file',
    when: inTrade('police', 'city', 'port', 'border'),
    options: [
      leads(option('reopen_case', { renown: 4, security: -6 }), 'case_reopened', 4),
      option('hand_it_over', { renown: 2 }),
      option('leave_it', { funds: 6, renown: -3 }),
    ],
  },
  {
    id: 'spy_wrong_suitcase',
    when: inTrade('spy', 'border', 'port', 'naval'),
    options: [
      { id: 'open_it', ...gamble(0.65, { renown: 7, funds: 6 }, { security: -14, heat: 8 }) },
      option('swap_back', { security: 6 }),
      option('report_it', { renown: 3 }),
    ],
  },
  {
    id: 'criminal_lost_cargo',
    when: inTrade('criminal', 'port', 'border', 'farm'),
    options: [
      { id: 'take_it', ...gamble(0.6, { funds: 20, heat: 8 }, { heat: 20, security: -10 }) },
      option('find_owner', { funds: 7, security: 4 }),
      option('burn_it', { heat: -8, renown: 1 }),
    ],
  },
  {
    id: 'doctor_on_the_spot',
    when: inTrade('doctor', 'city', 'shrine', 'border', 'farm'),
    options: [
      option('treat_there', { renown: 6, support: 1 }),
      option('open_clinic', { funds: -8, support: 4, unrest: -4 }),
      option('send_to_hospital', { security: 2 }),
    ],
  },
  {
    id: 'teacher_small_school',
    when: inTrade('teacher', 'farm', 'university', 'border', 'mine'),
    options: [
      option('give_class', { renown: 4, unrest: -2 }),
      leads(option('raise_money', { funds: -6, support: 3 }), 'school_grows', 5),
      option('write_ministry', { renown: 2 }),
    ],
  },
  {
    id: 'union_at_the_gate',
    when: inTrade('union', 'oil', 'mine', 'port', 'farm'),
    options: [
      option('call_vote', { renown: 6, unrest: 4 }),
      option('sit_with_bosses', { funds: 7, unrest: -3, renown: -1 }),
      option('share_pot', { funds: -3, support: 3 }),
    ],
  },
  {
    id: 'journalist_source',
    when: inTrade('journalist', 'city', 'base', 'naval', 'border', 'oil'),
    options: [
      option('publish_now', { renown: 7, unrest: 2, security: -5 }),
      leads(option('check_first', { funds: -3 }), 'story_confirmed', 3),
      option('drop_it', { security: 4, funds: 4, renown: -2 }),
    ],
  },
  {
    id: 'athlete_dirt_pitch',
    when: inTrade('athlete', 'city', 'university', 'farm', 'base'),
    options: [
      option('play_along', { renown: 5, unrest: -3 }),
      option('sign_shirts', { support: 3 }),
      option('donate_nets', { funds: -5, renown: 4, support: 2 }),
    ],
  },
  {
    id: 'influencer_recognised',
    when: inTrade('influencer', 'city', 'shrine', 'farm', 'border'),
    options: [
      option('go_live', { renown: 6, security: -3 }),
      option('lend_phone', { support: 3, unrest: -2 }),
      option('sell_ad', { funds: 10, renown: -2 }),
    ],
  },
];
