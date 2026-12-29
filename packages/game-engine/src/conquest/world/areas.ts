import { CONQUEST_PROVINCE_IDS } from '../constants.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestOffice, ConquestState } from '../types.js';
import { atomOf } from './atom/state.js';
import { commandsUnit, stateForcesUnder } from './command.js';
import { leadsResistance } from './sides.js';

/** Parts of the game that only matter once the player has the power to use them. */
export const AREAS = ['forces', 'science', 'nations', 'congress', 'rule', 'atom'] as const;
export type Area = (typeof AREAS)[number];

const LEGISLATES: readonly ConquestOffice[] = ['gobernador', 'diputado', 'senador', 'presidente'];
const ALARMED = 25;

const leadsForces = (state: ConquestState): boolean =>
  leadsResistance(state) ||
  CONQUEST_PROVINCE_IDS.some((id) => stateForcesUnder(state, id).length > 0) ||
  state.world!.units.some((unit) => commandsUnit(state, unit));

const RULES: Record<Area, (state: ConquestState) => boolean> = {
  forces: leadsForces,
  science: holdsPresidency,
  nations: (state) => holdsPresidency(state) || state.world!.wars.length > 0,
  congress: (state) =>
    holdsPresidency(state) || !!state.world!.chamber || LEGISLATES.includes(state.player.office),
  rule: holdsPresidency,
  atom: (state) => holdsPresidency(state) || atomOf(state).alarm >= ALARMED || atomOf(state).used > 0,
};

/** Whether the player's post, people or times give them a say in an area. */
export const hasSayIn = (state: ConquestState, area: Area): boolean => RULES[area](state);
