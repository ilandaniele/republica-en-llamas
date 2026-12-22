import { CONQUEST_DEFAULTS } from '../constants.js';

export const MATCH_MIN_SEATS = 2;
export const MATCH_MAX_SEATS = 6;
export const MATCH_ACTIONS_PER_ROUND = CONQUEST_DEFAULTS.actionPoints;
export const MATCH_TURN_LIMITS = { min: 8, max: 40, default: 20 } as const;
/** Rounds missed in a row before a seat is treated as away and auto-passes without blocking others. */
export const MATCH_AFK_ROUNDS = 2;
/** Chance per round that an attack is attempted against an exposed office holder. */
export const MATCH_ATTACK_CHANCE = 0.2;
export const MATCH_LOG_LIMIT = 120;
/** War rooms: points each election day for every province a seat's army holds beyond its home. */
export const MATCH_HOLD_POINTS = 3;
/** War rooms: extra defence roll for unheld state provinces against a seat's army. */
export const MATCH_GARRISON_BONUS = 1;
/** Extra defence roll of the loyal troops in the capital against a seat that rose in arms. */
export const MATCH_CAPITAL_BONUS = 2;
