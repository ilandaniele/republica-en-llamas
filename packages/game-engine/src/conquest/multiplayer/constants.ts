import { CONQUEST_DEFAULTS } from '../constants.js';

export const MATCH_MIN_SEATS = 2;
export const MATCH_MAX_SEATS = 6;
export const MATCH_ACTIONS_PER_ROUND = CONQUEST_DEFAULTS.actionPoints;
export const MATCH_TURN_LIMITS = { min: 8, max: 40, default: 20 } as const;
/** Rounds missed in a row before a seat is treated as away and auto-passes without blocking others. */
export const MATCH_AFK_ROUNDS = 2;
/** Chance per round that an attack is attempted against an exposed office holder. */
export const MATCH_ATTACK_CHANCE = 0.2;
export const MATCH_LOG_LIMIT = 80;
