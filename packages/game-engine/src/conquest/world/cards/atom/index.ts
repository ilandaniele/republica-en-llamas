import type { WorldCardDefinition } from '../types.js';
import { LABORATORY_CARDS } from './laboratory.js';
import { AFTERMATH_CARDS, SIREN_CARDS } from './sirens.js';

/** The cards of the bomb that the world deals on its own, without waiting for a quiet turn. */
export const ATOM_CARDS: readonly WorldCardDefinition[] = [
  ...SIREN_CARDS,
  ...AFTERMATH_CARDS,
  ...LABORATORY_CARDS,
];
