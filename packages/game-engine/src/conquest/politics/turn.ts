import type { ConquestState } from '../types.js';
import { runGovernment } from './government.js';
import { collectDues } from './nominees.js';
import { payPacts } from './pacts.js';

/** One turn of national politics: the government governs, governors pay in and allies are paid. */
export function runPolitics(state: ConquestState): ConquestState {
  return state.politics ? payPacts(collectDues(runGovernment(state))) : state;
}
