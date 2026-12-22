import { countryStress } from '../economy.js';
import type { ConquestState } from '../types.js';
import { settleWear } from './mood.js';
import { settleNominees } from './nominees.js';
import { shakePacts } from './pacts.js';
import { settlePresidentialRace } from './race.js';
import { updatePolitics } from './state.js';
import { closeVote } from './vote.js';

function lostOwnRace(before: ConquestState, after: ConquestState): boolean {
  return after.log
    .slice(before.log.length)
    .some((entry) => (entry.kind === 'election' || entry.kind === 'reelection') && !entry.won);
}

/**
 * Everything election day decides besides the player's own seat: the presidency, the party's
 * governors, the allies after a defeat and what the player's vote will bring. Then the campaign ends.
 */
export function settleElectionDay(before: ConquestState, after: ConquestState): ConquestState {
  if (!before.politics) return after;
  const governed = settleWear(before, settleNominees(settlePresidentialRace(before, after)));
  const allied = lostOwnRace(before, after) ? shakePacts(governed) : governed;
  return updatePolitics(closeVote(before, allied), { momentum: 0, inherited: countryStress(after) });
}
