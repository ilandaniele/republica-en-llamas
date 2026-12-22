import { pick, raiseUnrest, stateProvinces } from './cards.js';
import type { ConquestCard } from './cards.js';
import { BORDER_COUNTRIES } from './constants.js';
import { isTroubled } from './crisis.js';
import { muster } from './forces.js';
import { rollBetween, withProvince } from './support.js';
import type { ConquestState, NeighbourCountry } from './types.js';

/** The country across the border of a province, or null inland. */
export function neighbourCountry(province: string): NeighbourCountry | null {
  return BORDER_COUNTRIES[province] ?? null;
}

const borderProvince: ConquestCard['target'] = (state, rng) =>
  pick(
    stateProvinces(state, (_, id) => id in BORDER_COUNTRIES),
    rng,
  );

const MIN_INVADERS = 2;

/** A border held by gendarmes wears an incursion down before it takes the province. */
const crossBorder: ConquestCard['onDraw'] = (state, province, rng) => [
  withProvince(state, province, (p) => {
    const invaders = rollBetween(rng, 4, 6) - (p.units?.gendarmerie ?? 0);
    return { force: 'foreign', ...muster(p, Math.max(MIN_INVADERS, invaders), 'army') };
  }),
  undefined,
];

/** Leaders face the border themselves; everyone else hears of it less often, and only offline. */
function incursionWeight(state: ConquestState): number {
  const { status, office } = state.player;
  if (!state.warMode) return 0;
  if (status === 'active' && (office === 'gobernador' || office === 'presidente')) return 0.6;
  return state.economy ? 0.25 : 0;
}

/** How the neighbouring countries react once Argentina is at war or in deep crisis. */
export const NEIGHBOUR_CARDS: readonly ConquestCard[] = [
  {
    id: 'incursion',
    weight: incursionWeight,
    target: borderProvince,
    onDraw: crossBorder,
    choices: [
      { funds: -10, renown: 3 },
      { renown: 5, security: -5 },
    ],
  },
  {
    id: 'refugees',
    weight: (state) => (isTroubled(state) ? 0.7 : 0),
    target: borderProvince,
    onDraw: raiseUnrest(6),
    choices: [
      { funds: -12, renown: 4, unrest: -8 },
      { renown: -3, unrest: 3 },
    ],
  },
  {
    id: 'foreign_aid',
    weight: (state) => (isTroubled(state) ? 0.7 : 0),
    target: borderProvince,
    onDraw: raiseUnrest(-8),
    choices: [
      { funds: -6, renown: 4, support: 3 },
      { funds: 14, renown: -5, unrest: 6 },
    ],
  },
];
