import { leadsResistance } from '../../sides.js';
import { holdsPresidency } from '../../../presidency.js';
import type { ConquestState } from '../../../types.js';
import { atomOf, updateAtom, winterOf } from '../../atom/state.js';
import { LAB_CELL } from '../../atom/programme.js';
import { capitalCell, cellDistance } from '../../grid.js';
import { hasTech } from '../../tech.js';
import type { Atom } from '../../types.js';
import { maybe } from '../atom/chance.js';
import { option } from '../option.js';
import type { Moment, Occasion } from '../types.js';

type Reason = (atom: Atom, state: ConquestState) => boolean;

/** Comes up where the player is, for anyone, while there is a reason. */
const anyone =
  (weight: number, reason: Reason): Moment['arise'] =>
  (state) =>
    reason(atomOf(state), state) ? { weight, cell: state.world!.hero.cell } : null;

const people = (weight: number, reason: Reason): Moment['arise'] =>
  anyone(weight, (atom, state) => !holdsPresidency(state) && !leadsResistance(state) && reason(atom, state));

const president =
  (weight: number, reason: Reason, cell?: (state: ConquestState) => number): Moment['arise'] =>
  (state): Occasion | null =>
    holdsPresidency(state) && reason(atomOf(state), state)
      ? { weight, cell: cell?.(state) ?? state.world!.hero.cell }
      : null;

const digHere = (state: ConquestState): ConquestState =>
  updateAtom(state, { refuge: state.world!.hero.cell });

/** How ordinary people live with the fear of the bomb. */
const FEAR: readonly Moment[] = [
  {
    id: 'atom_march',
    arise: people(3, ({ alarm }) => alarm >= 34),
    options: [
      { ...option('carry_the_banner', { renown: 6, support: 2 }), atom: { alarm: -3 } },
      { ...option('teach_the_drill', { renown: 3, security: 4 }), atom: { alarm: -1 } },
      option('keep_walking', { security: 1 }),
    ],
  },
  {
    id: 'atom_bunker_seller',
    arise: people(3, ({ alarm, refuge }) => alarm >= 40 && refuge === null),
    options: [
      option('buy_a_place', { funds: -16 }, digHere),
      { id: 'dig_your_own', effect: { funds: -7, security: -3 }, ...maybe(0.6, digHere) },
      option('laugh_it_off', { renown: 1 }),
    ],
  },
  {
    id: 'atom_empty_shelves',
    arise: people(3, ({ alarm }) => alarm >= 50),
    options: [
      option('share_what_you_have', { funds: -4, renown: 6, unrest: -3 }),
      option('queue_all_night', { funds: -3, security: 5 }),
      option('resell_the_cans', { funds: 9, renown: -6, heat: 4 }),
    ],
  },
  {
    id: 'atom_false_alarm',
    arise: anyone(2, ({ alarm }) => alarm >= 45),
    options: [
      { ...option('wait_five_minutes', { renown: 4 }), atom: { alarm: -4 } },
      { ...option('wake_everyone', { unrest: 6, security: 2 }), atom: { alarm: 3 } },
      option('hug_the_family', { security: 3 }),
    ],
  },
  {
    id: 'atom_scrap_capsule',
    isOnce: true,
    arise: people(1.2, (_atom, state) => hasTech(state, 'uranium_mining') || state.turn > 12),
    options: [
      option('call_the_experts', { renown: 5, unrest: -2 }),
      { ...option('sell_it_as_lead', { funds: 11, heat: 6 }), atom: { dose: 22 } },
      { ...option('bury_it', { security: -1 }), atom: { dose: 8 } },
    ],
  },
  {
    id: 'atom_lab_job',
    arise: people(3, ({ progress }) => progress !== null),
    options: [
      { ...option('take_the_job', { funds: 15 }), atom: { dose: 14 } },
      { ...option('call_a_journalist', { renown: 8, heat: 8 }), atom: { suspicion: 15 } },
      option('stay_where_you_are', { support: 1 }),
    ],
  },
];

/** The atom at home, for whoever governs. */
const POWER: readonly Moment[] = [
  {
    id: 'atom_uranium_town',
    isOnce: true,
    arise: president(
      3,
      (_atom, state) => hasTech(state, 'uranium_mining'),
      () => capitalCell('50'),
    ),
    options: [
      option('clean_water_first', { unrest: -8, nation: { deficit: 1 } }),
      option('dig_day_and_night', { unrest: 9, nation: { reserves: 2, dollar: -0.5 } }),
      option('let_them_vote', { funds: -3, unrest: -5, nation: { approval: 2 } }),
    ],
  },
  {
    id: 'atom_drill',
    isOnce: true,
    arise: president(3, (_atom, state) => hasTech(state, 'civil_defense')),
    options: [
      option('sirens_on_friday', { unrest: 2, nation: { approval: 2, deficit: 0.5 } }),
      option('only_the_schools', { nation: { approval: 1 } }),
      option('subway_as_shelter', { nation: { deficit: 1, approval: 3 } }),
    ],
  },
  {
    id: 'atom_refugee_ship',
    arise: anyone(3, ({ lost }) => lost.length > 0),
    options: [
      option('open_the_port', { renown: 6, unrest: 3, nation: { deficit: 1, approval: 2 } }),
      option('count_them_first', { unrest: 1, nation: { deficit: 0.5 } }),
      option('turn_it_away', { renown: -4, nation: { approval: -3 } }),
    ],
  },
];

/** Years without summer. */
const WINTER: readonly Moment[] = [
  {
    id: 'atom_january_frost',
    arise: anyone(5, (atom) => winterOf(atom) >= 1),
    options: [
      option('cover_the_fields', { funds: -5, unrest: -4, nation: { inflation: -1 } }),
      option('ration_bread', { unrest: 3, nation: { inflation: -2 } }),
      option('buy_before_it_rises', { funds: 7, unrest: 4, nation: { inflation: 1 } }),
    ],
  },
  {
    id: 'atom_soup_line',
    arise: people(5, (atom) => winterOf(atom) >= 2),
    options: [
      option('serve_the_soup', { funds: -4, renown: 8, unrest: -5 }),
      option('stand_in_line', { funds: 4, security: 2 }),
      option('break_the_warehouse', { funds: 12, heat: 14, unrest: 6 }),
    ],
  },
  {
    id: 'atom_last_harvest',
    arise: president(
      5,
      (atom) => winterOf(atom) >= 2,
      () => capitalCell('82'),
    ),
    options: [
      option('keep_it_here', { nation: { inflation: -3, unrest: -5, reserves: -2 } }),
      option('sell_it_dear', { nation: { reserves: 8, unrest: 6, approval: -5 } }),
      option('feed_the_neighbours', { renown: 6, nation: { approval: -1, reserves: -1 } }),
    ],
  },
  {
    id: 'atom_blue_sky',
    isOnce: true,
    arise: anyone(8, ({ bombs, soot }) => bombs >= 4 && soot < 15),
    options: [
      { ...option('plant_a_tree', { renown: 5, unrest: -6 }), atom: { alarm: -8 } },
      option('ring_the_bells', { unrest: -9, nation: { approval: 3 } }),
      option('write_the_names', { renown: 4, support: 2 }),
    ],
  },
];

const isNearLab = (state: ConquestState) => cellDistance(state.world!.hero.cell, LAB_CELL) <= 6;

/** The desert keeps a secret from whoever passes by. */
const DESERT: readonly Moment[] = [
  {
    id: 'atom_fence',
    arise: people(6, ({ progress }, state) => progress !== null && isNearLab(state)),
    options: [
      { ...option('take_a_picture', { renown: 7, heat: 10 }), atom: { suspicion: 18 } },
      { ...option('ask_the_guard', { funds: 3 }), atom: { dose: 4 } },
      option('turn_around', { security: 2 }),
    ],
  },
];

export const ATOMIC_MOMENTS: readonly Moment[] = [...FEAR, ...POWER, ...WINTER, ...DESERT];
