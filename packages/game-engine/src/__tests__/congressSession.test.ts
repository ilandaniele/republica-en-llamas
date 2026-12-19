import { describe, expect, it } from 'vitest';
import {
  CONSULTA_COST,
  CONSULTA_DEFEAT,
  LAW_CHOICE,
  OPPOSITION_LAW_CHOICE,
  VETO_OVERRIDE_COST,
  applyCongressOutcome,
  mergeEffects,
  resolveCongressSession,
  type CongressDecisions,
} from '../congressSession.js';
import { CHAMBERS, chamberBlocs, requiredVotes } from '../legislature.js';
import { drawNextCard, initGame } from '../gameLoop.js';
import { getCard } from '../events/index.js';
import { endTurn, replayRun, resolveTurn, type TurnDecision } from '../run.js';
import type { GameState } from '../types.js';

interface Setup {
  government?: number;
  opposition?: number;
  popularity?: number;
  stability?: number;
  seed?: number;
}

function stateWith({
  government = 240,
  opposition = 210,
  popularity = 50,
  stability = 50,
  seed = 42,
}: Setup = {}) {
  const state = initGame('normal', seed);
  return {
    ...state,
    political: { ...state.political, popularity, socialStability: stability },
    congress: {
      ...state.congress,
      governmentSeats: government,
      oppositionSeats: opposition,
      independentSeats: 538 - government - opposition,
      independentSupportBonus: 0,
    },
  } satisfies GameState;
}

const NONE: CongressDecisions = { actions: [], swingChoices: [] };
const law = (id: string) => getCard(id);
const blocOf = (outcome: ReturnType<typeof resolveCongressSession>, bloc: string) =>
  outcome.chambers[0]!.blocs.find((b) => b.bloc === bloc)!;

describe('chambers', () => {
  it('derives Diputados and Senado blocs from the seat shares', () => {
    for (const chamber of ['diputados', 'senado'] as const) {
      const blocs = chamberBlocs(
        { governmentSeats: 240, oppositionSeats: 210, independentSeats: 88 },
        chamber,
      );
      expect(Object.values(blocs).reduce((a, b) => a + b, 0)).toBe(CHAMBERS[chamber].seats);
      expect(blocs.government / CHAMBERS[chamber].seats).toBeCloseTo(240 / 538, 1);
    }
    expect(CHAMBERS.diputados).toEqual({ seats: 257, quorum: 129 });
    expect(CHAMBERS.senado).toEqual({ seats: 72, quorum: 37 });
  });

  it('computes simple, absolute and two-thirds thresholds', () => {
    expect(requiredVotes('simple', 'diputados', 240)).toBe(121);
    expect(requiredVotes('absolute', 'diputados', 200)).toBe(129);
    expect(requiredVotes('absolute', 'senado', 50)).toBe(37);
    expect(requiredVotes('twoThirds', 'senado', 69)).toBe(46);
    const outcome = resolveCongressSession(stateWith({ government: 330 }), law('law_001'), NONE);
    expect(outcome.majority).toBe('absolute');
    expect(outcome.chambers[0]!.required).toBe(129);
  });
});

describe('resolveCongressSession', () => {
  it('is deterministic for the same seed, state and decisions', () => {
    const decisions: CongressDecisions = { actions: ['radical', 'cadena'], swingChoices: [] };
    const first = resolveCongressSession(stateWith(), law('law_003'), decisions);
    expect(resolveCongressSession(stateWith(), law('law_003'), { ...decisions })).toEqual(first);
    expect(first.bonusVotes).toBeGreaterThanOrEqual(11);
    expect(first.bonusVotes).toBeLessThanOrEqual(19);
    expect(first.effects).toEqual({ popularityDelta: -5, mediaCredibilityDelta: -8 });
    expect(resolveCongressSession(stateWith({ seed: 7 }), law('law_003'), decisions)).not.toEqual(first);
  });

  it('votes in the origin chamber first and stops when it fails', () => {
    const passing = resolveCongressSession(
      stateWith({ government: 330, popularity: 70 }),
      law('law_003'),
      NONE,
    );
    expect(passing.chambers.map((c) => c.chamber)).toEqual(['diputados', 'senado']);
    expect(passing.status).toBe('passed');
    const senateFirst = resolveCongressSession(
      stateWith({ government: 330, popularity: 70 }),
      law('law_007'),
      NONE,
    );
    expect(senateFirst.chambers[0]!.chamber).toBe('senado');
    const failing = resolveCongressSession(stateWith({ government: 120 }), law('law_003'), NONE);
    expect(failing.chambers).toHaveLength(1);
    expect(failing.status).toBe('rejected');
    expect(failing.choiceIndex).toBe(LAW_CHOICE.rejected);
    expect(failing.responses).toEqual(['consulta']);
  });

  it('collapses the session without quorum when the opposition walks out', () => {
    const outcome = resolveCongressSession(
      stateWith({ government: 60, opposition: 400, popularity: 10, stability: 10 }),
      law('law_003'),
      NONE,
    );
    const diputados = outcome.chambers[0]!;
    expect(diputados.walkout).toBe('hardOpposition');
    expect(diputados.quorumReached).toBe(false);
    expect(diputados.present).toBeLessThan(CHAMBERS.diputados.quorum);
    expect(outcome.status).toBe('quorumFailed');
    expect(outcome.choiceIndex).toBe(LAW_CHOICE.rejected);
  });

  it('raises absences when popularity and stability collapse', () => {
    const calm = resolveCongressSession(stateWith({ popularity: 70, stability: 70 }), law('law_003'), NONE);
    const stressed = resolveCongressSession(stateWith({ popularity: 5, stability: 5 }), law('law_003'), NONE);
    expect(blocOf(stressed, 'government').absent).toBeGreaterThan(blocOf(calm, 'government').absent + 15);
  });

  it('makes the ruling bloc defect on unpopular, controversial laws when the president is weak', () => {
    const strong = resolveCongressSession(stateWith({ popularity: 70 }), law('law_005'), NONE);
    const weak = resolveCongressSession(stateWith({ popularity: 15 }), law('law_005'), NONE);
    const dissent = (outcome: typeof strong) => {
      const bloc = blocOf(outcome, 'government');
      return (bloc.no + bloc.abstain) / (bloc.seats - bloc.absent);
    };
    expect(dissent(weak)).toBeGreaterThan(dissent(strong) + 0.15);
    expect(blocOf(strong, 'softOpposition').yes).toBeGreaterThan(blocOf(weak, 'softOpposition').yes);
  });

  it('withdraws the bill with no vote and charges only the small political cost', () => {
    const state = stateWith();
    const card = law('law_003');
    const outcome = resolveCongressSession(state, card, { ...NONE, withdraw: true });
    expect(outcome.status).toBe('withdrawn');
    expect(outcome.chambers).toEqual([]);
    expect(outcome.choiceIndex).toBe(LAW_CHOICE.withdrawn);
    expect(card.choices[LAW_CHOICE.withdrawn]!.effects).toEqual({
      popularityDelta: -2,
      mediaCredibilityDelta: -3,
    });
    const after = resolveTurn(state, card, {
      kind: 'congress',
      cardId: card.id,
      decisions: { ...NONE, withdraw: true },
    });
    expect(after.choiceIndex).toBe(LAW_CHOICE.withdrawn);
    expect(after.state.congress.lawsPassedThisRun).toBe(state.congress.lawsPassedThisRun);
  });

  it('passes by decree only when the topic allows it', () => {
    const decree = resolveCongressSession(stateWith({ government: 60 }), law('law_001'), {
      actions: ['decreto'],
      swingChoices: [],
    });
    expect(decree.status).toBe('decree');
    expect(decree.choiceIndex).toBe(LAW_CHOICE.decree);
    expect(decree.effects).toEqual({
      stabilityDelta: -15,
      mediaCredibilityDelta: -12,
      emergencyDecreeDelta: 1,
    });
    expect(resolveCongressSession(stateWith(), law('law_008'), NONE).decreeAllowed).toBe(false);
    expect(() =>
      resolveCongressSession(stateWith(), law('law_008'), { actions: ['decreto'], swingChoices: [] }),
    ).toThrow('Decree not allowed');
  });

  it('offers swing legislators on a close vote and moves their votes', () => {
    const close = [180, 190, 200, 210, 220, 230, 240, 250, 260]
      .map((government) => stateWith({ government, opposition: 450 - government }))
      .find((state) => resolveCongressSession(state, law('law_003'), NONE).swingChamber !== null)!;
    const base = resolveCongressSession(close, law('law_003'), NONE);
    const lobbied = resolveCongressSession(close, law('law_003'), {
      actions: [],
      swingChoices: ['accept', 'accept', 'accept'],
    });
    expect(base.swingCandidates).toHaveLength(3);
    const chamberYes = (outcome: typeof base) =>
      outcome.chambers.find((c) => c.chamber === base.swingChamber)!.yes;
    expect(chamberYes(lobbied)).toBe(chamberYes(base) + 3);
  });

  it('lets the president veto an opposition law and Congress override it with two thirds', () => {
    const card = law('opp_law_001');
    const weak = stateWith({ popularity: 20 });
    const sanctioned = resolveCongressSession(weak, card, NONE);
    expect(sanctioned.approved).toBe(true);
    expect(sanctioned.responses).toEqual(['promulgate', 'veto']);
    expect(sanctioned.status).toBe('promulgated');
    expect(sanctioned.choiceIndex).toBe(OPPOSITION_LAW_CHOICE.enacted);

    const sustained = resolveCongressSession(weak, card, { ...NONE, response: 'veto' });
    expect(sustained.status).toBe('vetoSustained');
    expect(sustained.choiceIndex).toBe(OPPOSITION_LAW_CHOICE.vetoed);
    expect(sustained.override!.some((c) => !c.passed)).toBe(true);

    const cornered = stateWith({ government: 60, opposition: 400, popularity: 20 });
    const overridden = resolveCongressSession(cornered, card, { ...NONE, response: 'veto' });
    expect(overridden.status).toBe('vetoOverridden');
    expect(overridden.override!.every((c) => c.passed && c.majority === 'twoThirds')).toBe(true);
    expect(overridden.choiceIndex).toBe(OPPOSITION_LAW_CHOICE.enacted);
    expect(overridden.effects).toEqual(VETO_OVERRIDE_COST);

    const rejected = resolveCongressSession(stateWith({ government: 330, popularity: 70 }), card, NONE);
    expect(rejected.choiceIndex).toBe(OPPOSITION_LAW_CHOICE.rejected);
    expect(rejected.responses).toEqual([]);
  });

  it('rejects decisions that are not available for the law', () => {
    const state = stateWith();
    expect(() =>
      resolveCongressSession(state, law('law_003'), { actions: ['radical', 'radical'], swingChoices: [] }),
    ).toThrow();
    expect(() =>
      resolveCongressSession(state, law('law_003'), { actions: ['decreto', 'radical'], swingChoices: [] }),
    ).toThrow();
    expect(() =>
      resolveCongressSession(stateWith({ government: 330, popularity: 70 }), law('law_003'), {
        ...NONE,
        response: 'veto',
      }),
    ).toThrow('not available');
    expect(() => resolveCongressSession(state, law('opp_law_001'), { ...NONE, withdraw: true })).toThrow();
    expect(() =>
      resolveCongressSession(state, law('opp_law_001'), { actions: ['radical'], swingChoices: [] }),
    ).toThrow();
    expect(() =>
      resolveCongressSession(stateWith({ government: 60 }), law('law_003'), {
        actions: [],
        swingChoices: ['accept'],
      }),
    ).toThrow();
  });
});

describe('consulta popular', () => {
  const card = law('law_003');
  const failed = (popularity: number, seed: number) => stateWith({ government: 120, popularity, seed });

  it('charges stability and makes the win chance depend on popularity', () => {
    const popular = resolveCongressSession(failed(80, 42), card, { ...NONE, response: 'consulta' });
    const unpopular = resolveCongressSession(failed(20, 42), card, { ...NONE, response: 'consulta' });
    expect(popular.consulta!.winChance).toBeGreaterThan(0.9);
    expect(unpopular.consulta!.winChance).toBeLessThan(0.1);
    for (const outcome of [popular, unpopular]) {
      expect(outcome.choiceIndex).toBe(LAW_CHOICE.rejected);
      const expected = mergeEffects(CONSULTA_COST, outcome.consulta!.won ? {} : CONSULTA_DEFEAT);
      expect(outcome.effects).toEqual(expected);
      expect(outcome.consultaBonus !== null).toBe(outcome.consulta!.won);
    }
  });

  it('re-treats the law next turn with a vote bonus after a win', () => {
    const seed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find(
      (s) => resolveCongressSession(failed(80, s), card, { ...NONE, response: 'consulta' }).consulta!.won,
    )!;
    const state = failed(80, seed);
    const won = resolveCongressSession(state, card, { ...NONE, response: 'consulta' });
    const next = applyCongressOutcome(state, won);
    expect(next.congress.consultaBonus).toEqual({ lawId: card.id, votes: 15 });
    expect(drawNextCard(next).id).toBe(card.id);
    const retreated = resolveCongressSession(next, card, NONE);
    expect(retreated.bonusVotes).toBe(15);
    expect(applyCongressOutcome(next, retreated).congress.consultaBonus).toBeUndefined();
  });
});

describe('replays', () => {
  it('replays withdraw, consulta and veto decisions to the same final state', () => {
    const config = { seed: 99, difficulty: 'normal' as const };
    let state = initGame(config.difficulty, config.seed);
    const decisions: TurnDecision[] = [];
    let laws = 0;
    while (!state.isGameOver && decisions.length < 50) {
      const card = drawNextCard(state);
      let decision: TurnDecision = { kind: 'choice', cardId: card.id, choiceIndex: 0 };
      if (card.isLaw) {
        const plain = resolveCongressSession(state, card, NONE);
        const extra: Partial<CongressDecisions> =
          laws % 2 === 0 && plain.initiative === 'executive'
            ? { withdraw: true }
            : plain.responses.includes('veto')
              ? { response: 'veto' }
              : plain.responses.includes('consulta')
                ? { response: 'consulta' }
                : {};
        laws += 1;
        decision = { kind: 'congress', cardId: card.id, decisions: { ...NONE, ...extra } };
      }
      decisions.push(decision);
      state = endTurn(resolveTurn(state, card, decision).state);
    }
    expect(laws).toBeGreaterThan(2);
    expect(replayRun(config, decisions)).toEqual(state);
  });
});
