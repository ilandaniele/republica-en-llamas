import { chairsSection } from '../../../elections.js';
import type { ConquestOffice, ConquestState } from '../../../types.js';
import { capitalCell } from '../../grid.js';
import { leadsResistance } from '../../sides.js';
import { gamble } from '../crises.js';
import { leads, option } from '../option.js';
import type { Moment } from '../types.js';

/** Whoever holds a seat gets its problems, at home, more the angrier the province is. */
const inOffice =
  (
    office: ConquestOffice,
    cell = (state: ConquestState) => capitalCell(state.player.home),
  ): Moment['arise'] =>
  (state) => {
    const { player, provinces } = state;
    if (player.office !== office || player.status !== 'active' || leadsResistance(state)) return null;
    return { weight: 2 + provinces[player.home]!.unrest / 50, cell: cell(state) };
  };
/** The local branch of the party has its own troubles, until an office brings bigger ones. */
const inSection: Moment['arise'] = (state) => {
  const occasion = inOffice('civilian')(state);
  return occasion && chairsSection(state) ? occasion : null;
};
const inCongress = () => capitalCell('02');

/** The daily trouble of each elected office. */
export const OFFICE_MOMENTS: readonly Moment[] = [
  {
    id: 'section_leaking_roof',
    arise: inSection,
    options: [
      option('raffle', { funds: 3, renown: 3 }),
      option('own_pocket', { funds: -5, support: 3, renown: 2 }),
      option('ask_the_mayor', { support: 1, renown: -1, security: 3 }),
    ],
  },
  {
    id: 'section_list_night',
    arise: inSection,
    options: [
      option('open_the_list', { renown: 5, support: 1 }),
      option('reward_loyal', { support: 3, renown: -1 }),
      option('sell_a_place', { funds: 12, support: -3, renown: -2 }),
    ],
  },
  {
    id: 'council_last_bus',
    arise: inOffice('concejal'),
    options: [
      option('ride_it', { renown: 5, support: 2 }),
      option('pay_subsidy', { funds: -6, support: 4, unrest: -3 }),
      option('side_with_company', { funds: 8, support: -3 }),
    ],
  },
  {
    id: 'council_empty_lot',
    arise: inOffice('concejal'),
    options: [
      option('vote_square', { support: 4, unrest: -3 }),
      option('vote_towers', { funds: 11, support: -2, unrest: 2 }),
      option('ask_neighbours', { renown: 5 }),
    ],
  },
  {
    id: 'mayor_blocked_stream',
    arise: inOffice('intendente'),
    options: [
      option('clean_it', { funds: -8, unrest: -5, support: 4 }),
      leads(option('patch_it', { funds: -2, support: 1 }), 'stream_overflows', 4),
      leads(option('leave_for_later', { unrest: 1 }), 'stream_overflows', 2),
    ],
  },
  {
    id: 'mayor_rubbish_strike',
    arise: inOffice('intendente'),
    options: [
      option('meet_drivers', { funds: -6, unrest: -6 }),
      option('grab_a_shovel', { renown: 7, security: -2 }),
      option('hire_others', { funds: -3, unrest: 5, renown: 1 }),
    ],
  },
  {
    id: 'governor_police_camp',
    arise: inOffice('gobernador'),
    options: [
      option('raise_wages', { funds: -12, unrest: -6, security: 8 }),
      { ...option('call_gendarmes', { unrest: 4, renown: 2 }), sends: 'gendarmerie' },
      option('sit_on_the_kerb', { renown: 6, unrest: -3, security: -6 }),
    ],
  },
  {
    id: 'governor_dry_river',
    arise: inOffice('gobernador'),
    options: [
      option('negotiate_quotas', { funds: -4, unrest: -5, renown: 3 }),
      option('go_to_court', { renown: 5, unrest: 2 }),
      option('open_the_gates', { support: 4, unrest: -7, renown: -2 }),
    ],
  },
  {
    id: 'deputy_envelope',
    arise: inOffice('diputado', inCongress),
    options: [
      leads(option('keep_it', { funds: 18, heat: 6 }), 'lobby_photo', 4),
      option('film_it', { renown: 8, security: -8 }),
      option('send_it_back', { security: 3 }),
    ],
  },
  {
    id: 'deputy_long_night',
    arise: inOffice('diputado', inCongress),
    options: [
      { id: 'speak_for_hours', ...gamble(0.55, { renown: 9, support: 3 }, { renown: -3, support: -1 }) },
      option('make_a_deal', { funds: -4, momentum: 1, renown: 2 }),
      option('go_home', { security: 4, renown: -1 }),
    ],
  },
  {
    id: 'senator_province_share',
    arise: inOffice('senador', inCongress),
    options: [
      option('trade_the_vote', { funds: 4, unrest: -6, renown: -2 }),
      option('hold_the_session', { renown: 7, support: 2, security: -3 }),
      option('share_with_neighbours', { support: 4, renown: 1 }),
    ],
  },
  {
    id: 'senator_tied_vote',
    arise: inOffice('senador', inCongress),
    options: [
      { id: 'vote_conscience', ...gamble(0.6, { renown: 8, support: 2 }, { renown: -3, security: -4 }) },
      option('leave_the_room', { security: 4, renown: -4 }),
      option('ask_for_works', { funds: 9, support: 2, heat: 3 }),
    ],
  },
];
