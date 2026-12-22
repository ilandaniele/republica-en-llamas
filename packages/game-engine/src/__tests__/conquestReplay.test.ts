import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  CONQUEST_PROVINCE_IDS,
  CONQUEST_TRADES,
  ECONOMIC_MEASURE_IDS,
  MAX_CONQUEST_MOVES,
  applyConquestMove,
  conquestSetupRecord,
  createConquestGame,
  createRng,
  parseConquestMove,
  parseConquestMoves,
  parseConquestSave,
  parseConquestSetupRecord,
  presidentialCard,
  recordConquestMove,
  replayConquest,
} from '../index.js';
import type { ConquestMove, ConquestOptions, ConquestRecord, ConquestSave, ConquestState } from '../index.js';

const FREE: ConquestOptions = { playerName: 'Ana', home: '14' };
const MENEM: ConquestOptions = { ...FREE, scenarioId: 'convertibilidad', startAs: 'president' };
const FALKLANDS_WAR: ConquestOptions = { ...FREE, scenarioId: 'malvinas_1982', warMode: true };

function pendingAnswers(game: ConquestState): ConquestMove[] | null {
  if (game.pendingEvent) return [0, 1].map((choice) => ({ type: 'resolve_event', choice }) as ConquestMove);
  if (!presidentialCard(game)) return null;
  return [
    { type: 'presidential_decision', decision: { choice: 0 } },
    { type: 'presidential_decision', decision: { choice: 1 } },
    { type: 'presidential_decision', decision: { congress: 'vote' } },
  ];
}

function possibleMoves(game: ConquestState): ConquestMove[] {
  const answers = pendingAnswers(game);
  if (answers) return answers;
  if (game.actionPoints === 0) return [{ type: 'end_turn' }];
  const perProvince = CONQUEST_PROVINCE_IDS.flatMap((province): ConquestMove[] => [
    { type: 'militate', province },
    { type: 'campaign', province },
    { type: 'train_troops', province },
    { type: 'invest', province },
    { type: 'spy_on', province },
    { type: 'handle_protest', province, method: 'negotiate' },
    { type: 'handle_protest', province, method: 'repress' },
    ...game.provinces[province]!.adjacent.map((to) => ({
      type: 'move_troops' as const,
      from: province,
      to,
      amount: 1,
    })),
  ]);
  return [
    ...perProvince,
    ...AI_PARTIES.map((party) => ({ type: 'join_party' as const, party })),
    ...AI_PARTIES.map((party) => ({ type: 'alliance' as const, party })),
    ...CONQUEST_TRADES.map((path) => ({ type: 'choose_path' as const, path })),
    ...ECONOMIC_MEASURE_IDS.map((measure) => ({ type: 'economic_measure' as const, measure })),
    { type: 'found_party', name: 'Frente Sur', color: '#14b8a6' },
    { type: 'fundraise' },
    { type: 'work' },
    { type: 'run_for_office' },
    { type: 'hire_security' },
    { type: 'develop_supplies' },
    { type: 'civil_war' },
    { type: 'move_capital', move: 'inject' },
    { type: 'move_capital', move: 'withdraw' },
    { type: 'state_of_siege', active: !game.siege },
    { type: 'end_turn' },
  ];
}

interface PlayedGame extends ConquestSave {
  record: ConquestRecord;
  snapshots: ConquestSave[];
}

/** Plays random legal moves to the end, one kind of move at a time so rare ones come up too. */
function playRandomly(seed: number, options: ConquestOptions): PlayedGame {
  const rng = createRng(seed + 1000);
  let game = createConquestGame(seed, options);
  let record: ConquestRecord = { ticketId: null, setup: conquestSetupRecord(options), moves: [] };
  const snapshots: ConquestSave[] = [{ game, record }];
  while (!game.isOver) {
    const legal = possibleMoves(game).filter((move) => applyConquestMove(game, move) !== game);
    const types = [...new Set(legal.map((move) => move.type))];
    const type = types[Math.floor(rng() * types.length)];
    const options = legal.filter((move) => move.type === type);
    const move = options[Math.floor(rng() * options.length)]!;
    game = applyConquestMove(game, move);
    record = recordConquestMove(record, move)!;
    snapshots.push({ game, record });
  }
  return { game, record, snapshots };
}

const throughJson = <T>(value: T): unknown => JSON.parse(JSON.stringify(value));
const seeds = [1, 2, 3, 4, 5, 6];
const played = [FREE, MENEM, FALKLANDS_WAR].flatMap((options) =>
  seeds.map((seed) => ({ seed, ...playRandomly(seed, options) })),
);

describe('conquest replay', () => {
  it('reaches the same end from the seed, the setup and the moves alone', () => {
    for (const { seed, game, record } of played) {
      const { ticketId: _ticketId, ...sent } = throughJson(record) as ConquestRecord;
      const replayed = replayConquest(
        seed,
        parseConquestSetupRecord(sent.setup)!,
        parseConquestMoves(sent.moves)!,
      ).game;
      const { name: _name, ...player } = game.player;
      expect(replayed).toMatchObject({ ...game, player });
      expect(record.moves.length).toBeLessThanOrEqual(MAX_CONQUEST_MOVES);
    }
  });

  it('covers every kind of move the player has', () => {
    const kinds = new Set(played.flatMap(({ record }) => record.moves.map((move) => move.type)));
    for (const kind of ['found_party', 'join_party', 'choose_path', 'presidential_decision', 'move_troops'])
      expect(kinds).toContain(kind);
  });

  it('reports the best office held, even when it was lost', () => {
    const president = played.find(({ record }) => record.setup.startAs === 'president')!;
    const { seed, record } = president;
    expect(replayConquest(seed, record.setup, record.moves).bestOffice).toBe('presidente');
  });

  it('refuses moves the rules would not allow', () => {
    const setup = conquestSetupRecord(FREE);
    const replay = (moves: ConquestMove[]) => () => replayConquest(1, setup, moves);
    expect(replay([{ type: 'militate', province: '14' }])).toThrow('Illegal conquest move 0');
    expect(replay([{ type: 'end_turn' }, { type: 'end_turn' }])).toThrow('Illegal conquest move 1');
    const { seed, record } = played[0]!;
    expect(() => replayConquest(seed, record.setup, [...record.moves, { type: 'end_turn' }])).toThrow();
  });
});

describe('conquest move parser', () => {
  it('keeps known fields only', () => {
    expect(parseConquestMove({ type: 'work', funds: 999 })).toEqual({ type: 'work' });
    expect(parseConquestMove({ type: 'found_party', name: ' Sur ', color: '#14b8a6', score: 9 })).toEqual({
      type: 'found_party',
      name: 'Sur',
      color: '#14b8a6',
    });
  });

  it.each([
    null,
    'end_turn',
    {},
    { type: '__proto__' },
    { type: 'militate', province: 'constructor' },
    { type: 'found_party', name: 'x'.repeat(25), color: '#14b8a6' },
    { type: 'found_party', name: 'Sur', color: 'red' },
    { type: 'choose_path', path: 'none' },
    { type: 'economic_measure', measure: 'toString' },
    { type: 'handle_protest', province: '14', method: 'bribe' },
    { type: 'state_of_siege', active: 1 },
    { type: 'resolve_event', choice: 2 },
    { type: 'presidential_decision', decision: { choice: 0, congress: 'vote' } },
    { type: 'move_troops', from: '14', to: '82', amount: 0.5 },
  ])('refuses %j', (value) => {
    expect(parseConquestMove(value)).toBeNull();
  });

  it('refuses lists longer than a whole game and lists with one bad move', () => {
    const endTurns = (length: number) => Array.from({ length }, () => ({ type: 'end_turn' }));
    expect(parseConquestMoves(endTurns(MAX_CONQUEST_MOVES))).toHaveLength(MAX_CONQUEST_MOVES);
    expect(parseConquestMoves(endTurns(MAX_CONQUEST_MOVES + 1))).toBeNull();
    expect(parseConquestMoves([{ type: 'end_turn' }, { type: 'win' }])).toBeNull();
  });

  it('refuses setups that do not exist', () => {
    const setup = conquestSetupRecord(MENEM);
    expect(parseConquestSetupRecord(setup)).toEqual(setup);
    expect(parseConquestSetupRecord({ ...setup, scenarioId: 'constructor' })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, scenarioId: null })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, home: '99' })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, turnLimit: 400 })).toEqual(setup);
  });
});

describe('conquest save parser', () => {
  it('reads back every state of every game unchanged', () => {
    for (const { snapshots } of played)
      for (const save of snapshots) expect(parseConquestSave(throughJson(save))).toEqual(throughJson(save));
  });

  it('loads the bare state older versions stored, without a place in the ranking', () => {
    const { economy: _economy, ...game } = createConquestGame(4, FREE);
    const { path: _path, rank: _rank, heat: _heat, ...player } = game.player;
    const save = parseConquestSave(throughJson({ ...game, player }));
    expect(save?.record).toBeNull();
    expect(save?.game.player).toMatchObject({ path: 'none', rank: 0, heat: 0 });
    expect(save?.game.economy).toMatchObject({ controls: false, bills: [] });
  });

  it('keeps the game when only the record is damaged', () => {
    const { game, record } = played[0]!;
    expect(parseConquestSave({ game, record: { ...record, moves: [{ type: 'win' }] } })).toEqual({
      game,
      record: null,
    });
  });

  it('refuses damaged games', () => {
    const { game, record } = played.find((entry) => entry.snapshots[0]!.game.presidency)!.snapshots[0]!;
    const broken: unknown[] = [
      null,
      [],
      { record },
      { ...game, version: 2 },
      { ...game, turn: 41 },
      { ...game, score: -1 },
      { ...game, score: '999' },
      { ...game, provinces: {} },
      { ...game, provinces: { ...game.provinces, '14': { ...game.provinces['14'], troops: null } } },
      { ...game, player: { ...game.player, office: 'emperor' } },
      { ...game, player: { ...game.player, name: 'x'.repeat(65) } },
      { ...game, pendingEvent: { cardId: 'nope', province: '14' } },
      { ...game, economy: { inflation: 'high' } },
      { ...game, presidency: { ...game.presidency, game: { seed: 1 } } },
      { ...game, log: [null] },
    ];
    for (const value of broken) expect(parseConquestSave(value)).toBeNull();
  });
});
