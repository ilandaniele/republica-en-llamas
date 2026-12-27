import type { ConquestState } from '../../../types.js';
import { placeUnit, roomError, updateWorld } from '../../state.js';
import { nationsNow, tenseNations } from '../../nations.js';
import { leadsResistance } from '../../sides.js';
import { gamble } from '../crises.js';
import { leads, option } from '../option.js';
import type { Moment, WorldOption } from '../types.js';

const MAX_ARMS = 6;

const inHiding =
  (weight: number, more: (state: ConquestState) => { nation?: string } = () => ({})): Moment['arise'] =>
  (state) =>
    leadsResistance(state) ? { weight, cell: state.world!.hero.cell, ...more(state) } : null;

const stash =
  (amount: number): NonNullable<WorldOption['apply']> =>
  (state) =>
    updateWorld(state, { arms: Math.min(MAX_ARMS, state.world!.arms + amount) });

/** Whoever quarrels with the government has a reason to help; otherwise, anyone who trades in it. */
const sponsor = (state: ConquestState) => {
  const nations = nationsNow(state);
  return { nation: tenseNations(state, 2)[0] ?? nations[(state.turn * 13) % nations.length]!.id };
};

/** Life outside the law: who talks, who falls and who asks to stop. */
export const UNDERGROUND_MOMENTS: readonly Moment[] = [
  {
    id: 'someone_talked',
    arise: inHiding(3),
    options: [
      option('move_everyone', { funds: -5, heat: -10 }),
      { id: 'feed_false_lead', ...gamble(0.6, { heat: -18, renown: 2 }, { heat: 12, security: -8 }) },
      option('forgive', { renown: 4, heat: 4 }),
    ],
  },
  {
    id: 'comrade_arrested',
    arise: inHiding(3),
    options: [
      leads(option('pay_lawyer', { funds: -8 }), 'comrade_free', 3),
      { id: 'break_them_out', ...gamble(0.45, { renown: 9, heat: 14 }, { security: -18, heat: 18 }) },
      option('march_for_them', { renown: 4, unrest: 5, heat: 4 }),
    ],
  },
  {
    id: 'nation_quiet_offer',
    arise: inHiding(2, sponsor),
    options: [
      option('take_crates', { heat: 10, renown: -2 }, stash(2)),
      { ...option('tell_the_press', { renown: 7, heat: -5 }), ties: -10 },
      option('refuse', { security: 2 }),
    ],
  },
  {
    id: 'mothers_ask_truce',
    arise: inHiding(2.5),
    options: [
      leads(option('accept_truce', { heat: -14, unrest: -6 }), 'truce_talks', 3),
      option('ask_for_time', { renown: 1 }),
      option('say_no', { renown: -3, unrest: 4, heat: 4 }),
    ],
  },
  {
    id: 'five_minutes_on_air',
    arise: inHiding(2.5),
    options: [
      option('call_to_streets', { unrest: 8, heat: 10, renown: 4 }),
      option('read_names', { renown: 7, heat: 4 }),
      option('play_a_song', { support: 3, unrest: -2 }),
    ],
  },
  {
    id: 'two_ways_forward',
    arise: inHiding(2),
    options: [
      {
        ...option('more_bands', { heat: 10, funds: -4 }, (state, { cell }) =>
          placeUnit(state, cell, { type: 'rebels', side: 'resistance', strength: 6 }),
        ),
        error: (state) => roomError(state, 'resistance'),
      },
      option('open_a_party', { heat: -10, support: 4, renown: 3 }),
      option('do_both', { renown: 2, heat: 4 }),
    ],
  },
];
