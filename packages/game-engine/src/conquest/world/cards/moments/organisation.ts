import { byText } from '../../../../utils.js';
import { holdsPresidency } from '../../../presidency.js';
import { provinceCrime } from '../../../crime.js';
import type { ConquestState } from '../../../types.js';
import { loseZone, nearestZone, raiseRival, zonesOf } from '../../group.js';
import { nearestProvince } from '../../grid.js';
import { nationsNow } from '../../nations.js';
import { leadsResistance } from '../../sides.js';
import { placeUnit, roomError, updateWorld } from '../../state.js';
import type { GroupKind } from '../../types.js';
import { gamble } from '../crises.js';
import { option } from '../option.js';
import type { Moment, Occasion, WorldOption } from '../types.js';

type Apply = NonNullable<WorldOption['apply']>;

/** Comes up while the player leads an organisation, of one kind or of any. */
const leading =
  (weight: number, kind?: GroupKind, more: (state: ConquestState) => Partial<Occasion> | null = () => ({})) =>
  (state: ConquestState): Occasion | null => {
    const { group, hero } = state.world!;
    if (!group || !leadsResistance(state) || (kind && group.kind !== kind)) return null;
    const about = more(state);
    return about && { weight, cell: hero.cell, ...about };
  };

const someZone = (state: ConquestState): Partial<Occasion> | null => {
  const zones = zonesOf(state, 'resistance');
  return zones.length ? { cell: zones[state.turn % zones.length]! } : null;
};
const someNation = (state: ConquestState): Partial<Occasion> => {
  const powers = nationsNow(state).filter(({ power }) => power >= 5);
  return { nation: powers[(state.turn * 7) % powers.length]!.id };
};

const giveUpZone: Apply = (state, { cell }) => loseZone(state, 'resistance', cell);
const newBand: Apply = (state, { cell }) =>
  placeUnit(state, cell, { type: 'rebels', side: 'resistance', strength: 7 });
const hasRoom: NonNullable<WorldOption['error']> = (state) => roomError(state, 'resistance');
const stash: Apply = (state) => updateWorld(state, { arms: Math.min(6, state.world!.arms + 2) });
const rises =
  (bands: number): Apply =>
  (state, { cell }) =>
    raiseRival(state, cell, bands);

const FIRST_RIVAL_TURN = 10;
const ROUGH = 45;

/** A place with a name in a dangerous province is where a rival organisation starts. */
function rivalGround(state: ConquestState): Occasion | null {
  if (state.world!.rival?.zones.length || state.turn < FIRST_RIVAL_TURN) return null;
  const rough = Object.keys(state.provinces)
    .filter((id) => id !== '02' && provinceCrime(state, id) >= ROUGH)
    .sort((a, b) => provinceCrime(state, b) - provinceCrime(state, a) || byText(a, b))[0];
  if (!rough) return null;
  const cell = nearestZone(state.world!.hero.cell);
  return { weight: 1.5, cell: nearestProvince(cell) === '02' ? state.world!.hero.cell : cell };
}

const facingRival =
  (weight: number, isPresident: boolean): Moment['arise'] =>
  (state) => {
    const zones = zonesOf(state, 'rebels');
    if (!zones.length || leadsResistance(state) || holdsPresidency(state) !== isPresident) return null;
    return { weight, cell: zones[state.turn % zones.length]! };
  };

/** Life at the head of an armed organisation, and in a country where another one grows. */
export const ORGANISATION_MOMENTS: readonly Moment[] = [
  {
    id: 'group_lieutenant',
    arise: leading(3, undefined, someZone),
    options: [
      option('pay_more', { funds: -9, security: 4 }),
      option('give_the_zone', { security: 6, heat: -4 }, giveUpZone),
      { id: 'replace_them', ...gamble(0.6, { funds: 6, renown: 3 }, { security: -16, heat: 8 }) },
    ],
  },
  {
    id: 'group_town_asks',
    arise: leading(3, undefined, someZone),
    options: [
      option('build_clinic', { funds: -12, support: 6, unrest: -6, renown: 5 }),
      option('give_food', { funds: -5, support: 2, unrest: -2 }),
      option('send_them_away', { renown: -6, unrest: 6 }),
    ],
  },
  {
    id: 'group_reporter',
    arise: leading(2.5),
    options: [
      option('give_interview', { renown: 8, heat: 10 }),
      option('let_her_write', { renown: -3, heat: 4 }),
      option('threaten_her', { renown: -12, heat: 16, unrest: 5 }),
    ],
  },
  {
    id: 'group_state_offer',
    arise: leading(2, undefined, someZone),
    options: [
      option('hand_over_zone', { heat: -24, unrest: -4 }, giveUpZone),
      option('buy_time', { heat: -6, renown: -2 }),
      { ...option('answer_with_arms', { heat: 14, renown: 6 }, newBand), error: hasRoom },
    ],
  },
  {
    id: 'cartel_judge',
    arise: leading(3, 'cartel'),
    options: [
      { id: 'send_envelope', ...gamble(0.7, { funds: -10, heat: -18 }, { funds: -10, heat: 14 }) },
      option('hire_lawyers', { funds: -7, heat: -7 }),
      option('do_nothing', { heat: 6 }),
    ],
  },
  {
    id: 'cartel_extradition',
    arise: leading(2, 'cartel', someNation),
    options: [
      option('move_at_night', { funds: -6, heat: -8, security: -3 }),
      option('pay_politicians', { funds: -14, heat: -18, nation: { approval: -2 } }),
      { ...option('defy_them', { renown: 6, heat: 14, nation: { markets: -2 } }), ties: -8 },
    ],
  },
  {
    id: 'cartel_lost_cargo',
    arise: leading(2.5, 'cartel'),
    options: [
      option('take_the_loss', { funds: -10 }),
      {
        id: 'steal_it_back',
        ...gamble(0.5, { funds: 14, heat: 12 }, { funds: -10, heat: 18, security: -8 }),
      },
      option('find_the_traitor', { security: 5, renown: -4, heat: 4 }),
    ],
  },
  {
    id: 'guerrilla_recruits',
    arise: leading(3, 'guerrilla'),
    options: [
      { ...option('train_them', { funds: -4, heat: 6 }, newBand), error: hasRoom },
      option('send_them_to_school', { renown: 7, support: 2 }),
      option('use_as_messengers', { security: 4, heat: -3, renown: -3 }),
    ],
  },
  {
    id: 'guerrilla_foreign_friend',
    arise: leading(2, 'guerrilla', someNation),
    options: [
      { ...option('accept_weapons', { heat: 10, renown: -3 }, stash), ties: 4 },
      option('ask_for_doctors', { support: 3, security: 6 }),
      { ...option('expose_them', { renown: 7, heat: -5 }), ties: -14 },
    ],
  },
  {
    id: 'rival_rises',
    arise: rivalGround,
    options: [
      { ...option('strike_early', { funds: -6, unrest: 3 }, rises(1)), sends: 'gendarmerie' },
      option('warn_the_town', { renown: 4, security: -4 }, rises(2)),
      option('look_away', { funds: 6, renown: -4 }, rises(3)),
    ],
  },
  {
    id: 'rival_tax',
    arise: facingRival(3, false),
    options: [
      option('pay_the_fee', { funds: -7, security: 5 }),
      { ...option('report_it', { renown: 6, security: -9 }), sends: 'police' },
      option('close_the_shop', { funds: -4, unrest: 4, renown: 2 }),
    ],
  },
  {
    id: 'rival_port',
    arise: facingRival(3, true),
    options: [
      { ...option('send_gendarmerie', { nation: { deficit: 1, approval: 2 } }), sends: 'gendarmerie' },
      { ...option('send_the_army', { unrest: 5, nation: { approval: 1, deficit: 2 } }), sends: 'infantry' },
      option('make_a_deal', { unrest: -5, heat: 6, nation: { approval: -4 } }),
    ],
  },
];
