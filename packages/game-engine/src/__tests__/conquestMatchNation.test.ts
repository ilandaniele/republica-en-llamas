import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  conquestPlanError,
  createConquestMatch,
  redactMatchFor,
  resolveConquestRound,
  seatView,
  seatVoteError,
} from '../index.js';
import type { ConquestMatch, ConquestMatchAction, ConquestMatchOptions, ConquestVotes } from '../index.js';
import { ECONOMIC_MEASURES } from '../conquest/measures.js';
import { electionPoll, presidentialContenders } from '../conquest/politics/race.js';
import { editProvince, editSeat, seat } from './matchEdits.js';

const HOMES = ['50', '70', '14', '82', '06', '90'];
const passes = (match: ConquestMatch) => Object.fromEntries(match.seats.map(({ id }) => [id, []]));

function newMatch(count: number, seed = 7, options: Partial<ConquestMatchOptions> = {}): ConquestMatch {
  const seats = AI_PARTIES.slice(0, count).map((party, index) => ({
    id: `s${index + 1}`,
    name: `Seat ${index + 1}`,
    home: HOMES[index]!,
    party,
  }));
  return createConquestMatch(seed, { seats, ...options });
}

/** A match whose first seat already governs, with its national government open. */
function governed(count: number, seed = 7): ConquestMatch {
  const match = editSeat(newMatch(count, seed), 's1', { office: 'presidente', security: 100, funds: 100 });
  return resolveConquestRound(match, passes(match));
}

const play = (match: ConquestMatch, plan: ConquestMatchAction[], votes: ConquestVotes = {}) =>
  resolveConquestRound(match, { ...passes(match), s1: plan }, {}, {}, votes);

const unrest = ({ provinces }: ConquestMatch) =>
  Object.fromEntries(Object.entries(provinces).map(([id, p]) => [id, p.unrest]));

describe('one country for every seat', () => {
  it('lives the same round whatever the number of players', () => {
    const [two, six] = [2, 6].map((count) => {
      const match = newMatch(count);
      return resolveConquestRound(match, passes(match));
    });
    expect(six!.economy).toEqual(two!.economy);
    expect(unrest(six!)).toEqual(unrest(two!));
  });

  it('charges a state of siege once, however many players live under it', () => {
    const [two, six] = [2, 6].map((count) => {
      const match = editProvince(governed(count), '10', { unrest: 90 });
      const next = play(match, [{ type: 'state_of_siege', active: true }]);
      expect(next.siege).toBe(true);
      return { before: match, next };
    });
    expect(two!.before.economy).toEqual(six!.before.economy);
    expect(six!.next.economy).toEqual(two!.next.economy);
    expect(unrest(six!.next)).toEqual(unrest(two!.next));
  });
});

describe('economic measures online', () => {
  it('belong to the seat that governs', () => {
    const match = governed(3);
    const rates = { type: 'economic_measure', measure: 'raise_rates' } as const;
    expect(conquestPlanError(match, 's1', [rates])).toBeNull();
    expect(conquestPlanError(match, 's2', [rates])?.error).toBe('not_president');
    expect(conquestPlanError(match, 's2', [{ type: 'state_of_siege', active: true }])?.error).toBe(
      'not_president',
    );
  });

  it('move everybody’s economy, once', () => {
    const [two, six] = [2, 6].map((count) => {
      const match = governed(count);
      const plain = play(match, []);
      const next = play(match, [{ type: 'economic_measure', measure: 'raise_rates' }]);
      const views = next.seats.map(({ id }) => seatView(next, id).economy);
      expect(new Set(views.map((view) => JSON.stringify(view))).size).toBe(1);
      return next.economy!.inflation - plain.economy!.inflation;
    });
    expect(six).toBeCloseTo(two!, 5);
    expect(six).toBeLessThan(0);
    expect(six).toBeGreaterThanOrEqual(2 * ECONOMIC_MEASURES.raise_rates.now.inflation!);
  });

  it('answer protests from any province a seat governs, and nowhere else', () => {
    const angry = editProvince(governed(3), HOMES[1]!, { unrest: 80 });
    const talk = { type: 'handle_protest', province: HOMES[1]!, method: 'negotiate' } as const;
    expect(conquestPlanError(angry, 's1', [talk])).toBeNull();
    expect(conquestPlanError(angry, 's3', [talk])).not.toBeNull();
    const next = play(angry, [talk]);
    expect(next.provinces[HOMES[1]!]!.unrest).toBeLessThan(play(angry, []).provinces[HOMES[1]!]!.unrest);
  });
});

describe('votes and polls online', () => {
  const onElectionDay = (count = 3, seed = 7) => ({ ...newMatch(count, seed), turn: 3 });

  it('lets a seat vote only on election rounds, for someone on the ballot', () => {
    expect(seatVoteError(newMatch(3), 's1', 'blank')).toBe('no_vote');
    const match = onElectionDay();
    expect(seatVoteError(match, 's1', 'blank')).toBeNull();
    expect(seatVoteError(match, 'nobody', 'blank')).toBe('no_vote');
    expect(seatVoteError(match, 's1', 'player')).toBe('bad_ballot');
    expect(seatVoteError(editSeat(match, 's1', { status: 'dead' }), 's1', 'blank')).toBe('no_vote');
  });

  it('drops a ballot nobody could cast', () => {
    const match = onElectionDay();
    expect(play(match, [], { s1: 'player', nobody: 'pj' })).toEqual(play(match, []));
    expect(play(newMatch(3), [], { s1: 'blank' })).toEqual(play(newMatch(3), []));
  });

  it('opens the box empty again and leaves the seat a card to answer for', () => {
    const next = play(onElectionDay(), [], { s1: 'blank' });
    expect(seat(next, 's1').politics).toMatchObject({ vote: null, followUp: { cardId: 'vote_blank' } });
    expect(seat(next, 's2').politics!.followUp).toBeNull();
  });

  it('names one president for the whole country', () => {
    const next = play(onElectionDay(4), []);
    const told = next.log.filter((entry) => entry.kind === 'solo' && entry.entry.kind === 'presidential');
    expect(told).toHaveLength(1);
    const governments = next.seats.map(({ id }) => seatView(next, id).politics!.government);
    expect(new Set(governments.map((entry) => JSON.stringify(entry))).size).toBe(1);
    expect(governments[0]).toEqual(next.politics!.government);
  });

  it('puts the player who runs on everybody’s ballot, under their own name', () => {
    const match = editSeat(onElectionDay(), 's2', { office: 'gobernador', candidacy: 'presidente' });
    const seen = presidentialContenders(seatView(match, 's1'));
    expect(seen.find(({ party }) => party === AI_PARTIES[1])).toMatchObject({ name: 'Seat 2' });
    expect(new Set(seen.map(({ party }) => party)).size).toBe(seen.length);
  });

  it('shows client and server the same poll, whose error the client cannot undo', () => {
    const match = onElectionDay();
    const visible = redactMatchFor(match, 's1');
    expect(redactMatchFor(visible, 's1')).toEqual(visible);
    expect(electionPoll(seatView(visible, 's1'))).toEqual(electionPoll(seatView(match, 's1')));
    const real = presidentialContenders(seatView(match, 's1'));
    expect(presidentialContenders(seatView(visible, 's1'))).not.toEqual(real);
    for (const { party } of real) expect(seatVoteError(visible, 's1', party)).toBeNull();
  });

  it('counts the rivals’ votes in a close race', () => {
    const race = (seed: number) => {
      const match = editSeat(onElectionDay(2, seed), 's2', { renown: 100 });
      return editSeat(match, 's1', { office: 'gobernador', candidacy: 'presidente', renown: 60 });
    };
    const outcome = (votes: ConquestVotes, seed: number) => {
      const match = race(seed);
      const ballot = play(match, [], votes).log.find(
        (entry) => entry.kind === 'election' && entry.seat === 's1' && entry.office === 'presidente',
      );
      return ballot?.kind === 'election' ? ballot.rival - ballot.share : 0;
    };
    const seeds = [1, 2, 3, 4, 5, 6];
    const against = (seed: number) => {
      return presidentialContenders(seatView(race(seed), 's2')).find(({ party }) => party !== AI_PARTIES[0])!
        .party;
    };
    const shifts = seeds.map((seed) => outcome({ s2: against(seed) }, seed) - outcome({}, seed));
    expect(Math.max(...shifts)).toBeGreaterThan(0);
    expect(Math.min(...shifts)).toBeGreaterThanOrEqual(0);
  });
});
