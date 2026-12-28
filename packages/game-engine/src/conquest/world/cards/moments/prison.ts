import { jailOf, openGate, RESPECT_TO_LEAD } from '../../jail.js';
import { foundGroup } from '../../group.js';
import { nearestProvince } from '../../grid.js';
import { goUnderground } from '../../hiding.js';
import { GATE_CARD, shiftJail } from '../../jail.js';
import { rivalName } from '../../rivals.js';
import { logWorld, placeUnit, roomError } from '../../state.js';
import { shiftGrip } from '../../turf.js';
import { applyEffect } from '../../../effects.js';
import type { ConquestEventChoice, ConquestState } from '../../../types.js';
import type { JailShift } from '../../types.js';
import { roll } from '../../hero.js';
import { option } from '../option.js';
import type { Moment, WorldCardDefinition, WorldOption } from '../types.js';

type Apply = NonNullable<WorldOption['apply']>;

const inside =
  (weight: number, holds: (state: ConquestState) => boolean = () => true): Moment['arise'] =>
  (state) =>
    jailOf(state) && holds(state) ? { weight, cell: state.world!.hero.cell } : null;
const respects = (from: number) => (state: ConquestState) => jailOf(state)!.respect >= from;
const leads = ({ world }: ConquestState) => !!world!.group;

/** An answer that shows what it does to the sentence and to the name inside. */
const serve = (id: string, jail: JailShift, effect?: ConquestEventChoice): WorldOption => ({
  ...option(id, effect),
  jail,
});

interface Side {
  effect?: ConquestEventChoice;
  jail?: JailShift;
}
/** What can go well or badly behind bars. */
const wager = (id: string, chance: number, good: Side, bad: Side): WorldOption => ({
  id,
  chance,
  apply: (state, { cell }) => {
    const [luck, rolled] = roll(state);
    const { effect = {}, jail = {} } = luck < chance ? good : bad;
    return shiftJail(applyEffect(rolled, nearestProvince(cell), effect), jail);
  },
});

const breakOut =
  (chance: number): Apply =>
  (state, { cell }) => {
    const [luck, rolled] = roll(state);
    const province = nearestProvince(cell);
    if (luck >= chance) return logWorld(shiftJail(rolled, { turns: 3 }), 'break_failed', { province });
    const free = applyEffect(goUnderground(openGate(rolled)), province, { heat: 45, renown: 4 });
    return logWorld(free, 'broke_out', { province });
  };

const startGang: Apply = (state) => {
  const { funds } = state.player;
  const founded = foundGroup(state, 'cartel', rivalName({ ...state, turn: state.turn + 1 }));
  return { ...founded, player: { ...founded.player, funds } };
};
const sendBand: Apply = (state, { cell }) =>
  placeUnit(state, cell, { type: 'rebels', side: 'resistance', strength: 8 });
const growOutside: Apply = (state, { cell }) => shiftGrip(state, 'resistance', nearestProvince(cell), 1);

/** Behind bars another story begins: serve it, run from it, or rule it. */
export const PRISON_MOMENTS: readonly Moment[] = (
  [
    {
      id: 'jail_first_night',
      arise: inside(9, (state) => !respects(12)(state)),
      options: [
        serve('keep_to_yourself', { respect: 3 }, { security: 4 }),
        serve('share_the_little', { respect: 9 }, { funds: -3 }),
        wager(
          'stand_up',
          0.5,
          { jail: { respect: 18 } },
          { jail: { respect: 5 }, effect: { security: -14 } },
        ),
      ],
    },
    {
      id: 'jail_yard',
      arise: inside(3),
      options: [
        serve('pay_the_yard', { respect: 4 }, { funds: -5, security: 5 }),
        wager('challenge_the_boss', 0.45, { jail: { respect: 22 } }, { effect: { security: -18 } }),
        serve('become_lookout', { respect: 7 }, { funds: 4, heat: 3 }),
      ],
    },
    {
      id: 'jail_visit',
      arise: inside(3),
      options: [
        option('say_you_are_fine', { security: 6, renown: 2 }),
        option('ask_for_money', { funds: 8, renown: -2 }),
        serve('send_a_message', { respect: 8 }, { heat: 4 }),
      ],
    },
    {
      id: 'jail_guard',
      arise: inside(3),
      options: [
        serve('buy_a_phone', { respect: 12 }, { funds: -7 }),
        serve('report_the_guard', { turns: -2, respect: -10 }, { security: -8 }),
        option('say_nothing', { security: 3 }),
      ],
    },
    {
      id: 'jail_school',
      arise: inside(3),
      options: [
        serve('finish_school', { turns: -2 }, { renown: 2 }),
        serve('teach_the_others', { turns: -1, respect: 8 }, { renown: 3 }),
        option('sell_the_books', { funds: 5, renown: -2 }),
      ],
    },
    {
      id: 'jail_judge',
      arise: inside(3),
      options: [
        serve('show_good_conduct', { turns: -2, respect: -4 }),
        wager(
          'pay_a_lawyer',
          0.65,
          { effect: { funds: -8 }, jail: { turns: -4 } },
          { effect: { funds: -8 } },
        ),
        serve('refuse_to_speak', { turns: 1, respect: 12 }),
      ],
    },
    {
      id: 'jail_riot',
      arise: inside(2.5),
      options: [
        serve('lead_the_riot', { turns: 3, respect: 24 }, { security: -8, renown: 5 }),
        serve('protect_a_guard', { turns: -4, respect: -14 }, { security: -6, renown: 4 }),
        option('hide_under_the_bed', { security: 2 }),
      ],
    },
    {
      id: 'jail_transfer',
      arise: inside(2.5),
      options: [
        { id: 'jump_from_the_van', chance: 0.34, apply: breakOut(0.34) },
        serve('accept_the_transfer', { respect: -6 }, { security: 6 }),
        serve('pay_to_stay', { respect: 6 }, { funds: -6 }),
      ],
    },
    {
      id: 'jail_plan',
      arise: inside(7, (state) => !leads(state) && respects(RESPECT_TO_LEAD)(state)),
      options: [
        option('start_the_cartel', { heat: 6 }, startGang),
        { id: 'dig_with_them', chance: 0.45, apply: breakOut(0.45) },
        serve('stay_out_of_it', { turns: -1, respect: -8 }, { renown: 2 }),
      ],
    },
    {
      id: 'jail_orders',
      arise: inside(6, leads),
      options: [
        option('charge_the_shops', { heat: 5 }, growOutside),
        {
          ...option('arm_a_band', { funds: -5, heat: 6 }, sendBand),
          error: (state) => roomError(state, 'resistance'),
        },
        serve('buy_the_block', { respect: 14 }, { funds: -8 }),
      ],
    },
    {
      id: 'jail_rival',
      arise: inside(4, (state) => leads(state) || respects(30)(state)),
      options: [
        wager('settle_it', 0.55, { jail: { respect: 20 } }, { effect: { security: -20 } }),
        serve('share_the_block', { respect: 4 }, { security: 6, funds: 3 }),
        serve('ask_for_protection', { turns: -1, respect: -18 }, { security: 10 }),
      ],
    },
  ] satisfies Moment[]
).map((moment) => ({ ...moment, isInside: true }));

/** The first card of the street. */
export const JAIL_GATE: WorldCardDefinition = {
  id: GATE_CARD,
  options: [
    option('start_over', { security: 6, renown: 2, heat: -10 }),
    option('call_old_friends', { funds: 12, heat: 9 }),
    option('tell_your_story', { renown: 7, unrest: 1 }),
  ],
};
