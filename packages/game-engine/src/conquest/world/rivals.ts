import type { ConquestState } from '../types.js';

const RIVAL_NAMES = ['Los del Vado', 'La Barcaza', 'Los Aparceros', 'El Remanso'];

/** The invented name of the organisation that appears this turn. */
export const rivalName = ({ turn }: ConquestState): string => RIVAL_NAMES[turn % RIVAL_NAMES.length]!;
