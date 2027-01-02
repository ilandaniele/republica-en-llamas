import type { ConquestState } from '../../types.js';
import type { Act, ActId } from '../acts.js';
import { atomOf, isRuin, shiftAtom, updateAtom } from './state.js';

type AtomActId = Extract<ActId, 'march_for_peace' | 'dig_shelter' | 'take_iodine' | 'search_ruins'>;

const WORRIED = 25;

/** What a person can do about the bomb with their own hands. */
export const ATOM_ACTS: Record<AtomActId, Act> = {
  march_for_peace: {
    at: ['city'],
    effect: { renown: 4, support: 1 },
    error: (state) => (atomOf(state).alarm >= WORRIED ? null : 'calm_world'),
    apply: (state) => shiftAtom(state, { alarm: -3 }),
  },
  dig_shelter: {
    effect: { funds: -18, security: 4, energy: -12 },
    error: (state) => (atomOf(state).refuge === state.world!.hero.cell ? 'in_force' : null),
    suits: (state) => atomOf(state).alarm >= WORRIED || atomOf(state).used > 0,
    apply: (state, cell) => updateAtom(state, { refuge: cell }),
  },
  take_iodine: {
    at: ['city'],
    effect: { funds: -5 },
    error: (state) => (atomOf(state).dose > 0 ? null : 'healthy'),
    apply: (state) => shiftAtom(state, { dose: -25 }),
  },
  search_ruins: {
    at: ['city'],
    effect: { funds: 14, heat: 2, energy: -12 },
    error: (state: ConquestState) => (isRuin(state, state.world!.hero.cell) ? null : 'not_here'),
    apply: (state) => shiftAtom(state, { dose: 18 }),
  },
};
