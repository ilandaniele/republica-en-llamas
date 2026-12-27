import { holdsPresidency } from '../../../presidency.js';
import type { ConquestState } from '../../../types.js';
import { capitalCell, nearestProvince } from '../../grid.js';
import { leadsResistance } from '../../sides.js';
import { gangGround, shiftGrip } from '../../turf.js';
import { applyEffect } from '../../../effects.js';
import type { ConquestEventChoice } from '../../../types.js';
import { roll } from '../../hero.js';
import { option } from '../option.js';
import type { Moment, WorldOption } from '../types.js';

type Apply = NonNullable<WorldOption['apply']>;

const squeeze =
  (by: number): Apply =>
  (state, { cell }) =>
    shiftGrip(state, 'rebels', nearestProvince(cell), by);

/** Neighbours who stand together may win the corner back. */
const standUp = (
  id: string,
  chance: number,
  good: ConquestEventChoice,
  bad: ConquestEventChoice,
): WorldOption => ({
  id,
  chance,
  apply: (state, card) => {
    const [luck, rolled] = roll(state);
    const province = nearestProvince(card.cell);
    return luck < chance
      ? squeeze(-1)(applyEffect(rolled, province, good), card)
      : applyEffect(rolled, province, bad);
  },
});

const facingGang =
  (weight: number, from: number, who: (state: ConquestState) => boolean): Moment['arise'] =>
  (state) => {
    const ground = leadsResistance(state) ? null : gangGround(state);
    if (!ground || ground.grip < from || !who(state)) return null;
    return { weight, cell: capitalCell(ground.province) };
  };

const isNeighbour = ({ player }: ConquestState) => player.office === 'civilian';
const governsHere = (state: ConquestState) => !isNeighbour(state) && !holdsPresidency(state);

/** A gang that does not rule the neighbourhood, but lives in it, and off it. */
export const TURF_MOMENTS: readonly Moment[] = [
  {
    id: 'turf_shootout',
    arise: facingGang(4, 2, (state) => !holdsPresidency(state)),
    options: [
      option('shelter_the_kids', { renown: 6, security: -7 }),
      { ...option('call_the_police', { security: -3 }), sends: 'police' },
      option('stay_on_the_floor', { security: 2, unrest: 2 }),
    ],
  },
  {
    id: 'turf_shootout_president',
    arise: facingGang(4, 2, holdsPresidency),
    options: [
      {
        ...option('send_gendarmerie', { nation: { approval: 3, deficit: 1 } }, squeeze(-1)),
        sends: 'gendarmerie',
      },
      option('follow_the_money', { funds: -5, nation: { approval: 1, markets: -1 } }, squeeze(-2)),
      option('blame_the_governor', { unrest: 5, nation: { approval: -2 } }),
    ],
  },
  {
    id: 'turf_house_fee',
    arise: facingGang(3.5, 1, isNeighbour),
    options: [
      option('pay_the_fee', { funds: -5, security: 6 }),
      standUp('organise_the_block', 0.5, { renown: 9, security: -3 }, { security: -16, renown: 3 }),
      option('say_you_have_nothing', { security: -9 }),
    ],
  },
  {
    id: 'turf_corner',
    arise: facingGang(3, 1, isNeighbour),
    options: [
      standUp('find_him_a_job', 0.65, { funds: -4, renown: 7, unrest: -3 }, { funds: -4, security: -6 }),
      option('talk_to_his_mother', { renown: 3, security: -3 }),
      option('cross_the_street', { security: 2, renown: -1 }),
    ],
  },
  {
    id: 'turf_police_station',
    arise: facingGang(4, 1, governsHere),
    options: [
      option('clean_the_station', { renown: 7, security: -12 }, squeeze(-1)),
      option('move_the_chief', { unrest: 2, renown: -1 }),
      option('take_your_share', { funds: 16, renown: -5, heat: 10 }, squeeze(1)),
    ],
  },
];
