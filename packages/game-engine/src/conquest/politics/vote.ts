import { turnsUntilElection } from '../elections.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestState } from '../types.js';
import { breakPacts } from './pacts.js';
import { presidentialContenders } from './race.js';
import { updatePolitics } from './state.js';
import type { ConquestBallot, PoliticsActionError } from './types.js';

/** Turns between election day and the card that answers the player's vote. */
const FOLLOW_UP_DELAY = 1;

/** Closing this turn holds the elections, so this is when the player votes. */
export function isVotingTurn(state: ConquestState): boolean {
  return !!state.politics && state.player.status === 'active' && turnsUntilElection(state) === 0;
}

/** True while the player still has to go to the polls this turn. */
export function mustVote(state: ConquestState): boolean {
  return isVotingTurn(state) && !state.isOver && state.politics!.vote === null;
}

export function voteError(state: ConquestState, ballot: ConquestBallot): PoliticsActionError | null {
  if (!isVotingTurn(state)) return 'no_vote';
  if (state.politics!.vote !== null) return 'already_voted';
  const onBallot = presidentialContenders(state).some(({ party }) => party === ballot);
  return ballot === 'blank' || onBallot ? null : 'bad_ballot';
}

/** True for a vote against the player's own candidate: their party's, an ally's or themself. */
function isBetrayal(state: ConquestState, ballot: ConquestBallot): boolean {
  const { party, allies } = state.player;
  if (ballot === 'blank' || !party || ballot === party || allies.includes(ballot)) return false;
  return presidentialContenders(state).some(
    (entry) => entry.isPlayer || entry.party === party || allies.includes(entry.party),
  );
}

/** Casts the vote. Allies who share a programme walk out if it goes against the common side. */
export function castVote(state: ConquestState, ballot: ConquestBallot): ConquestState {
  const voted = updatePolitics(state, { vote: ballot });
  return isBetrayal(state, ballot) ? breakPacts(voted, 'program', 'vote') : voted;
}

function followUpCard(before: ConquestState, after: ConquestState): string | null {
  const vote = before.politics?.vote;
  if (!vote) return null;
  if (isBetrayal(before, vote)) return 'vote_leaked';
  if (holdsPresidency(after)) return null;
  if (vote === 'blank') return 'vote_blank';
  return after.politics!.government?.party === vote ? 'vote_winner' : 'vote_loser';
}

/** The vote is counted: it leaves a card for later and the ballot box is empty again. */
export function closeVote(before: ConquestState, after: ConquestState): ConquestState {
  const cardId = followUpCard(before, after);
  const followUp = cardId ? { cardId, due: after.turn + FOLLOW_UP_DELAY } : null;
  return updatePolitics(after, { vote: null, followUp });
}
