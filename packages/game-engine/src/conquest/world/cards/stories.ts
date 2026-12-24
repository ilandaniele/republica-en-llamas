import { holdsPresidency } from '../../presidency.js';
import type { ConquestState } from '../../types.js';
import { ACTS, grantAmnesty } from '../acts.js';
import { placeUnit, roomError } from '../state.js';
import { option } from './option.js';
import type { WorldCardDefinition } from './types.js';

const isOutlaw = (state: ConquestState) => state.world!.outlaw && state.player.status === 'active';
const isLawful = (state: ConquestState) => !isOutlaw(state);

/** How something the player started went on: each one is the consequence of an answer. */
export const STORY_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'friend_workshop',
    options: [
      option('take_money_back', { funds: 11 }),
      option('become_partner', { funds: 5, renown: 3, support: 1 }),
      option('ask_friends_vote', { support: 4, renown: 2 }),
    ],
  },
  {
    id: 'promise_due',
    options: [
      option('keep_word', { funds: -8, support: 5, renown: 4, unrest: -4 }),
      option('explain', { support: -2, renown: 1 }),
      option('blame_others', { support: -4, unrest: 3 }),
    ],
  },
  {
    id: 'land_ruling',
    options: [
      option('respect_ruling', { unrest: -4, renown: 2 }),
      option('appeal', { funds: -5, renown: 4 }),
      option('share_land', { funds: -3, unrest: -7, support: 2 }),
    ],
  },
  {
    id: 'recruit_family',
    options: [
      option('stay_for_dinner', { support: 3, renown: 2 }),
      option('ask_for_transfer', { security: -3, renown: 5 }),
      option('leave_quietly', { security: 2 }),
    ],
  },
  {
    id: 'smuggler_favour',
    options: [
      option('do_it', { funds: 12, heat: 14 }),
      option('buy_way_out', { funds: -10, heat: -4 }),
      option('turn_in', { renown: 6, security: -14, heat: -8 }),
    ],
  },
  {
    id: 'family_settled',
    options: [
      option('go_to_opening', { renown: 5, support: 2 }),
      option('introduce_neighbours', { unrest: -5, support: 1 }),
      option('ask_nothing', { security: 5 }),
    ],
  },
  {
    id: 'famous_phrase',
    options: [
      option('own_it', { renown: 6, support: 2 }),
      option('sell_shirts', { funds: 9, renown: -1 }),
      option('take_it_back', { renown: -2, unrest: -2 }),
    ],
  },
  {
    id: 'warehouse_news',
    options: [
      option('sell_it', { funds: 22 }),
      option('keep_renting', { funds: 12, renown: 2 }),
      option('lend_to_coop', { funds: 6, support: 4, unrest: -4 }),
    ],
  },
  {
    id: 'case_reopened',
    fits: isLawful,
    options: [
      option('go_to_judge', { renown: 8, security: -8, unrest: -2 }),
      option('trade_silence', { funds: 14, renown: -5, heat: 6 }),
      option('tell_family', { renown: 4, support: 2 }),
    ],
  },
  {
    id: 'school_grows',
    options: [
      option('cut_ribbon', { renown: 5, support: 2 }),
      { ...option('teach_a_week', { unrest: -5, support: 3 }), science: 1 },
      option('ask_for_more', { funds: -5, support: 5 }),
    ],
  },
  {
    id: 'story_confirmed',
    options: [
      option('front_page', { renown: 11, security: -8, unrest: 3 }),
      option('ask_their_side', { renown: 7, security: -2 }),
      option('trade_story', { funds: 12, renown: -4 }),
    ],
  },
  {
    id: 'inquiry_result',
    options: [
      option('demand_trial', { renown: 6, unrest: 3 }),
      option('comfort_families', { support: 4, unrest: -4 }),
      option('let_it_rest', { security: 4, renown: -2 }),
    ],
  },
  {
    id: 'lobby_photo',
    options: [
      option('admit_it', { renown: -4, support: -1, security: 2 }),
      option('deny_it', { renown: -2, heat: 8 }),
      option('give_money_away', { funds: -10, renown: 2, support: 2 }),
    ],
  },
  {
    id: 'stream_overflows',
    options: [
      option('open_shelters', { funds: -5, support: 5, unrest: -5 }),
      option('carry_sandbags', { renown: 6, security: -5 }),
      option('ask_province', { renown: -1, unrest: 2 }),
    ],
  },
  {
    id: 'ransom_weapons',
    fits: holdsPresidency,
    options: [
      {
        id: 'chase_them',
        effect: { nation: { approval: 1 } },
        sends: 'police',
        apply: (state, { cell }) => placeUnit(state, cell, { type: 'rebels', side: 'rebels', strength: 5 }),
      },
      option('follow_money', { funds: -5, unrest: -4, nation: { approval: 1 } }),
      option('deny_payment', { unrest: 3, nation: { approval: -3 } }),
    ],
  },
  {
    id: 'nation_thanks',
    fits: holdsPresidency,
    options: [
      { ...option('sign_agreement', { nation: { reserves: 2 } }), ties: 6 },
      { id: 'share_science', science: 6, ties: 4 },
      { ...option('receive_visit', { nation: { approval: 3 } }), ties: 8 },
    ],
  },
  {
    id: 'governor_returns',
    fits: holdsPresidency,
    options: [
      option('accept_votes', { momentum: 2, nation: { deficit: 0.5 } }),
      option('ask_for_calm', { unrest: -8 }),
      option('audit_province', { unrest: 4, nation: { deficit: -1.5, approval: 1 } }),
    ],
  },
  {
    id: 'jobs_promised',
    fits: holdsPresidency,
    options: [
      option('sign_contracts', { unrest: -6, nation: { unemployment: -0.4, deficit: 1.5 } }),
      option('push_companies', { nation: { unemployment: -0.2, markets: -2 } }),
      option('ask_patience', { unrest: 5, nation: { approval: -3 } }),
    ],
  },
  {
    id: 'works_opening',
    fits: holdsPresidency,
    options: [
      option('open_it', { unrest: -4, nation: { approval: 4 } }),
      option('let_workers_open', { unrest: -7, nation: { approval: 2 } }),
      option('skip_ceremony', { nation: { deficit: -1 } }),
    ],
  },
  {
    id: 'salt_blockade',
    fits: holdsPresidency,
    options: [
      option('stop_pumps', { unrest: -10, nation: { dollar: 0.6, approval: 1 } }),
      { ...option('clear_road', { unrest: 8, nation: { markets: 3 } }), sends: 'gendarmerie' },
      option('send_ministers', { funds: -5, unrest: -4 }),
    ],
  },
  {
    id: 'truce_talks',
    fits: isOutlaw,
    options: [
      {
        ...option('lay_down_arms', { heat: -40, renown: 4, unrest: -6 }, grantAmnesty),
        error: ACTS.seek_amnesty.error!,
      },
      option('ask_guarantees', { heat: -12, funds: -4 }),
      option('walk_away', { heat: 8, renown: 3 }),
    ],
  },
  {
    id: 'comrade_free',
    fits: isOutlaw,
    options: [
      {
        ...option('give_them_a_band', { heat: 5 }, (state, { cell }) =>
          placeUnit(state, cell, { type: 'rebels', side: 'resistance', strength: 6 }),
        ),
        error: (state) => roomError(state, 'resistance'),
      },
      option('send_abroad', { funds: -5, heat: -10, renown: 3 }),
      option('tell_their_story', { renown: 7, heat: 4 }),
    ],
  },
];
