import { describe, expect, it } from 'vitest';
import {
  LAW_CONCESSIONS,
  applyConquestAction,
  conquestActionError,
  createConquestGame,
  en,
  endConquestTurn,
  es,
  getCard,
  isDebateCard,
  lawInitiative,
  lawSession,
  parseConquestMove,
  parseConquestSave,
  presidentialCard,
} from '../index.js';
import { drawNationalCard } from '../conquest/nationalCards.js';
import type { ConquestAction, ConquestState, GameState, LawDecision } from '../index.js';

const EXECUTIVE_BILL = 'session_law_001';

const president = (seed = 1) =>
  createConquestGame(seed, {
    playerName: 'Ana',
    home: '50',
    scenarioId: 'convertibilidad',
    startAs: 'president',
  });

const decide = (decision: LawDecision): ConquestAction => ({ type: 'presidential_decision', decision });

/** The first bill of a kind that waits for a president with some approval, over a few seeds. */
function withBill(
  initiative: 'executive' | 'opposition',
  matches: (game: ConquestState) => boolean = () => true,
  congress: Partial<GameState['congress']> = {},
): ConquestState {
  for (let seed = 1; seed <= 400; seed += 1) {
    const base = president(seed);
    const { game: opening } = base.presidency!;
    for (const turn of [4, 8, 11, 17, 21, 22, 23, 29]) {
      const national: GameState = { ...opening, turn, congress: { ...opening.congress, ...congress } };
      const cardId = drawNationalCard(national).id;
      const game = {
        ...base,
        presidency: { ...base.presidency!, game: national, cardId },
        pendingEvent: null,
      };
      const card = presidentialCard(game);
      if (card?.isLaw && lawInitiative(card) === initiative && matches(game)) return game;
    }
  }
  throw new Error(`No ${initiative} bill found`);
}

const session = (game: ConquestState, decision: LawDecision) =>
  lawSession(game.presidency!.game, presidentialCard(game)!, decision);

describe('a bill in a conquest presidency', () => {
  it('ends as the count said, and makes the news', () => {
    const game = withBill('executive');
    const outcome = session(game, { congress: 'vote' })!;
    const voted = applyConquestAction(game, decide({ congress: 'vote' }));
    expect(voted.presidency!.cardId).toBeNull();
    expect(voted.log.at(-1)).toEqual({
      turn: game.turn,
      kind: 'law',
      cardId: presidentialCard(game)!.id,
      status: outcome.status,
      yes: outcome.chambers.at(-1)!.yes,
      no: outcome.chambers.at(-1)!.no,
    });
  });

  it.each(LAW_CONCESSIONS)('%s: buys votes and has a price', (concession) => {
    const game = withBill('executive');
    const plain = session(game, { congress: 'vote' })!;
    const traded = session(game, { congress: 'vote', concession })!;
    expect(traded.chambers[0]!.yes).toBeGreaterThan(plain.chambers[0]!.yes);
    expect(Object.keys(traded.effects).length).toBeGreaterThan(0);
    const voted = applyConquestAction(game, decide({ congress: 'vote', concession }));
    expect(voted).not.toEqual(applyConquestAction(game, decide({ congress: 'vote' })));
  });

  it('can turn a lost vote around with one concession', () => {
    const game = withBill('executive', (state) => {
      const passes = (decision: LawDecision) => session(state, decision)!.approved;
      return !passes({ congress: 'vote' }) && passes({ congress: 'vote', concession: 'presupuesto' });
    });
    const voted = applyConquestAction(game, decide({ congress: 'vote', concession: 'presupuesto' }));
    expect(voted.log.at(-1)).toMatchObject({ kind: 'law', status: 'passed' });
  });

  it('can be withdrawn, but not after a concession', () => {
    const game = withBill('executive');
    expect(applyConquestAction(game, decide({ congress: 'withdraw' })).log.at(-1)).toMatchObject({
      status: 'withdrawn',
    });
    const both = decide({ congress: 'withdraw', concession: 'cadena' });
    expect(conquestActionError(game, both)).toBe('bad_decision');
    expect(conquestActionError(game, decide({ congress: 'vote', veto: true }))).toBe('bad_decision');
  });

  it('is vetoed when it comes from the opposition, not negotiated', () => {
    const game = withBill('opposition', (state) => session(state, { congress: 'vote' })!.approved, {
      governmentSeats: 120,
      oppositionSeats: 380,
      independentSeats: 72,
    });
    const vetoed = applyConquestAction(game, decide({ congress: 'vote', veto: true })).log.at(-1);
    expect(['vetoSustained', 'vetoOverridden']).toContain((vetoed as { status: string }).status);
    const promulgated = applyConquestAction(game, decide({ congress: 'vote' }));
    expect(promulgated.log.at(-1)).toMatchObject({ status: 'promulgated' });
    for (const decision of [{ congress: 'withdraw' }, { congress: 'vote', concession: 'radical' }] as const)
      expect(conquestActionError(game, decide(decision))).toBe('bad_decision');
  });

  it('only accepts known concessions from outside', () => {
    const parse = (decision: unknown) => parseConquestMove({ type: 'presidential_decision', decision });
    const traded = { congress: 'vote', concession: 'radical' };
    expect(parse({ ...traded, votes: 99 })).toEqual({ type: 'presidential_decision', decision: traded });
    expect(parse({ congress: 'vote', veto: true })).toEqual(decide({ congress: 'vote', veto: true }));
    for (const bad of [{ concession: 'decreto' }, { concession: 'gift' }, { concession: 1 }, { veto: 'yes' }])
      expect(parse({ congress: 'vote', ...bad })).toBeNull();
  });
});

describe('a long presidency', () => {
  const CLASSIC_RACE = [36, 37, 38, 39, 40];

  it('never meets the classic campaign, debates or election night', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const { game } = president(seed).presidency!;
      for (const turn of CLASSIC_RACE) {
        const { id } = drawNationalCard({ ...game, turn });
        expect(isDebateCard(id) || id.startsWith('pol_election_'), `${seed}/${turn}: ${id}`).toBe(false);
      }
    }
  });

  it('gets an ordinary card it can answer on each of those turns', () => {
    const base = president(3);
    for (const turn of CLASSIC_RACE) {
      const national = { ...base.presidency!.game, turn };
      const cardId = drawNationalCard(national).id;
      const game = {
        ...base,
        pendingEvent: null,
        presidency: { ...base.presidency!, game: national, cardId },
      };
      const card = presidentialCard(game)!;
      const answer: ConquestAction = card.isLaw
        ? decide({ congress: 'vote' })
        : { type: 'presidential_decision', decision: { choice: 0 } };
      const next = endConquestTurn(applyConquestAction(game, answer));
      expect(next.player.office).toBe('presidente');
      expect(next.presidency!.game.lameDuckMode).toBeFalsy();
    }
  });

  it('drops a classic debate that was waiting in an older game', () => {
    const base = president(3);
    const game = { ...base.presidency!.game, turn: 37 };
    const waiting = { ...base, presidency: { ...base.presidency!, game, cardId: 'pol_debate_1' } };
    expect(presidentialCard(waiting)).toBeNull();
    const { game: loaded } = parseConquestSave({ game: JSON.parse(JSON.stringify(waiting)), record: null })!;
    expect(presidentialCard(loaded)).not.toBeNull();
    expect(loaded.presidency!.cardId).not.toBe('pol_debate_1');
  });
});

describe('law texts', () => {
  it('has every string in both languages', () => {
    const statuses = [
      'passed',
      'rejected',
      'quorumFailed',
      'withdrawn',
      'promulgated',
      'vetoSustained',
      'vetoOverridden',
    ];
    const keys = [
      ...statuses.flatMap((status) => [`conquest.law.status.${status}`, `conquest.log.law.${status}`]),
      ...LAW_CONCESSIONS.flatMap((id) => [`congress.action.${id}.label`, `congress.action.${id}.cost`]),
      `event.${EXECUTIVE_BILL}.explain`,
    ];
    for (const key of keys) {
      expect(es[key], key).toBeTruthy();
      expect(en[key], key).toBeTruthy();
    }
    expect(getCard(EXECUTIVE_BILL).isLaw).toBe(true);
  });
});
