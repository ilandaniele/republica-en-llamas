import { holdsPresidency } from '../../presidency.js';
import type { ConquestState } from '../../types.js';
import { ACTS, shrineFaith } from '../acts.js';
import { goUnderground } from '../hiding.js';
import { leadsResistance } from '../sides.js';
import { growFaith } from '../faith.js';
import { nearestProvince } from '../grid.js';
import { placeUnit, roomError, updateWorld } from '../state.js';
import { leads, option } from './option.js';
import type { Spot, WorldCardDefinition } from './types.js';

type When = NonNullable<WorldCardDefinition['when']>;
type Place = NonNullable<Spot['kind']>;

const isCommoner = (state: ConquestState) => !holdsPresidency(state) && !leadsResistance(state);
/** For anyone but the president and the outlaws, whose cards are others. */
export const at =
  (...kinds: Place[]): When =>
  (state, { kind }) =>
    isCommoner(state) && kind !== null && kinds.includes(kind) ? 1 : 0;
const onTheRoad =
  (...terrains: Spot['terrain'][]): When =>
  (state, { kind, terrain }) =>
    isCommoner(state) && kind === null && terrains.includes(terrain) ? 1 : 0;
const presidentAt =
  (...kinds: Place[]): When =>
  (state, { kind }) =>
    holdsPresidency(state) && kind !== null && kinds.includes(kind) ? 1 : 0;
const outlawAt =
  (test: (spot: Spot) => boolean): When =>
  (state, spot) =>
    leadsResistance(state) && test(spot) ? 1 : 0;

/** People and trouble met on the way, each where it belongs. */
export const ENCOUNTERS: readonly WorldCardDefinition[] = [
  {
    id: 'market_queue',
    when: at('city'),
    options: [
      option('listen', { renown: 2, support: 1 }),
      option('organize', { renown: 4, unrest: 4 }),
      option('pay', { funds: -4, renown: 4 }),
    ],
  },
  {
    id: 'old_friend',
    when: at('city'),
    options: [
      option('take_job', { funds: 9 }),
      option('ask_contacts', { renown: 4 }),
      leads(option('lend', { funds: -6, renown: 5, security: 3 }), 'friend_workshop', 4),
    ],
  },
  {
    id: 'street_march',
    when: (state, spot) =>
      at('city')(state, spot) * (1 + state.provinces[nearestProvince(spot.cell)]!.unrest / 60),
    options: [
      option('join', { renown: 4, unrest: 3, security: -4 }),
      option('film', { renown: 2 }),
      option('calm', { renown: 2, unrest: -4, security: -3 }),
    ],
  },
  {
    id: 'street_reporter',
    when: at('city'),
    options: [
      leads(option('honest', { renown: 5, support: -1 }), 'famous_phrase', 3),
      option('spin', { support: 3 }),
      option('silent', { security: 2 }),
    ],
  },
  {
    id: 'street_thieves',
    when: at('city'),
    options: [
      option('hand_over', { funds: -7 }),
      option('fight', { renown: 4, security: -10 }),
      option('shout', { security: -4, unrest: 1 }),
    ],
  },
  {
    id: 'neighbourhood_meeting',
    when: at('city'),
    options: [
      leads(option('promise', { support: 4, renown: 2, funds: -4 }), 'promise_due', 5),
      option('organize_watch', { unrest: -4, security: 4 }),
      option('listen_only', { renown: 2 }),
    ],
  },
  {
    id: 'drought_farmer',
    when: at('farm'),
    options: [
      option('lend_hand', { funds: -5, support: 4, unrest: -3 }),
      option('tell_press', { renown: 5 }),
      option('move_on', { security: 1 }),
    ],
  },
  {
    id: 'land_dispute',
    when: at('farm'),
    options: [
      leads(option('back_owner', { funds: 8, unrest: 4 }), 'land_ruling', 5),
      leads(option('back_families', { renown: 5, support: 2, unrest: 2 }), 'land_ruling', 5),
      option('mediate', { renown: 3, unrest: -4, funds: -3 }),
    ],
  },
  {
    id: 'guard_at_gate',
    when: at('base', 'naval'),
    options: [option('chat', { security: 5 }), option('ask_budget', { renown: 3 }), option('leave', {})],
  },
  {
    id: 'young_recruit',
    when: at('base', 'naval'),
    options: [
      leads(option('carry_letter', { renown: 3, support: 1 }), 'recruit_family', 3),
      option('publish_letter', { renown: 6, security: -5 }),
      option('advise', { security: 3 }),
    ],
  },
  {
    id: 'dock_strike',
    when: at('port'),
    options: [
      option('back_strike', { renown: 4, unrest: 3 }),
      option('cross_line', { funds: 9, renown: -3 }),
      option('bring_food', { funds: -5, renown: 5, support: 2 }),
    ],
  },
  {
    id: 'smuggler_offer',
    when: at('port', 'border'),
    options: [
      leads(option('accept', { funds: 16, heat: 14 }), 'smuggler_favour', 4),
      option('report', { renown: 4, security: -5 }),
      option('refuse', {}),
    ],
  },
  {
    id: 'campus_assembly',
    when: at('university'),
    options: [
      option('speak', { renown: 5, unrest: 2 }),
      option('listen_students', { support: 3 }),
      { ...option('donate_books', { funds: -5, renown: 4 }), science: 1 },
    ],
  },
  {
    id: 'old_professor',
    when: at('university'),
    options: [
      option('learn', { renown: 3, security: 2 }),
      option('invite', { funds: -4, support: 4 }),
      option('argue', { renown: 4, support: -1 }),
    ],
  },
  {
    id: 'pilgrims',
    when: at('shrine'),
    options: [
      option('walk_along', { renown: 3, support: 2 }, (state, { cell }) =>
        growFaith(state, nearestProvince(cell), shrineFaith(cell), 0.5),
      ),
      option('give_water', { funds: -3, support: 4 }),
      option('take_photo', { renown: 3, support: -1 }),
    ],
  },
  {
    id: 'shared_table',
    when: at('shrine'),
    options: [
      option('sit_down', { unrest: -4, renown: 2 }),
      option('bring_donations', { funds: -6, support: 4, unrest: -3 }),
      option('make_speech', { renown: 4, support: -2 }),
    ],
  },
  {
    id: 'stranded_family',
    when: at('border'),
    options: [
      leads(option('host', { funds: -5, renown: 5, security: 2 }), 'family_settled', 5),
      option('guide', { renown: 2, unrest: -1 }),
      option('call_guards', { security: 3, renown: -2 }),
    ],
  },
  {
    id: 'picket_line',
    when: at('oil', 'mine'),
    options: [
      option('join_picket', { renown: 4, unrest: 3 }),
      option('carry_offer', { funds: 8, renown: 1 }),
      option('find_deal', { renown: 4, unrest: -4, funds: -4 }),
    ],
  },
  {
    id: 'site_accident',
    when: at('oil', 'mine'),
    options: [
      option('go_in', { renown: 8, security: -12 }),
      option('call_help', { renown: 3 }),
      option('denounce', { renown: 5, unrest: 4 }),
    ],
  },
  {
    id: 'breakdown',
    when: onTheRoad('plain', 'hills', 'woods'),
    options: [
      option('fix_it', { funds: -4 }),
      option('hitch', { renown: 2, security: -4 }),
      option('wait', { support: 1 }, (state) =>
        updateWorld(state, { hero: { ...state.world!.hero, moves: 0 } }),
      ),
    ],
  },
  {
    id: 'hitchhiker',
    when: onTheRoad('plain', 'hills'),
    options: [
      option('pick_up', { renown: 3 }),
      option('ask_vote', { support: 2 }),
      option('drive_on', { security: 1 }),
    ],
  },
  {
    id: 'roadblock',
    when: onTheRoad('plain', 'woods'),
    options: [
      option('join_fire', { renown: 4, unrest: 2 }),
      option('pay_toll', { funds: -4 }),
      option('negotiate_pass', { renown: 2, unrest: -2 }),
    ],
  },
  {
    id: 'roadside_grill',
    when: onTheRoad('plain', 'hills', 'woods'),
    options: [
      option('share_table', { funds: -2, support: 3 }),
      option('hear_gossip', { renown: 2, security: 2 }),
      option('play_guitar', { renown: 4 }),
    ],
  },
  {
    id: 'lost_hikers',
    when: onTheRoad('mountains', 'hills'),
    options: [
      option('search', { renown: 7, security: -8 }),
      option('radio', { renown: 2 }),
      option('light_fire', { renown: 4, funds: -2 }),
    ],
  },
  {
    id: 'camp_in_the_woods',
    when: (state, spot) =>
      onTheRoad('woods', 'mountains')(state, spot) * (state.player.office === 'civilian' ? 1.3 : 0.4),
    options: [
      { ...option('join_them', { heat: 12 }, goUnderground), error: ACTS.go_underground.error! },
      option('talk', { renown: 3, security: -5 }),
      {
        ...option('report_camp', { renown: 5, security: -8 }, (state, { cell }) =>
          placeUnit(state, cell, { type: 'rebels', side: 'rebels', strength: 7 }),
        ),
        sends: 'gendarmerie',
      },
    ],
  },
  {
    id: 'crowd_welcome',
    when: presidentAt('city'),
    options: [
      option('speech', { unrest: -4, nation: { approval: 1 } }),
      option('hug_people', { security: -8, nation: { approval: 3 } }),
      leads(
        option('announce_works', { unrest: -7, nation: { deficit: 1, approval: 2 } }),
        'works_opening',
        5,
      ),
    ],
  },
  {
    id: 'governor_dinner',
    when: presidentAt('city'),
    options: [
      leads(option('give_funds', { support: 3, unrest: -5, nation: { deficit: 1 } }), 'governor_returns', 4),
      option('demand_cuts', { unrest: 4, nation: { deficit: -2 } }),
      option('ask_votes', { momentum: 1, funds: -4 }),
    ],
  },
  {
    id: 'troops_parade',
    when: presidentAt('base', 'naval'),
    options: [
      option('raise_pay', { security: 12, nation: { deficit: 1 } }),
      option('eat_with_them', { security: 8 }),
      option('order_audit', { security: -6, nation: { deficit: -1, approval: 1 } }),
    ],
  },
  {
    id: 'works_visit',
    when: presidentAt('oil', 'mine', 'port', 'farm'),
    options: [
      option('open_market', { nation: { markets: 4, dollar: -1 } }),
      option('raise_royalties', { nation: { deficit: -2, markets: -3 } }),
      leads(
        option('promise_jobs', { unrest: -5, nation: { unemployment: -0.2, deficit: 1 } }),
        'jobs_promised',
        5,
      ),
    ],
  },
  {
    id: 'lab_visit',
    when: presidentAt('university'),
    options: [
      { ...option('fund_labs', { nation: { deficit: 1 } }), science: 7 },
      option('meet_students', { unrest: -4, nation: { approval: 1 } }),
      option('cut_budget', { unrest: 7, nation: { deficit: -2 } }),
    ],
  },
  {
    id: 'faith_leaders',
    when: presidentAt('shrine', 'border'),
    options: [
      option('hear_all', { unrest: -6 }),
      option('fund_kitchens', { unrest: -9, nation: { deficit: 1 } }),
      option('keep_distance', { nation: { approval: 1 }, unrest: 2 }),
    ],
  },
  {
    id: 'safe_house',
    when: outlawAt(({ kind }) => kind === 'city'),
    options: [
      option('hide', { heat: -15 }),
      option('recruit', { funds: -4, heat: 5 }, (state) =>
        updateWorld(state, { arms: Math.min(6, state.world!.arms + 1) }),
      ),
      option('paint_walls', { unrest: 6, renown: 3, heat: 4 }),
    ],
  },
  {
    id: 'secret_interview',
    when: outlawAt(() => true),
    options: [
      option('show_face', { renown: 9, heat: 12 }),
      option('masked', { renown: 5, heat: 4 }),
      option('decline', { heat: -4 }),
    ],
  },
  {
    id: 'farm_shelter',
    when: outlawAt(({ kind }) => kind === null || kind === 'farm'),
    options: [
      option('rest', { heat: -12, security: 6 }),
      {
        id: 'train_people',
        effect: { renown: 2, heat: 4 },
        error: (state) => roomError(state, 'resistance'),
        apply: (state, { cell }) =>
          placeUnit(state, cell, { type: 'rebels', side: 'resistance', strength: 5 }),
      },
      option('share_loot', { funds: -6, unrest: 4, renown: 5 }),
    ],
  },
];
