import { holdsPresidency } from '../../../presidency.js';
import type { ConquestEventChoice, ConquestState } from '../../../types.js';
import { foreignCityAt, isAbroad } from '../../grid.js';
import {
  ABROAD_MOVEMENTS,
  WARNED_AT,
  isBanned,
  joinMovement,
  lifeIn,
  nationHere,
  updateLife,
} from '../../abroad/state.js';
import type { AbroadLife, AbroadMovement, AbroadShift } from '../../types.js';
import { option } from '../option.js';
import type { Moment, WorldCardDefinition, WorldOption } from '../types.js';

/** An answer given in another country: what the player feels and what it does to their name there. */
const answer = (id: string, effect: ConquestEventChoice, abroad: AbroadShift, ties = 0): WorldOption => ({
  ...option(id, effect),
  abroad,
  ...(ties && { ties }),
});

type When = NonNullable<WorldCardDefinition['when']>;
const lifeHere = (state: ConquestState): AbroadLife => lifeIn(state, nationHere(state)!);
const inTown =
  (weight: number, holds: (state: ConquestState) => boolean = () => true): When =>
  (state, { cell }) =>
    foreignCityAt(cell) && holds(state) ? weight : 0;
const isMigrant = (state: ConquestState): boolean => !holdsPresidency(state);

/** People met in the country next door. */
export const ABROAD_ENCOUNTERS: readonly WorldCardDefinition[] = [
  {
    id: 'abroad_consulate',
    when: inTown(1),
    options: [
      answer('help_with_forms', { funds: -2, renown: 3 }, { fame: 4 }),
      answer('complain_aloud', { renown: 3 }, { fame: 2, attention: 4 }),
      option('wait_your_turn', { security: 2 }),
    ],
  },
  {
    id: 'abroad_football_bar',
    when: inTown(1.2, isMigrant),
    options: [
      answer('laugh_along', {}, { fame: 5 }),
      answer('defend_the_shirt', { security: -5 }, { fame: 8, attention: 3 }),
      answer('pay_a_round', { funds: -5 }, { fame: 9 }),
    ],
  },
  {
    id: 'abroad_border_workers',
    when: (state, { cell }) => (isAbroad(cell) && isMigrant(state) ? 1 : 0),
    options: [
      answer('share_the_mate', { security: 2 }, { fame: 4 }),
      answer('speak_up_for_them', { renown: 3 }, { fame: 7, attention: 9 }),
      answer('take_a_shift', { funds: 7 }, { attention: 4 }),
    ],
  },
  {
    id: 'abroad_radio',
    when: inTown(1.4, (state) => lifeHere(state).fame >= 10),
    options: [
      answer('tell_your_story', {}, { fame: 8 }),
      answer('criticise_the_mayor', {}, { fame: 12, militancy: 4, attention: 12 }),
      answer('greet_home', { renown: 5 }, { fame: 2 }),
    ],
  },
  {
    id: 'abroad_shopping_bags',
    when: (state, { cell }) => (isAbroad(cell) && isMigrant(state) ? 0.8 : 0),
    options: [
      answer('buy_to_resell', { funds: 8, heat: 5 }, { attention: 3 }),
      answer('help_load', { funds: 3 }, { fame: 2 }),
      answer('share_the_prices', { renown: 2 }, { fame: 3 }),
    ],
  },
  {
    id: 'abroad_asado',
    when: inTown(1),
    options: [
      answer('sing_with_them', { security: 4 }, { fame: 4 }),
      answer('organise_the_community', { funds: -4, renown: 4 }, { fame: 6, militancy: 4 }),
      option('ask_for_contacts', { funds: 7 }),
    ],
  },
  {
    id: 'abroad_student_march',
    when: inTown(1, isMigrant),
    options: [
      answer('march_in_front', { security: -4 }, { fame: 10, militancy: 6, attention: 14 }),
      answer('film_it', { renown: 2 }, { fame: 4 }),
      option('watch_from_the_kerb', { security: 2 }),
    ],
  },
  {
    id: 'abroad_boarding_house',
    when: inTown(1.2, (state) => isMigrant(state) && !lifeHere(state).isResident),
    options: [
      answer('rent_the_room', { funds: -5, security: 7 }, { fame: 3 }),
      answer('pay_with_repairs', { security: 3 }, { fame: 2, attention: 2 }),
      option('sleep_at_the_station', { security: -2, energy: -15 }),
    ],
  },
];

const living =
  (weight: number | ((life: AbroadLife) => number), holds: (life: AbroadLife) => boolean): Moment['arise'] =>
  (state) => {
    const nation = nationHere(state);
    if (!nation || !isMigrant(state)) return null;
    const life = lifeIn(state, nation);
    const cell = state.world!.hero.cell;
    return holds(life) ? { weight: typeof weight === 'number' ? weight : weight(life), cell, nation } : null;
  };

/** What living in another country brings on its own. */
export const ABROAD_MOMENTS: readonly Moment[] = [
  {
    id: 'abroad_papers',
    arise: living(
      ({ attention }) => 0.5 + attention / 25,
      ({ isResident }) => !isResident,
    ),
    options: [
      answer('show_and_explain', { funds: -2 }, { attention: -5 }),
      answer('pay_the_fine', { funds: -8 }, { attention: -18 }),
      answer('argue_with_them', { security: -3 }, { fame: 5, attention: 15 }),
    ],
  },
  {
    id: 'abroad_union_hall',
    arise: living(1.6, ({ movement }) => !!movement),
    options: [
      answer('speak_from_the_stage', {}, { fame: 6, militancy: 11, attention: 8 }),
      answer('listen_and_note', {}, { militancy: 6 }),
      answer('bring_food', { funds: -4 }, { fame: 3, militancy: 8 }),
    ],
  },
  {
    id: 'abroad_tv_debate',
    arise: living(1.6, ({ fame, movement }) => !!movement && fame >= 40),
    options: [
      answer('attack_hard', {}, { fame: 12, militancy: 4, attention: 14 }),
      answer('speak_for_both_countries', { renown: 3 }, { fame: 7 }, 3),
      answer('stay_calm', {}, { fame: 5, attention: -5 }),
    ],
  },
  {
    id: 'abroad_go_home',
    arise: living(6, ({ attention }) => attention >= WARNED_AT),
    options: [
      answer('lower_your_profile', {}, { fame: -6, attention: -25 }),
      answer('invite_the_block', { funds: -6 }, { fame: 4, attention: -12 }),
      answer('answer_back', { security: -5 }, { fame: 8, attention: 14 }),
    ],
  },
  {
    id: 'abroad_embassy_offer',
    arise: living(1, ({ fame }) => fame >= 30),
    options: [
      answer('take_the_envelope', { funds: 14, heat: 6 }, { fame: -10, attention: 10 }),
      answer('refuse_and_tell', { renown: 5 }, { fame: 6 }, -3),
      answer('be_a_bridge', {}, { fame: 2, attention: -6 }, 5),
    ],
  },
];

/** What each movement offers whoever comes from outside. */
const WELCOME: Record<AbroadMovement, WorldOption> = {
  left: answer('join_left', {}, { fame: 5, attention: 3 }),
  centre: answer('join_centre', {}, { fame: 3, attention: -3 }),
  right: answer('join_right', { funds: 5 }, { fame: 2 }),
};

const BAN_LIFTED = 6;

/** What the player brought about: a movement chosen, a seat won or a plane home. */
export const ABROAD_TURNING_POINTS: readonly WorldCardDefinition[] = [
  {
    id: 'abroad_join',
    options: [
      ...ABROAD_MOVEMENTS.map((movement): WorldOption => ({
        ...WELCOME[movement],
        apply: (state, { nation }) => joinMovement(movement)(state, nation!),
      })),
      option('keep_looking'),
    ],
  },
  {
    id: 'abroad_council_night',
    options: [
      answer('thank_the_neighbours', {}, { fame: 8 }),
      answer('speak_to_both_shores', { renown: 6 }, { fame: 2 }, 4),
      answer('promise_order', {}, { fame: 4, attention: -12 }),
    ],
  },
  {
    id: 'abroad_deported',
    options: [
      option('tell_the_press', { renown: 6 }),
      option('appeal_the_ban', { funds: -8 }, (state, { nation }) =>
        isBanned(state, nation!)
          ? updateLife(state, nation!, { bannedUntil: lifeIn(state, nation!).bannedUntil! - BAN_LIFTED })
          : state,
      ),
      option('start_again', { security: 5 }),
    ],
  },
];
