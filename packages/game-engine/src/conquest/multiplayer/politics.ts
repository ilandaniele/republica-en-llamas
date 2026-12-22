import { AI_PARTIES } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { countryStress } from '../economy.js';
import { voteWeight } from '../politics/backing.js';
import { settleNominees } from '../politics/nominees.js';
import { settleWear } from '../politics/mood.js';
import { shakePacts } from '../politics/pacts.js';
import { presidentialContenders, renewCandidates, rollRace } from '../politics/race.js';
import type { Contender } from '../politics/race.js';
import { leadingAiParty, logPolitics, updatePolitics } from '../politics/state.js';
import { castVote, closeVote, voteError } from '../politics/vote.js';
import type { AiGovernment, ConquestBallot, PoliticsActionError } from '../politics/types.js';
import type { ConquestPartyId, ConquestState } from '../types.js';
import type { Ballot } from './elections.js';
import { runsForPresidency } from './politicsView.js';
import { publishedMatch } from './privacy.js';
import { appendLog, findSeat, isSeatActive, presidentSeat } from './seats.js';
import type { ConquestMatch, ConquestVotes } from './types.js';
import { appendViewLog, bystanderView, playSeat, seatView } from './view.js';

/** Why a seat cannot cast this ballot, going by the poll its player sees, or null. */
export function seatVoteError(
  match: ConquestMatch,
  seatId: string,
  ballot: ConquestBallot,
): PoliticsActionError | null {
  const seat = findSeat(match, seatId);
  if (!seat || !isSeatActive(seat) || match.isOver) return 'no_vote';
  return voteError(seatView(publishedMatch(match), seatId), ballot);
}

/** Every valid ballot of an election round goes into the box; an invalid one is not cast. */
export function castMatchVotes(match: ConquestMatch, votes: ConquestVotes): ConquestMatch {
  return match.seats.reduce((next, { id }) => {
    const ballot = Object.hasOwn(votes, id) ? votes[id] : undefined;
    if (!ballot || seatVoteError(match, id, ballot)) return next;
    return playSeat(next, id, (view) => castVote(view, ballot));
  }, match);
}

/** Points the votes and party campaigns of every seat but one bring to each presidential candidate. */
function backingWithout(match: ConquestMatch, seatId?: string): Partial<Record<ConquestPartyId, number>> {
  const points: Partial<Record<ConquestPartyId, number>> = {};
  const add = (party: ConquestPartyId, value: number) => {
    points[party] = (points[party] ?? 0) + value;
  };
  for (const seat of match.seats) {
    if (seat.id === seatId || !seat.politics || !isSeatActive(seat)) continue;
    const { vote, momentum } = seat.politics;
    if (vote && vote !== 'blank') add(vote, voteWeight(seatView(match, seat.id)));
    add(seat.career.party, momentum / 2);
  }
  return points;
}

/** A seat's view on election day: its rivals' votes and campaigns count too. */
export function ballotView(match: ConquestMatch, seatId: string): ConquestState {
  return updatePolitics(seatView(match, seatId), { backing: backingWithout(match, seatId) });
}

/** The established party's candidate who wins when no player does, if there is any. */
function establishedWinner(
  voted: ConquestState,
  world: ConquestState,
  running: readonly AiPartyId[],
  ballots: readonly Ballot[],
): [Contender | null, ConquestState] {
  const contenders = presidentialContenders(voted).filter(
    ({ party }) => !running.includes(party as AiPartyId),
  );
  if (!contenders.length) return [null, world];
  if (!running.length) return rollRace(world, contenders);
  const beaten = ballots.filter(({ office }) => office === 'presidente').map(({ outcome }) => outcome.rival);
  return [{ ...contenders[0]!, share: Math.max(contenders[0]!.share, ...beaten) }, world];
}

/** Decides once, for every seat, who governs until the next election and who each party runs next. */
function settlePresidency(
  before: ConquestMatch,
  after: ConquestMatch,
  ballots: readonly Ballot[],
): ConquestMatch {
  const voted = updatePolitics(bystanderView(before), { backing: backingWithout(before) });
  const world: ConquestState = { ...bystanderView(after), log: [] };
  const running = before.seats.filter(runsForPresidency).map(({ career }) => career.party);
  const elected = presidentSeat(after);
  const [winner, counted] = elected ? [null, world] : establishedWinner(voted, world, running, ballots);
  const renewed = settleWear(voted, renewCandidates(counted, winner));
  const { wear, candidates } = renewed.politics!;
  const party = winner?.party as AiPartyId;
  const government = winner ? { party, name: winner.name } : elected ? null : after.politics!.government;
  const inherited = countryStress(world);
  const settled = {
    ...after,
    rngStep: renewed.rngStep,
    politics: { government, candidates, wear, inherited },
  };
  if (!winner) return settled;
  const told = logPolitics(world, { kind: 'presidential', party, name: winner.name, share: winner.share });
  return appendViewLog(settled, null, told.log);
}

/**
 * Everything election day decides besides the seats' own offices: the presidency, and for each seat its
 * named governors, the allies who leave after a defeat and what its vote will bring.
 */
export function settleMatchPolitics(
  before: ConquestMatch,
  after: ConquestMatch,
  ballots: readonly Ballot[],
): ConquestMatch {
  if (!after.politics) return after;
  const lost = new Set(ballots.filter(({ outcome }) => !outcome.won).map(({ seat }) => seat.id));
  const governed = settlePresidency(before, after, ballots);
  return governed.seats.reduce(
    (match, { id }) =>
      playSeat(match, id, (view) => {
        const nominated = settleNominees(view);
        const allied = lost.has(id) ? shakePacts(nominated) : nominated;
        return updatePolitics(closeVote(seatView(before, id), allied), { momentum: 0 });
      }),
    governed,
  );
}

/** The established party that governs when nobody was elected; never one a player just founded. */
export function interimGovernment({ provinces, politics, seats }: ConquestMatch): AiGovernment {
  const founded = seats.filter((seat) => seat.founded).map(({ career }) => career.party);
  const party = leadingAiParty({ provinces }, founded.length < AI_PARTIES.length ? founded : []);
  return { party, name: politics!.candidates[party] };
}

/** Clears the established government when a seat takes over, or seats an interim one when it falls. */
export function settleMatchGovernment(match: ConquestMatch): ConquestMatch {
  const { politics } = match;
  if (!politics) return match;
  if (presidentSeat(match))
    return politics.government ? { ...match, politics: { ...politics, government: null } } : match;
  if (politics.government) return match;
  const government = interimGovernment(match);
  return appendLog(
    { ...match, politics: { ...politics, government, inherited: countryStress(bystanderView(match)) } },
    {
      turn: match.turn,
      kind: 'solo',
      seat: null,
      entry: { turn: match.turn, kind: 'interim', ...government },
    },
  );
}
