import { describe, expect, it } from 'vitest';
import {
  CONQUEST_DEFAULTS,
  MAX_CONQUEST_MOVES,
  UNIT_TYPES,
  applyConquestMove,
  conquestSetupRecord,
  createConquestGame,
  mustVote,
  parseConquestMove,
  parseConquestMoves,
  parseConquestPlan,
  parseConquestSave,
  recordConquestMove,
  replayConquest,
} from '../index.js';
import type { ConquestMove, ConquestOptions, ConquestRecord, ConquestState } from '../index.js';

/** What the server accepts for one submitted game. */
const SUBMISSION_LIMIT = 24_576;
const OPTIONS: ConquestOptions = { playerName: 'Ana', home: '06' };

const COMMANDER: ConquestOptions = { ...OPTIONS, scenarioId: 'libertad_avanza_2023' };

const throughJson = <T>(value: T): unknown => JSON.parse(JSON.stringify(value));

/** A founder who uses the whole political layer: the first legal move of the list each time. */
function politicalMoves(game: ConquestState): ConquestMove[] {
  if (game.pendingEvent) return [0, 1].map((choice) => ({ type: 'resolve_event', choice }) as ConquestMove);
  if (game.presidency?.cardId)
    return [
      { type: 'presidential_decision', decision: { congress: 'vote' } },
      { type: 'presidential_decision', decision: { choice: 0 } },
    ];
  if (mustVote(game)) return [{ type: 'cast_vote', ballot: game.turn % 8 === 3 ? 'blank' : 'pj' }];
  const wanted: ConquestMove[] = [
    { type: 'found_party', name: 'Frente Sur', color: '#14b8a6' },
    { type: 'call_internal' },
    { type: 'run_for_office' },
    { type: 'rally', province: '06' },
    { type: 'nominate_governor', province: '82' },
    { type: 'set_line', line: game.turn < 20 ? 'popular' : 'federal' },
    { type: 'alliance', party: 'ucr', terms: 'treasury' },
    { type: 'alliance', party: 'provinciales', terms: 'program' },
    { type: 'buy_ads' },
    { type: 'militate', province: game.turn % 2 ? '82' : '06' },
    { type: 'fundraise' },
  ];
  const saving =
    game.turn > 28 ? wanted.filter(({ type }) => type === 'buy_ads' || type === 'fundraise') : wanted;
  const busy = game.turn > 25 ? [{ type: 'break_alliance', party: 'ucr' } as const] : [];
  return [...busy, ...saving, { type: 'end_turn' }];
}

/** The same founder with a military career: one typed order or duty a turn, politics with the rest. */
function commanderMoves(game: ConquestState): ConquestMove[] {
  const politics = politicalMoves(game);
  const deciding = game.pendingEvent || game.presidency?.cardId || mustVote(game);
  if (deciding || !game.player.party || game.actionPoints < CONQUEST_DEFAULTS.actionPoints) return politics;
  const typed = Object.values(game.provinces).flatMap(({ id, adjacent }) =>
    UNIT_TYPES.flatMap((unit): ConquestMove[] => [
      { type: 'handle_protest', province: id, method: 'repress', unit },
      ...(game.turn % 3 === 0 ? [{ type: 'train_troops', province: id, unit } as const] : []),
      ...(game.turn % 3 === 1
        ? adjacent.map((to) => ({ type: 'move_troops', from: id, to, amount: 1, unit }) as const)
        : []),
    ]),
  );
  const career: ConquestMove[] = [
    { type: 'choose_path', path: 'military' },
    ...(game.turn < 12 ? [{ type: 'work' } as const] : []),
  ];
  const duty: ConquestMove = { type: 'public_duty', province: game.player.home };
  return [...career, ...(game.turn % 3 === 2 ? [duty] : typed), ...politics];
}

function play(seed: number, options = OPTIONS, wanted = politicalMoves) {
  let game = createConquestGame(seed, options);
  let record: ConquestRecord = { ticketId: null, setup: conquestSetupRecord(options), moves: [] };
  while (!game.isOver) {
    const current = game;
    const move = wanted(game).find((option) => applyConquestMove(current, option) !== current)!;
    game = applyConquestMove(game, move);
    record = recordConquestMove(record, move)!;
  }
  return { seed, game, record };
}

const played = Array.from({ length: 12 }, (_, index) => play(index + 1));

describe('replaying votes, campaigns and party management', () => {
  it('reaches the same score and politics from the recorded moves', () => {
    for (const { seed, game, record } of played) {
      const replayed = replayConquest(
        seed,
        record.setup,
        parseConquestMoves(throughJson(record.moves))!,
      ).game;
      expect(replayed.score).toBe(game.score);
      expect(replayed.politics).toEqual(game.politics);
    }
  });

  it('exercises every political move', () => {
    const kinds = new Set(played.flatMap(({ record }) => record.moves.map((move) => move.type)));
    for (const kind of [
      'cast_vote',
      'rally',
      'buy_ads',
      'set_line',
      'alliance',
      'break_alliance',
      'nominate_governor',
      'call_internal',
    ])
      expect(kinds).toContain(kind);
  });

  it('replays typed orders mixed with votes and campaigns', () => {
    const games = [1, 2, 3, 4, 5, 6].map((seed) => play(seed, COMMANDER, commanderMoves));
    for (const { seed, game, record } of games) {
      const moves = parseConquestMoves(throughJson(record.moves))!;
      const replayed = replayConquest(seed, record.setup, moves).game;
      expect(replayed.score).toBe(game.score);
      expect(replayed.politics).toEqual(game.politics);
      expect(replayed.provinces).toEqual(game.provinces);
    }
    const moves = games.flatMap(({ record }) => record.moves);
    const typed = moves.filter((move) => 'unit' in move).map(({ type }) => type);
    for (const kind of ['train_troops', 'move_troops', 'handle_protest']) expect(typed).toContain(kind);
    const kinds = moves.map(({ type }) => type);
    for (const kind of ['public_duty', 'cast_vote', 'rally', 'buy_ads']) expect(kinds).toContain(kind);
  });

  it('fits the busiest possible game in one submission', () => {
    const { turnLimit, electionEvery } = CONQUEST_DEFAULTS;
    const order = {
      type: 'handle_protest',
      province: '06',
      method: 'negotiate',
      unit: 'gendarmerie',
    } as const;
    const turn: ConquestMove[] = [
      { type: 'resolve_event', choice: 0 },
      { type: 'presidential_decision', decision: { congress: 'withdraw' } },
      order,
      order,
      { type: 'end_turn' },
    ];
    const votes = Array<ConquestMove>(turnLimit / electionEvery).fill({
      type: 'cast_vote',
      ballot: 'provinciales',
    });
    const moves = [...Array.from({ length: turnLimit }, () => turn).flat(), ...votes];
    expect(moves).toHaveLength(MAX_CONQUEST_MOVES);
    expect(parseConquestMoves(moves)).toHaveLength(MAX_CONQUEST_MOVES);
    const body = { ticketId: 'x'.repeat(36), setup: conquestSetupRecord(COMMANDER), moves };
    expect(JSON.stringify(body).length).toBeLessThan(SUBMISSION_LIMIT);
  });
});

describe('political move parser', () => {
  it('keeps known fields only, the terms of an alliance included', () => {
    const alliance = { type: 'alliance', party: 'ucr', terms: 'treasury', cost: 0 };
    expect(parseConquestMove(alliance)).toEqual({ type: 'alliance', party: 'ucr', terms: 'treasury' });
    expect(parseConquestMove({ type: 'alliance', party: 'ucr' })).toEqual({ type: 'alliance', party: 'ucr' });
    expect(parseConquestPlan([alliance])).toEqual([{ type: 'alliance', party: 'ucr', terms: 'treasury' }]);
    expect(parseConquestMove({ type: 'rally', province: '14', momentum: 8 })).toEqual({
      type: 'rally',
      province: '14',
    });
  });

  it.each([
    { type: 'cast_vote' },
    { type: 'cast_vote', ballot: 'constructor' },
    { type: 'set_line', line: 'toString' },
    { type: 'rally', province: '99' },
    { type: 'nominate_governor', province: 82 },
    { type: 'break_alliance', party: 'player' },
    { type: 'alliance', party: 'ucr', terms: 'constructor' },
    { type: 'alliance', party: 'ucr', terms: null },
  ])('refuses %j', (value) => {
    expect(parseConquestMove(value)).toBeNull();
  });
});

describe('politics in stored games', () => {
  it('fills in an older save and gives up its place in the ranking', () => {
    const { game, record } = played[0]!;
    const { politics: _politics, ...older } = game;
    const save = parseConquestSave(throughJson({ game: older, record }))!;
    expect(save.record).toBeNull();
    expect(save.game.politics!.government!.name).toBeTruthy();
    expect(parseConquestSave(throughJson(older))!.game.politics).toEqual(save.game.politics);
  });

  it.each([
    ['politics', 'none'],
    ['government', { party: 'player', name: 'X' }],
    ['government', { party: 'pj', name: 'x'.repeat(65) }],
    ['candidates', { pj: 'Solo Uno' }],
    ['vote', 'constructor'],
    ['wear', { nobody: 2 }],
    ['wear', { pj: 500 }],
    ['momentum', 80],
    ['momentum', '3'],
    ['followUp', { cardId: 'coup', due: 4 }],
    ['line', 'toString'],
    ['lineReadyAt', -1],
    ['leads', 'yes'],
    ['internalDue', null],
    ['pacts', { ucr: 'constructor' }],
    ['pacts', { nobody: 'program' }],
    ['nominees', { '99': 'Ana' }],
    ['nominees', { '82': 7 }],
    ['nominees', { '02': 'A', '06': 'B', '10': 'C', '14': 'D' }],
  ])('refuses a save with a broken %s: %j', (field, value) => {
    const game = createConquestGame(4, OPTIONS);
    const politics = field === 'politics' ? value : { ...game.politics, [field]: value };
    expect(parseConquestSave(throughJson({ game: { ...game, politics }, record: null }))).toBeNull();
  });
});
