import { CONQUEST_PARTIES } from './constants.js';

/** Small checks shared by the parsers of untrusted saves. */
const MAX_NAME = 64;

export const isOneOf = (options: readonly unknown[], value: unknown) => options.includes(value);
export const isName = (value: unknown) => typeof value === 'string' && value.length <= MAX_NAME;
export const isCount = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;
export const isParty = (value: unknown) => isOneOf(CONQUEST_PARTIES, value);
