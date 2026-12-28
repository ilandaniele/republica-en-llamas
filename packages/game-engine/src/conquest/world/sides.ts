import { holdsPresidency } from '../presidency.js';
import type { ConquestState } from '../types.js';
import type { FieldUnit } from './types.js';

/** The player leads the resistance, in the open or still in hiding. */
export const leadsResistance = (state: ConquestState): boolean =>
  state.player.status === 'resistance' || !!state.world?.outlaw;

/** Whether an army fights for the player: the state's for a president, the resistance for its leader. */
export const leadsPlayerSide = (state: ConquestState, side: FieldUnit['side']): boolean =>
  side === 'resistance' ? leadsResistance(state) : side === 'state' && holdsPresidency(state);
