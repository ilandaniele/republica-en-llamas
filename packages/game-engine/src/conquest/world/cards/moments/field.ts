import type { ConquestState } from '../../../types.js';
import { commandsUnit } from '../../command.js';
import { cellDistance, CITIES } from '../../grid.js';
import { changeUnit, hurtUnit, unitsWithin } from '../../state.js';
import { MAX_STRENGTH, UNIT_PROFILES } from '../../units.js';
import type { FieldUnit } from '../../types.js';
import { gamble } from '../crises.js';
import { option } from '../option.js';
import type { Moment, WorldOption } from '../types.js';

type Apply = NonNullable<WorldOption['apply']>;

const isColumn = ({ type }: FieldUnit) => UNIT_PROFILES[type].domain === 'land';

/** Something that happens to one of the columns the player leads. */
const inColumn =
  (weight: number, test: (unit: FieldUnit, state: ConquestState) => boolean): Moment['arise'] =>
  (state) => {
    const column = state.world!.units.find(
      (unit) => isColumn(unit) && commandsUnit(state, unit) && test(unit, state),
    );
    return column ? { weight, cell: column.cell } : null;
  };

/** The column gains or loses people; it never disappears over a card. */
const muster =
  (change: number): Apply =>
  (state, { cell }) => {
    const column = unitsWithin(state, cell, 0).find((unit) => isColumn(unit) && commandsUnit(state, unit));
    if (!column) return state;
    if (change < 0) return hurtUnit(state, column.id, Math.min(-change, column.strength - 1));
    return changeUnit(state, column.id, { strength: Math.min(MAX_STRENGTH, column.strength + change) });
  };

const isFarFromTown = ({ cell }: FieldUnit) => CITIES.every((city) => cellDistance(city.cell, cell) > 3);
const hasJustWon = ({ log, turn }: ConquestState) =>
  log.some((entry) => entry.kind === 'world' && entry.news === 'clash_won' && entry.turn >= turn - 1);

/** Orders are given to people: hunger, fear and pride march with the column. */
export const FIELD_MOMENTS: readonly Moment[] = [
  {
    id: 'column_missing_names',
    arise: inColumn(3, ({ strength }) => strength <= 7),
    options: [
      option('go_after_them', { security: -3, renown: -1 }, muster(1)),
      option('talk_to_them', { funds: -4, renown: 3 }, muster(2)),
      option('let_them_go', { renown: 2 }, muster(-1)),
    ],
  },
  {
    id: 'column_no_supplies',
    arise: inColumn(3, isFarFromTown),
    options: [
      option('buy_from_farms', { funds: -6, support: 1 }, muster(1)),
      option('take_what_you_need', { unrest: 6, renown: -2 }, muster(1)),
      option('tighten_belts', undefined, muster(-1)),
    ],
  },
  {
    id: 'column_prisoners',
    arise: inColumn(6, (_unit, state) => hasJustWon(state)),
    options: [
      option('treat_them_well', { renown: 5, unrest: -4 }),
      { id: 'win_them_over', ...gamble(0.5, { renown: 3 }, { security: -8 }) },
      option('exchange_them', { renown: 2 }, muster(2)),
    ],
  },
  {
    id: 'column_brave_one',
    arise: inColumn(1.5, ({ strength }) => strength >= 5 && strength < MAX_STRENGTH),
    options: [
      option('promote', { security: 5 }, muster(1)),
      option('tell_the_press', { renown: 5, support: 1 }),
      option('give_leave', { unrest: -2, renown: 2 }, muster(-1)),
    ],
  },
];
