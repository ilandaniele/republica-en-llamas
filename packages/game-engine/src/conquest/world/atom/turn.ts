import type { ConquestState } from '../../types.js';
import { runAlarm, runStandoff, runThreat } from './brink.js';
import { runFallout, runWinter } from './fallout.js';
import { spreadBomb } from './powers.js';
import { runProgramme } from './programme.js';
import { landMissile } from './strike.js';

/** In the order they happen: what was in the air lands, the ash falls, then everyone makes their move. */
const STEPS: readonly ((state: ConquestState) => ConquestState)[] = [
  landMissile,
  runFallout,
  runWinter,
  runProgramme,
  runAlarm,
  runStandoff,
  spreadBomb,
  runThreat,
];

/** A turn of the nuclear age; it stops where the player's story does. */
export const runAtom = (state: ConquestState): ConquestState =>
  STEPS.reduce((next, step) => (next.isOver ? next : step(next)), state);
