import type { ConquestOffice, ConquestState } from './types.js';

const GUARDED_OFFICES: readonly ConquestOffice[] = ['gobernador', 'presidente'];

/** Whether somebody looks after the player: guards of their own, or the ones an office brings. */
export const hasGuards = ({ player, world }: ConquestState): boolean =>
  !!world?.hasGuards || GUARDED_OFFICES.includes(player.office);

export const hireGuards = (state: ConquestState): ConquestState =>
  state.world ? { ...state, world: { ...state.world, hasGuards: true } } : state;
