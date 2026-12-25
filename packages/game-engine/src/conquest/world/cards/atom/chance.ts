import type { ConquestState } from '../../../types.js';
import { roll } from '../../hero.js';
import type { WorldOption } from '../types.js';

type Outcome = (state: ConquestState) => ConquestState;

const nothing: Outcome = (state) => state;

/** An answer whose end nobody knows: the button shows how likely the good one is. */
export const maybe = (
  chance: number,
  goesWell: Outcome,
  goesBadly: Outcome = nothing,
): Pick<WorldOption, 'chance' | 'apply'> => ({
  chance,
  apply: (state) => {
    const [luck, rolled] = roll(state);
    return luck < chance ? goesWell(rolled) : goesBadly(rolled);
  },
});
