import { AI_PARTIES, CONQUEST_PARTIES } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { projectElection } from '../elections.js';
import { holdsPresidency } from '../presidency.js';
import { nationalShare, rollBetween, stepRng } from '../support.js';
import type { ConquestPartyId, ConquestState } from '../types.js';
import { presidentialAllies, rivalBonus } from './backing.js';
import { partyFigure } from './figures.js';
import { seasonalMood } from './mood.js';
import { logPolitics, updatePolitics } from './state.js';

export interface Contender {
  party: ConquestPartyId;
  name: string;
  share: number;
  isPlayer: boolean;
}

export interface ElectionPoll {
  contenders: Contender[];
  undecided: number;
}

/** Parties with less than this share of the country behind them do not make it to the ballot. */
const BALLOT_THRESHOLD = 2;
const RACE_SWING = 5;
const POLL_ERROR = 3;
const POLL_SALT = 0x2545f491;

const tenths = (value: number) => Math.round(value * 10) / 10;

/** The player is on the presidential ballot: as a candidate, or defending the presidency. */
export function runsForPresident(state: ConquestState): boolean {
  const { status, candidacy, party } = state.player;
  return status === 'active' && !!party && (candidacy === 'presidente' || holdsPresidency(state));
}

/** An established party's share with its own candidate, plus what the player's side brings it. */
function partyShare(state: ConquestState, party: AiPartyId): number {
  const { party: own, allies } = state.player;
  const lent = own === 'player' && allies.includes(party);
  const campaign = own === party ? (state.politics?.momentum ?? 0) / 2 : 0;
  const votes = nationalShare(state, (p) => p.support[party] + (lent ? p.support.player / 2 : 0));
  return Math.max(0, tenths(votes + campaign + rivalBonus(state, party)));
}

/** Everyone on the next presidential ballot with their true share today, strongest first. */
export function presidentialContenders(state: ConquestState): Contender[] {
  const { politics, player } = state;
  if (!politics) return [];
  const running = runsForPresident(state);
  const backers = running ? [player.party, ...presidentialAllies(state)] : [];
  const standing = (party: AiPartyId) => nationalShare(state, (p) => p.support[party]) >= BALLOT_THRESHOLD;
  const rivals = AI_PARTIES.filter(
    (party) => !backers.includes(party) && politics.candidates[party] && standing(party),
  ).map((party) => ({
    party,
    name: politics.candidates[party],
    share: partyShare(state, party),
    isPlayer: false,
  }));
  const own = running
    ? [
        {
          party: player.party!,
          name: player.name,
          share: projectElection(state, 'presidente').share,
          isPlayer: true,
        },
      ]
    : [];
  return [...own, ...rivals].sort((a, b) => b.share - a.share);
}

type PartyPoints = Partial<Record<ConquestPartyId, number>>;

function pollErrors(state: ConquestState): PartyPoints {
  const [rng] = stepRng({ seed: state.seed ^ POLL_SALT, rngStep: state.turn });
  return Object.fromEntries(CONQUEST_PARTIES.map((party) => [party, (rng() * 2 - 1) * POLL_ERROR]));
}

/** The national mood with this turn's poll error already in it: all an online client is told of it. */
export function publishedSeason(state: ConquestState): PartyPoints {
  const errors = pollErrors(state);
  return Object.fromEntries(
    CONQUEST_PARTIES.map((party) => [party, tenths(seasonalMood(state, party) + errors[party]!)]),
  );
}

/** This turn's poll: the true shares behind a seeded error that only changes with the turn. */
export function electionPoll(state: ConquestState): ElectionPoll {
  const errors = state.politics?.season ? {} : pollErrors(state);
  const contenders = presidentialContenders(state)
    .map((entry) => ({
      ...entry,
      share: Math.max(1, Math.round(entry.share + (errors[entry.party] ?? 0))),
    }))
    .sort((a, b) => b.share - a.share);
  const decided = contenders.reduce((sum, { share }) => sum + share, 0);
  return { contenders, undecided: Math.max(0, 100 - decided) };
}

/** Losing parties look for a new face; the winner stands again next time. */
export function renewCandidates(state: ConquestState, winner: Contender | null): ConquestState {
  const [rng, next] = stepRng(state);
  const { candidates } = state.politics!;
  const renewed = Object.fromEntries(
    AI_PARTIES.map((party) => {
      const fresh = partyFigure(party, rng(), candidates[party]);
      return [party, winner?.party === party ? winner.name : fresh];
    }),
  ) as Record<AiPartyId, string>;
  return updatePolitics(next, { candidates: renewed });
}

/** The race among the established parties when the player is not on the ballot. */
export function rollRace(state: ConquestState, contenders: Contender[]): [Contender, ConquestState] {
  const [rng, next] = stepRng(state);
  const results = contenders.map((entry) => ({
    ...entry,
    share: tenths(Math.max(0, entry.share + rollBetween(rng, -RACE_SWING, RACE_SWING))),
  }));
  return [results.reduce((best, entry) => (entry.share > best.share ? entry : best)), next];
}

/** The rival who beat the player, with the share their own election already gave. */
function playerBeatenBy(after: ConquestState, contenders: Contender[]): Contender {
  const rival = contenders.find((entry) => !entry.isPlayer)!;
  const result = [...after.log]
    .reverse()
    .find((entry) => entry.kind === 'election' || entry.kind === 'reelection');
  return { ...rival, share: result?.kind === 'reelection' || result?.kind === 'election' ? result.rival : 0 };
}

/**
 * Decides who governs until the next election. `before` is the country as it voted and `after`
 * already has the player's own result: if they did not win, one of the other candidates always does.
 * With no province left to vote in, whoever governs stays.
 */
export function settlePresidentialRace(before: ConquestState, after: ConquestState): ConquestState {
  if (!after.politics) return after;
  if (holdsPresidency(after)) return renewCandidates(updatePolitics(after, { government: null }), null);
  const contenders = presidentialContenders(before);
  if (!contenders.some((entry) => !entry.isPlayer)) return after;
  const [winner, next] = runsForPresident(before)
    ? [playerBeatenBy(after, contenders), after]
    : rollRace(after, contenders);
  const { name, share } = winner;
  const party = winner.party as AiPartyId;
  const governed = updatePolitics(renewCandidates(next, winner), { government: { party, name } });
  return logPolitics(governed, { kind: 'presidential', party, name, share });
}
