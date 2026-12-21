import {
  AI_PARTIES,
  ELECTION_SWING,
  NOMINATION_MARGIN,
  OFFICE_LADDER,
  RENOWN_REQUIRED,
  SEAT_THRESHOLD,
} from './constants.js';
import { candidateShare, rivalShare, rollBetween, stepRng, supportLeader } from './support.js';
import type { ConquestOffice, ConquestPartyId, ConquestState } from './types.js';

export interface ElectionOutcome {
  won: boolean;
  share: number;
  rival: number;
}

export function nextOffice(office: ConquestOffice): ConquestOffice | null {
  return OFFICE_LADDER[OFFICE_LADDER.indexOf(office) + 1] ?? null;
}

export function isElectionTurn(state: Pick<ConquestState, 'turn' | 'electionEvery'>): boolean {
  return state.turn % state.electionEvery === 0;
}

export function turnsUntilElection(state: ConquestState): number {
  const remainder = state.turn % state.electionEvery;
  return remainder === 0 ? 0 : state.electionEvery - remainder;
}

/** A party the player founded: the solo `player` slot, or an online slot replaced in the lobby. */
export function foundedOwnParty(state: ConquestState): boolean {
  const { party } = state.player;
  return party === 'player' || (party !== null && !!state.customParties?.[party]);
}

/**
 * Inside an established party the player only carries its vote once well known;
 * a self-founded party is fully theirs from day one.
 */
export function nominationPull(state: ConquestState, office: ConquestOffice): number {
  if (foundedOwnParty(state)) return 1;
  return Math.min(1, state.player.renown / (RENOWN_REQUIRED[office] + NOMINATION_MARGIN));
}

/** Weighted vote share across provinces still under state control. */
function nationalShares(
  state: ConquestState,
  party: ConquestPartyId,
  allies: readonly ConquestPartyId[],
  pull: number,
) {
  const voting = Object.values(state.provinces).filter((p) => p.force === 'state');
  const totalWeight = voting.reduce((sum, p) => sum + p.weight, 0) || 1;
  const weighted = (value: (p: (typeof voting)[number]) => number) =>
    voting.reduce((sum, p) => sum + value(p) * p.weight, 0) / totalWeight;
  const share = weighted((p) => candidateShare(p.support, party, allies, pull));
  const rivals = AI_PARTIES.filter((rival) => rival !== party && !allies.includes(rival));
  const rival = Math.max(0, ...rivals.map((id) => weighted((p) => p.support[id])));
  return { share, rival };
}

/** Projected result before the election-day swing and the opposition's final push. */
export function projectElection(state: ConquestState, office: ConquestOffice): ElectionOutcome {
  const { party, allies, home } = state.player;
  if (!party) return { won: false, share: 0, rival: 0 };
  const pull = nominationPull(state, office);
  const { share, rival } =
    office === 'presidente'
      ? nationalShares(state, party, allies, pull)
      : {
          share: candidateShare(state.provinces[home]!.support, party, allies, pull),
          rival: rivalShare(state.provinces[home]!.support, party, allies),
        };
  const threshold = SEAT_THRESHOLD[office];
  const won = threshold !== undefined ? share >= threshold : share > rival;
  return { won, share: Math.round(share * 10) / 10, rival: Math.round(rival * 10) / 10 };
}

/** Election-day result for one candidate: the projection plus a seeded swing and the rivals' final push. */
export function contest(state: ConquestState, office: ConquestOffice): [ElectionOutcome, ConquestState] {
  const [rng, next] = stepRng(state);
  const projected = projectElection(state, office);
  const share = Math.max(
    0,
    projected.share + rollBetween(rng, -ELECTION_SWING[office], ELECTION_SWING[office]),
  );
  const rival = projected.rival + rollBetween(rng, 2, 6);
  const threshold = SEAT_THRESHOLD[office];
  const won = threshold !== undefined ? share >= threshold : share > rival;
  return [{ won, share, rival }, next];
}

function updateGovernors(state: ConquestState): ConquestState {
  const { party, office, home, status } = state.player;
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => {
      const playerGoverns = status === 'active' && party && office === 'gobernador' && id === home;
      return [id, { ...p, governor: playerGoverns ? party : supportLeader(p.support) }];
    }),
  );
  return { ...state, provinces };
}

/**
 * Election day: a candidacy for the next office is decided; otherwise the current office is
 * up for re-election. Losing a bid for a higher office also costs the seat held.
 */
export function holdElections(state: ConquestState): ConquestState {
  const { candidacy, office, status } = state.player;
  if (status !== 'active' || (!candidacy && office === 'civilian')) return updateGovernors(state);
  const contested = candidacy ?? office;
  const [outcome, next] = contest(state, contested);
  const newOffice = outcome.won ? contested : 'civilian';
  const kind = candidacy ? 'election' : 'reelection';
  return updateGovernors({
    ...next,
    player: { ...next.player, office: newOffice, candidacy: null },
    log: [...next.log, { turn: state.turn, kind, office: contested, ...outcome }],
  });
}
