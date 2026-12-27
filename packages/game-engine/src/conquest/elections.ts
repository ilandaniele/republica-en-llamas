import {
  AI_PARTIES,
  ELECTION_SWING,
  NOMINATION_MARGIN,
  OFFICE_LADDER,
  RENOWN_REQUIRED,
  SEAT_THRESHOLD,
} from './constants.js';
import { presidentialAllies, raceBonus, rivalBonus } from './politics/backing.js';
import { electedGovernor } from './politics/governors.js';
import { candidateShare, nationalShare, rivalShare, rollBetween, stepRng } from './support.js';
import type { ConquestOffice, ConquestPartyId, ConquestState } from './types.js';

export interface ElectionOutcome {
  won: boolean;
  share: number;
  rival: number;
}

export function nextOffice(office: ConquestOffice): ConquestOffice | null {
  return OFFICE_LADDER[OFFICE_LADDER.indexOf(office) + 1] ?? null;
}

type ElectionCalendar = Pick<ConquestState, 'turn' | 'electionEvery' | 'electionsFrom'>;

export function isElectionTurn({ turn, electionEvery, electionsFrom = 0 }: ElectionCalendar): boolean {
  return turn % electionEvery === 0 && turn >= electionsFrom;
}

/** Turns left before the one whose close holds the elections; 0 when it is this one. */
export function turnsUntilElection({ turn, electionEvery, electionsFrom = 0 }: ElectionCalendar): number {
  const from = Math.max(turn + 1, electionsFrom);
  return Math.ceil(from / electionEvery) * electionEvery - turn - 1;
}

/** A party the player founded: the solo `player` slot, or an online slot replaced in the lobby. */
export function foundedOwnParty(state: ConquestState): boolean {
  const { party } = state.player;
  if (party === null || party === 'player') return party === 'player';
  const custom = state.customParties?.[party];
  return !!custom && !custom.isOpen;
}

/**
 * Inside an established party the player only carries its vote once well known;
 * a self-founded party is fully theirs while they lead it.
 */
export function nominationPull(state: ConquestState, office: ConquestOffice): number {
  if (foundedOwnParty(state) && (state.politics?.leads ?? true)) return 1;
  return Math.min(1, state.player.renown / (RENOWN_REQUIRED[office] + NOMINATION_MARGIN));
}

/** Weighted vote share across provinces still under state control. */
function nationalShares(
  state: ConquestState,
  party: ConquestPartyId,
  allies: readonly ConquestPartyId[],
  pull: number,
) {
  const share = nationalShare(state, (p) => candidateShare(p.support, party, allies, pull));
  const rivals = AI_PARTIES.filter((rival) => rival !== party && !allies.includes(rival));
  const rival = Math.max(
    0,
    ...rivals.map((id) => nationalShare(state, (p) => p.support[id]) + rivalBonus(state, id)),
  );
  return { share, rival };
}

/** Projected result before the election-day swing and the opposition's final push. */
export function projectElection(state: ConquestState, office: ConquestOffice): ElectionOutcome {
  const { party, allies, home } = state.player;
  if (!party) return { won: false, share: 0, rival: 0 };
  const pull = nominationPull(state, office);
  const { share: votes, rival } =
    office === 'presidente'
      ? nationalShares(state, party, presidentialAllies(state), pull)
      : {
          share: candidateShare(state.provinces[home]!.support, party, allies, pull),
          rival: rivalShare(state.provinces[home]!.support, party, allies),
        };
  const share = Math.min(100, votes + raceBonus(state, office));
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
      return [id, { ...p, governor: playerGoverns ? party : electedGovernor(state, p) }];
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
