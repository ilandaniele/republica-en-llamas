import { describe, expect, it } from 'vitest';
import {
  CONQUEST_SCENARIOS,
  INCUMBENT_POINTS,
  OFFICE_POINTS,
  canPlayScenario,
  createConquestGame,
  createConquestMatch,
  defaultPresidentialDecision,
  leaveConquestMatch,
  parsePresidentialDecision,
  planPresidentialDecisionAi,
  presidencySummaries,
  redactMatchFor,
  resolveConquestRound,
  rivalHeadStart,
  scenarioDrawnParties,
  scenarioPresidentSeat,
  seatPresidentialCard,
  seatPresidentialError,
  seatView,
} from '../index.js';
import { runPresidentSimulation } from '../conquest/multiplayer/presidentSimulation.js';
import type { ConquestMatch, ConquestMatchOptions, ScenarioId } from '../index.js';

const SEATS: ConquestMatchOptions['seats'] = [
  { id: 's1', name: 'Uno', home: '50', party: 'pj' },
  { id: 's2', name: 'Dos', home: '70', party: 'ucr' },
];

const seat = (match: ConquestMatch, id: string) => match.seats.find((entry) => entry.id === id)!;

/** A match where s1 already sits in the Casa Rosada, after the round that opened its government. */
function withPresident(seed = 7): ConquestMatch {
  const match = createConquestMatch(seed, { seats: SEATS });
  const seats = match.seats.map((entry) =>
    entry.id === 's1' ? { ...entry, career: { ...entry.career, office: 'presidente' as const } } : entry,
  );
  return resolveConquestRound({ ...match, seats }, { s1: [], s2: [] });
}

describe('presidency online', () => {
  it('opens a national government with a pending classic card only for the president', () => {
    const match = withPresident();
    const president = seat(match, 's1');
    expect(president.presidency?.cardId).toBeTruthy();
    expect(seatPresidentialCard(match, 's1')?.id).toBe(president.presidency!.cardId);
    expect(seat(match, 's2').presidency ?? null).toBeNull();
    expect(seatPresidentialCard(match, 's2')).toBeNull();
    expect(seatPresidentialError(match, 's2', { choice: 0 })).toBe('no_presidency');
  });

  it('validates answers against the pending card', () => {
    const match = withPresident();
    const card = seatPresidentialCard(match, 's1')!;
    const valid = defaultPresidentialDecision(card);
    expect(seatPresidentialError(match, 's1', valid)).toBeNull();
    const wrong = card.isLaw ? { choice: 0 } : { congress: 'vote' as const };
    expect(seatPresidentialError(match, 's1', wrong)).toBe('bad_decision');
    if (!card.isLaw) expect(seatPresidentialError(match, 's1', { choice: 9 })).toBe('bad_decision');
  });

  it('applies the answer, advances the classic turn and draws the next card', () => {
    const match = withPresident();
    const before = seat(match, 's1').presidency!;
    const card = seatPresidentialCard(match, 's1')!;
    const next = resolveConquestRound(
      match,
      { s1: [], s2: [] },
      {},
      { s1: defaultPresidentialDecision(card) },
    );
    const after = seat(next, 's1').presidency!;
    expect(after.game.turn).toBe(before.game.turn + 1);
    expect(after.game.history.some((event) => event.cardId === card.id)).toBe(true);
    expect(after.cardId).toBeTruthy();
  });

  it('uses the default answer when the timer runs out', () => {
    const match = withPresident();
    const card = seatPresidentialCard(match, 's1')!;
    const timedOut = resolveConquestRound(match, { s1: [], s2: [] });
    const answered = resolveConquestRound(
      match,
      { s1: [], s2: [] },
      {},
      { s1: defaultPresidentialDecision(card) },
    );
    expect(timedOut).toEqual(answered);
  });

  it('ignores an invalid stored answer and falls back to the default', () => {
    const match = withPresident();
    const timedOut = resolveConquestRound(match, { s1: [], s2: [] });
    const bogus = resolveConquestRound(
      match,
      { s1: [], s2: [] },
      {},
      { s1: { choice: 9 }, s2: { choice: 0 } },
    );
    expect(bogus).toEqual(timedOut);
  });

  it('lets the caretaker AI answer for a president who left', () => {
    const left = leaveConquestMatch(withPresident(), 's1');
    const decision = planPresidentialDecisionAi(left, 's1');
    expect(decision).not.toBeNull();
    expect(seatPresidentialError(left, 's1', decision!)).toBeNull();
    const auto = resolveConquestRound(left, { s2: [] });
    expect(auto).toEqual(resolveConquestRound(left, { s2: [] }, {}, { s1: decision! }));
    expect(seat(auto, 's1').presidency!.game.turn).toBe(seat(left, 's1').presidency!.game.turn + 1);
  });

  it('drops the national government once the seat is out of office', () => {
    const match = withPresident();
    const seats = match.seats.map((entry) =>
      entry.id === 's1' ? { ...entry, career: { ...entry.career, office: 'civilian' as const } } : entry,
    );
    const next = resolveConquestRound({ ...match, seats }, { s1: [], s2: [] });
    expect(seat(next, 's1').presidency ?? null).toBeNull();
  });

  it('keeps the national government private to its owner', () => {
    const match = withPresident();
    const own = redactMatchFor(match, 's1');
    const rival = redactMatchFor(match, 's2');
    expect(own.seed).toBe(0);
    expect(seat(own, 's1').presidency!.game.seed).toBe(0);
    expect(seat(own, 's1').presidency!.game.id).toBe('');
    expect(seat(own, 's1').presidency!.cardId).toBe(seat(match, 's1').presidency!.cardId);
    expect(seat(rival, 's1').presidency).toBeNull();
    expect(JSON.stringify(rival)).not.toContain(String(seat(match, 's1').presidency!.game.seed));
    expect(seat(match, 's1').presidency!.game.seed).not.toBe(0);
  });

  it('publishes only a summary of each national government', () => {
    const match = withPresident();
    const summaries = presidencySummaries(match);
    expect(Object.keys(summaries)).toEqual(['s1']);
    expect(Object.keys(summaries.s1!).sort()).toEqual(['approval', 'inflation', 'since']);
  });

  it('parses untrusted answers from known fields only', () => {
    expect(parsePresidentialDecision({ choice: 1 })).toEqual({ choice: 1 });
    expect(parsePresidentialDecision({ congress: 'withdraw', extra: 1 })).toEqual({ congress: 'withdraw' });
    expect(parsePresidentialDecision({ choice: 1, congress: 'vote' })).toBeNull();
    expect(parsePresidentialDecision({ choice: -1 })).toBeNull();
    expect(parsePresidentialDecision({ choice: 1.5 })).toBeNull();
    expect(parsePresidentialDecision({ choice: 99 })).toBeNull();
    expect(parsePresidentialDecision({ congress: 'veto' })).toBeNull();
    expect(parsePresidentialDecision('vote')).toBeNull();
  });
});

describe('a seat as the historical president', () => {
  const ruled = (scenarioId: ScenarioId, options: Partial<ConquestMatchOptions> = {}) => {
    const role = scenarioPresidentSeat(scenarioId);
    const rival = role.party === 'ucr' ? 'pj' : 'ucr';
    return createConquestMatch(7, {
      seats: [
        { id: 's1', name: 'Uno', home: '70', party: rival },
        { id: 's2', name: 'Dos', ...role },
      ],
      scenarioId,
      president: 's2',
      ...options,
    });
  };

  it('starts like the solo legend mode in every era, with the others as civilians', () => {
    for (const scenarioId of Object.keys(CONQUEST_SCENARIOS) as ScenarioId[]) {
      const match = ruled(scenarioId);
      const solo = createConquestGame(7, { playerName: '', home: '02', scenarioId, startAs: 'president' });
      const { career, presidency } = seat(match, 's2');
      expect(career).toEqual({ ...solo.player, name: 'Dos' });
      expect(presidency).toEqual(solo.presidency);
      expect(seatPresidentialCard(match, 's2')).not.toBeNull();
      expect(seat(match, 's1').career.office).toBe('civilian');
      expect(match.politics!.government).toBeNull();
      expect(seatView(match, 's1').politics!.government).toEqual({ party: career.party, name: 'Dos' });
    }
  });

  it('plays rounds deterministically and holds the capital in a war room', () => {
    const match = ruled('malvinas_1982', { warMode: true });
    expect(match.war!.holders['02']).toBe('s2');
    const next = resolveConquestRound(match, { s1: [], s2: [] });
    expect(next.turn).toBe(2);
    expect(next).toEqual(resolveConquestRound(ruled('malvinas_1982', { warMode: true }), { s1: [], s2: [] }));
  });

  it('gives the others a head start and earns less from the office than a president who won it', () => {
    const match = ruled('convertibilidad', { events: true });
    const headStart = rivalHeadStart('convertibilidad', { events: true });
    expect(match.seats.map(({ score }) => score)).toEqual([headStart, 0]);
    expect(rivalHeadStart('convertibilidad', { warMode: true, events: false })).toBeGreaterThan(headStart);
    const idle = { s1: [], s2: [] };
    expect(seat(resolveConquestRound(match, idle), 's2').score).toBe(INCUMBENT_POINTS);

    const elected = {
      ...match,
      seats: match.seats.map((entry) => {
        const { incumbent: _incumbent, ...rest } = entry;
        return rest;
      }),
    };
    expect(seat(resolveConquestRound(elected, idle), 's2').score).toBeGreaterThanOrEqual(
      OFFICE_POINTS.presidente,
    );
  });

  it('leaves rooms without a sitting president as they were', () => {
    const match = createConquestMatch(7, { seats: SEATS, scenarioId: 'convertibilidad' });
    expect(match.seats.every(({ score, incumbent }) => score === 0 && incumbent === undefined)).toBe(true);
  });

  it('can be beaten: four bots win with it about as often as not', () => {
    for (const scenarioId of ['malvinas_1982', 'corrida_2018'] as const) {
      const { winRate } = runPresidentSimulation(60, scenarioId);
      expect(winRate, scenarioId).toBeGreaterThan(0.25);
      expect(winRate, scenarioId).toBeLessThan(0.65);
    }
  }, 30_000);

  it('needs an era and the governing party in the capital', () => {
    expect(() => createConquestMatch(7, { seats: SEATS, president: 's1' })).toThrow();
    const scenarioId = 'convertibilidad';
    expect(() => createConquestMatch(7, { seats: SEATS, scenarioId, president: 's1' })).toThrow();
    expect(() => ruled(scenarioId, { president: 's9' })).toThrow();
  });
});

describe('scenario starts online', () => {
  it('paints the era on the shared world and keeps every seat civilian', () => {
    const match = createConquestMatch(3, { seats: SEATS, scenarioId: 'convertibilidad', warMode: true });
    expect(match.scenarioId).toBe('convertibilidad');
    expect(seatView(match, 's1').scenarioId).toBe('convertibilidad');
    expect(match.seats.every((entry) => entry.career.office === 'civilian')).toBe(true);
    expect(match).not.toEqual(createConquestMatch(3, { seats: SEATS, warMode: true }));
    expect(resolveConquestRound(match, { s1: [], s2: [] }).turn).toBe(match.turn + 1);
  });

  it('rejects unknown scenarios and era-only party slots', () => {
    expect(() => createConquestMatch(3, { seats: SEATS, scenarioId: 'nope' as 'convertibilidad' })).toThrow(
      /Unknown scenario/,
    );
    expect(scenarioDrawnParties('malvinas_1982')).toEqual(['libertarios']);
    const junta = [SEATS[0]!, { ...SEATS[1]!, party: 'libertarios' as const }];
    expect(() => createConquestMatch(3, { seats: junta, scenarioId: 'malvinas_1982' })).toThrow(
      /unavailable/,
    );
    const match = createConquestMatch(3, { seats: SEATS, scenarioId: 'malvinas_1982' });
    expect(seatView(match, 's1').customParties?.libertarios?.name).toBe('Junta Militar');
  });

  it('needs the scenario entitlement', () => {
    expect(canPlayScenario('convertibilidad', [])).toBe(false);
    expect(canPlayScenario('convertibilidad', ['mode_historical'])).toBe(true);
    expect(canPlayScenario('convertibilidad', ['full_access'])).toBe(true);
  });
});
