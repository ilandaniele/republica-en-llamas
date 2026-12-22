import { describe, expect, it } from 'vitest';
import {
  CONGRESS_ACTIONS,
  CONSULTA_COST,
  CONSULTA_DEFEAT,
  CONSULTA_VOTE_BONUS,
  LAW_CHOICE,
  LEGISLATOR_BLOC,
  SWING_LEGISLATORS,
  SWING_LEGISLATOR_IDS,
  applyConquestAction,
  applyConquestMove,
  conquestActionError,
  conquestSetupRecord,
  consultaWinChance,
  createConquestGame,
  en,
  endConquestTurn,
  es,
  getCard,
  isTurnDecision,
  mergeEffects,
  newConquestRecord,
  parseConquestMove,
  parseConquestMoves,
  parseConquestSave,
  parsePresidentialDecision,
  presidentialCard,
  recordConquestMove,
  replayConquest,
  resolveCongressSession,
} from '../index.js';
import { drawNationalCard } from '../conquest/nationalCards.js';
import type { ConquestMove, ConquestOptions, ConquestState, GameState, LawDecision } from '../index.js';
import { decide, president, session, withBill } from './conquestBills.js';

const VOTE: LawDecision = { congress: 'vote' };
const DECREE: LawDecision = { congress: 'decree' };
const CONSULTA: LawDecision = { congress: 'vote', consulta: true };

const MINORITY = { governmentSeats: 120, oppositionSeats: 380, independentSeats: 72 };
/** A hair short of what an ordinary bill needs. */
const NEAR_MAJORITY = { governmentSeats: 280, oppositionSeats: 220, independentSeats: 72 };
/** Short enough to lose in the first chamber, close enough to win both with help. */
const WITHIN_REACH = { governmentSeats: 270, oppositionSeats: 230, independentSeats: 72 };
const MAJORITY = { governmentSeats: 380, oppositionSeats: 120, independentSeats: 72 };

const national = (game: ConquestState) => game.presidency!.game;
const isClose = (game: ConquestState) => session(game, VOTE)!.swingCandidates.length > 0;
const canBeRescued = (game: ConquestState) => {
  const { approved, swingCandidates } = session(game, VOTE)!;
  return !approved && !!session(game, { ...VOTE, bought: swingCandidates })?.approved;
};
const consultaIsWon = (won: boolean) => (game: ConquestState) =>
  session(game, CONSULTA)?.consulta?.won === won;

function withCard(id: string): ConquestState {
  const base = president();
  const consultaBonus = { lawId: id, votes: CONSULTA_VOTE_BONUS };
  const game: GameState = { ...national(base), congress: { ...national(base).congress, consultaBonus } };
  return { ...base, pendingEvent: null, presidency: { ...base.presidency!, game, cardId: id } };
}

describe('signing a bill as a decree', () => {
  it('makes it law without a vote, at the classic price', () => {
    const game = withBill('executive', () => true, MINORITY);
    const card = presidentialCard(game)!;
    const outcome = session(game, DECREE)!;
    expect(outcome).toMatchObject({ status: 'decree', chambers: [], choiceIndex: LAW_CHOICE.decree });
    expect(outcome.effects).toEqual(CONGRESS_ACTIONS.decreto.effects);
    const signed = applyConquestAction(game, decide(DECREE));
    const { stabilityDelta = 0, emergencyDecreeDelta = 0 } = mergeEffects(
      card.choices[LAW_CHOICE.decree]!.effects,
      outcome.effects,
    );
    expect(stabilityDelta).toBeLessThan(0);
    expect(national(signed).political.socialStability).toBeLessThan(national(game).political.socialStability);
    expect(national(signed).political.emergencyDecreesUsed).toBe(emergencyDecreeDelta);
    expect(signed.log.at(-1)).toMatchObject({ kind: 'law', cardId: card.id, status: 'decree' });
    expect(signed.presidency!.cardId).toBeNull();
  });

  it.each(['law_008', 'law_009'])('is forbidden for %s, on a matter no decree may touch', (id) => {
    const game = withCard(id);
    expect(presidentialCard(game)?.id).toBe(id);
    expect(session(game, DECREE)).toBeNull();
    expect(conquestActionError(game, decide(DECREE))).toBe('bad_decision');
    expect(applyConquestAction(game, decide(DECREE))).toBe(game);
  });

  it('cannot be used on a bill of the opposition or combined with a negotiation', () => {
    expect(conquestActionError(withBill('opposition'), decide(DECREE))).toBe('bad_decision');
    const game = withBill('executive');
    for (const extra of [
      { concession: 'radical' },
      { bought: ['paz'] },
      { consulta: true },
      { veto: true },
    ] as const)
      expect(conquestActionError(game, decide({ ...DECREE, ...extra } as LawDecision))).toBe('bad_decision');
  });
});

describe('buying undecided legislators', () => {
  it('brings the bloc of each one and charges only for those', () => {
    const game = withBill('executive', isClose);
    const plain = session(game, VOTE)!;
    const yes = (outcome: typeof plain) =>
      outcome.chambers.find(({ chamber }) => chamber === plain.swingChamber)!.yes;
    const bloc = LEGISLATOR_BLOC[plain.swingChamber!];
    expect(plain.swingCandidates).toHaveLength(3);
    for (const id of plain.swingCandidates) {
      const outcome = session(game, { ...VOTE, bought: [id] })!;
      expect(yes(outcome)).toBe(yes(plain) + bloc);
      expect(outcome.effects).toEqual(SWING_LEGISLATORS[id]);
    }
    const everyone = session(game, { ...VOTE, bought: plain.swingCandidates })!;
    expect(yes(everyone)).toBe(yes(plain) + 3 * bloc);
  });

  it('counts the bloc in the second chamber too', () => {
    const fallsAtTheOpening = (state: ConquestState) => session(state, VOTE)!.chambers.length === 1;
    const game = withBill(
      'executive',
      (state) => fallsAtTheOpening(state) && canBeRescued(state),
      WITHIN_REACH,
    );
    const plain = session(game, VOTE)!;
    const bought = session(game, { ...VOTE, bought: plain.swingCandidates })!;
    const [opening, review] = bought.chambers;
    const free = resolveCongressSession(national(game), presidentialCard(game)!, {
      actions: [],
      swingChoices: ['accept', 'accept', 'accept'],
      swingBloc: { ...LEGISLATOR_BLOC, [review!.chamber]: 0 },
    });
    expect(opening).toMatchObject({ chamber: plain.swingChamber, passed: true });
    expect(review!.yes).toBe(free.chambers[1]!.yes + 3 * LEGISLATOR_BLOC[review!.chamber]);
  });

  it('puts nobody up for sale when the bill already passes', () => {
    const game = withBill('executive', (state) => session(state, VOTE)!.approved, MAJORITY);
    expect(session(game, VOTE)!.swingCandidates).toEqual([]);
  });

  it('turns a narrow defeat into a law', () => {
    const game = withBill('executive', canBeRescued, NEAR_MAJORITY);
    const bought = session(game, VOTE)!.swingCandidates;
    const voted = applyConquestAction(game, decide({ ...VOTE, bought }));
    expect(voted.log.at(-1)).toMatchObject({ kind: 'law', status: 'passed' });
  });

  it('is refused when the vote is not close or the legislator is not for sale', () => {
    const lopsided = withBill('executive', (game) => !isClose(game));
    for (const id of SWING_LEGISLATOR_IDS)
      expect(conquestActionError(lopsided, decide({ ...VOTE, bought: [id] }))).toBe('bad_decision');
    const close = withBill('executive', isClose);
    const { swingCandidates } = session(close, VOTE)!;
    const loyal = SWING_LEGISLATOR_IDS.find((id) => !swingCandidates.includes(id))!;
    const twice = [swingCandidates[0]!, swingCandidates[0]!];
    for (const bought of [[], [loyal], twice])
      expect(conquestActionError(close, decide({ ...VOTE, bought }))).toBe('bad_decision');
  });

  it('never lets the classic run leave a legislator without an answer', () => {
    const decisions = { actions: [], swingChoices: ['skip'] };
    expect(isTurnDecision({ kind: 'congress', cardId: 'law_003', decisions })).toBe(false);
  });
});

describe('calling a popular consultation', () => {
  it('brings the bill back next turn with extra votes when it is won', () => {
    const game = withBill('executive', consultaIsWon(true), MINORITY);
    const card = presidentialCard(game)!;
    const outcome = session(game, CONSULTA)!;
    expect(outcome.effects).toEqual(CONSULTA_COST);
    expect(outcome.consulta!.winChance).toBe(consultaWinChance(national(game).political.popularity));
    const called = applyConquestAction(game, decide(CONSULTA));
    expect(called.log.at(-1)).toMatchObject({ kind: 'law', cardId: card.id, consulta: true });
    const next = { ...endConquestTurn(called), pendingEvent: null };
    expect(presidentialCard(next)?.id).toBe(card.id);
    expect(session(next, VOTE)!.bonusVotes).toBe(CONSULTA_VOTE_BONUS);
    expect(national(applyConquestAction(next, decide(VOTE))).congress.consultaBonus).toBeUndefined();
  });

  it('costs approval too when it is lost, and the bill does not return', () => {
    const game = withBill('executive', consultaIsWon(false), MINORITY);
    expect(session(game, CONSULTA)!.effects).toEqual(mergeEffects(CONSULTA_COST, CONSULTA_DEFEAT));
    const called = applyConquestAction(game, decide(CONSULTA));
    expect(called.log.at(-1)).toMatchObject({ kind: 'law', consulta: false });
    expect(national(called).congress.consultaBonus).toBeUndefined();
  });

  it('needs a lost vote on a bill of the government', () => {
    const passing = withBill('executive', (game) => session(game, VOTE)!.approved, MAJORITY);
    expect(conquestActionError(passing, decide(CONSULTA))).toBe('bad_decision');
    expect(conquestActionError(withBill('opposition'), decide(CONSULTA))).toBe('bad_decision');
    const withdrawn: LawDecision = { congress: 'withdraw', consulta: true };
    expect(conquestActionError(withBill('executive'), decide(withdrawn))).toBe('bad_decision');
  });

  it('returns the bill even on the turns of the classic campaign and election', () => {
    const game = national(withCard('law_003'));
    for (const turn of [36, 37, 38, 39, 40]) expect(drawNationalCard({ ...game, turn }).id).toBe('law_003');
  });
});

describe('law tools as recorded moves', () => {
  const MENEM: ConquestOptions = {
    playerName: '',
    home: '14',
    scenarioId: 'convertibilidad',
    startAs: 'president',
  };
  const TOOLS: Record<string, (game: ConquestState) => LawDecision> = {
    decree: () => DECREE,
    bought: (game) => ({ ...VOTE, bought: session(game, VOTE)!.swingCandidates.slice(0, 2) }),
    consulta: () => CONSULTA,
  };

  function answer(game: ConquestState, tool: (game: ConquestState) => LawDecision): ConquestMove {
    if (game.pendingEvent) return { type: 'resolve_event', choice: 1 };
    const card = presidentialCard(game);
    if (!card) return { type: 'end_turn' };
    if (!card.isLaw) return { type: 'presidential_decision', decision: { choice: 0 } };
    const move = decide(tool(game)) as ConquestMove;
    return applyConquestMove(game, move) === game ? (decide(VOTE) as ConquestMove) : move;
  }

  function play(seed: number, tool: (game: ConquestState) => LawDecision) {
    let game = createConquestGame(seed, MENEM);
    let record = newConquestRecord(MENEM);
    while (!game.isOver) {
      const planned = answer(game, tool);
      const isRefused = applyConquestMove(game, planned) === game;
      const move: ConquestMove = isRefused ? { type: 'resolve_event', choice: 0 } : planned;
      game = applyConquestMove(game, move);
      record = recordConquestMove(record, move)!;
    }
    return { game, record };
  }

  const usesTool = (tool: string) => (move: ConquestMove) =>
    move.type === 'presidential_decision' &&
    (tool in move.decision || ('congress' in move.decision && move.decision.congress === tool));

  it.each(Object.keys(TOOLS))('%s: replays to the same end from the moves alone', (tool) => {
    let used = 0;
    for (let seed = 1; seed <= 30; seed += 1) {
      const { game, record } = play(seed, TOOLS[tool]!);
      used += record.moves.filter(usesTool(tool)).length;
      const moves = parseConquestMoves(JSON.parse(JSON.stringify(record.moves)))!;
      const replayed = replayConquest(seed, conquestSetupRecord(MENEM), moves).game;
      expect(replayed).toEqual(game);
      expect(parseConquestSave(JSON.parse(JSON.stringify({ game, record })))).toEqual({ game, record });
    }
    expect(used).toBeGreaterThan(0);
  });

  it('are rebuilt from known fields only', () => {
    const parse = (decision: unknown) => parseConquestMove({ type: 'presidential_decision', decision });
    const bought = { ...VOTE, concession: 'cadena', bought: ['paz', 'rios'], consulta: true } as const;
    for (const decision of [DECREE, CONSULTA, bought])
      expect(parse({ ...decision, votes: 99 })).toEqual(decide(decision as unknown as LawDecision));
    for (const bad of [
      { consulta: 'yes' },
      { consulta: false },
      { bought: [] },
      { bought: 'paz' },
      { bought: ['toString'] },
      { bought: ['paz', 1] },
      { bought: ['paz', 'rios', 'medina', 'torres'] },
      { congress: 'dnu' },
      { choice: 0 },
    ])
      expect(parse({ ...VOTE, ...bad }), JSON.stringify(bad)).toBeNull();
  });

  it('are refused online, where the seed behind the count is secret', () => {
    for (const decision of [DECREE, CONSULTA, { ...VOTE, bought: ['paz'] }])
      expect(parsePresidentialDecision(decision)).toBeNull();
    expect(parsePresidentialDecision(VOTE)).toEqual(VOTE);
  });
});

describe('law tool texts', () => {
  it('has every string in both languages', () => {
    const keys = [
      ...['open', 'title', 'hint', 'signed', 'cancel', 'confirm'].map((key) => `conquest.law.decree.${key}`),
      ...['title', 'chance', 'won', 'cost', 'defeat', 'call'].map((key) => `conquest.law.consulta.${key}`),
      ...['decree', 'consultaWon', 'consultaLost'].map((key) => `conquest.log.law.${key}`),
      'conquest.law.buy',
      'conquest.law.status.decree',
      ...SWING_LEGISLATOR_IDS.map((id) => `congress.swing.${id}.cost`),
    ];
    for (const key of keys) {
      expect(es[key], key).toBeTruthy();
      expect(en[key], key).toBeTruthy();
    }
    expect(getCard('law_008').law?.topic).toBe('penal');
  });
});
