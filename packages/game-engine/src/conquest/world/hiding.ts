import type { ConquestState } from '../types.js';
import { logWorld, updateWorld } from './state.js';

export const MAX_ARMS = 6;
export const gainArms = (state: ConquestState, amount: number): ConquestState =>
  updateWorld(state, { arms: Math.min(MAX_ARMS, state.world!.arms + amount) });

const HIDING = 'hiding';
const HIDING_REST = 8;
export const hidLately = ({ turn, world }: ConquestState): boolean =>
  turn - (world!.dealt[HIDING] ?? -HIDING_REST) < HIDING_REST;

/** What a new outlaw brings from home: enough for a first pair of bands. */
export const STARTING_ARMS = 2;

/** Whoever goes into hiding leaves the ballot, and cannot come and go every other day. */
export function goUnderground(state: ConquestState): ConquestState {
  const hidden = updateWorld(gainArms(state, STARTING_ARMS), {
    outlaw: true,
    dealt: { ...state.world!.dealt, [HIDING]: state.turn },
  });
  return logWorld({ ...hidden, player: { ...hidden.player, candidacy: null } }, 'went_underground');
}
