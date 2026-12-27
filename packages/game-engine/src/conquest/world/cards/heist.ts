import { applyEffect } from '../../effects.js';
import type { ConquestEventChoice } from '../../types.js';
import { nearestProvince } from '../grid.js';
import { roll } from '../hero.js';
import { imprison } from '../jail.js';
import { logWorld } from '../state.js';
import type { WorldOption } from './types.js';

/** Against the law: it pays, or it ends behind bars. */
export const heist = (
  id: string,
  { chance, prize, prison }: { chance: number; prize: ConquestEventChoice; prison: number },
): WorldOption => ({
  id,
  chance,
  prize,
  prison,
  apply: (state, { cell }) => {
    const [luck, rolled] = roll(state);
    if (luck >= chance) return imprison(rolled, prison);
    const province = nearestProvince(cell);
    return logWorld(applyEffect(rolled, province, prize), 'heist_done', { province });
  },
});
