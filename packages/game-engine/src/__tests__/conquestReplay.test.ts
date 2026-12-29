import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  CONQUEST_DEFAULTS,
  CONQUEST_PROVINCE_IDS,
  CONQUEST_RULES,
  CONQUEST_TRADES,
  ECONOMIC_MEASURE_IDS,
  MAX_CONQUEST_MOVES,
  PARTY_LINES,
  UNIT_TYPES,
  applyConquestMove,
  conquestSetupRecord,
  createConquestGame,
  createRng,
  newConquestRecord,
  openOffices,
  parseConquestMatchAction,
  parseConquestMove,
  parseConquestMoves,
  parseConquestSave,
  parseConquestSetupRecord,
  presidentialCard,
  recordConquestMove,
  replayConquest,
} from '../index.js';
import savedUnderFirstRules from './fixtures/conquestSaveRules1.json';
import { seedRange } from '../conquest/simulation.js';
import type {
  ConquestMove,
  ConquestOptions,
  ConquestRecord,
  ConquestSave,
  ConquestState,
  LawDecision,
} from '../index.js';

const FREE: ConquestOptions = { playerName: 'Ana', home: '14' };
/** A small garrison, within reach of an uprising. */
const LA_PAMPA: ConquestOptions = { ...FREE, home: '42' };
const MENEM: ConquestOptions = { ...FREE, scenarioId: 'convertibilidad', startAs: 'president' };
const FALKLANDS_WAR: ConquestOptions = { ...FREE, scenarioId: 'malvinas_1982', warMode: true };

function pendingAnswers(game: ConquestState): ConquestMove[] | null {
  if (game.pendingEvent) return [0, 1].map((choice) => ({ type: 'resolve_event', choice }) as ConquestMove);
  if (!presidentialCard(game)) return null;
  return [
    { type: 'presidential_decision', decision: { choice: 0 } },
    { type: 'presidential_decision', decision: { choice: 1 } },
    { type: 'presidential_decision', decision: { congress: 'vote' } },
    { type: 'presidential_decision', decision: { congress: 'vote', concession: 'radical' } },
    { type: 'presidential_decision', decision: { congress: 'vote', veto: true } },
  ];
}

function possibleMoves(game: ConquestState): ConquestMove[] {
  const answers = pendingAnswers(game);
  if (answers) return answers;
  const ballots = [...AI_PARTIES, 'player' as const, 'blank' as const];
  const votes = ballots.map((ballot) => ({ type: 'cast_vote' as const, ballot }));
  if (game.actionPoints === 0) return [...votes, { type: 'end_turn' }];
  const perProvince = CONQUEST_PROVINCE_IDS.flatMap((province): ConquestMove[] => [
    { type: 'militate', province },
    { type: 'campaign', province },
    { type: 'train_troops', province },
    { type: 'invest', province },
    { type: 'spy_on', province },
    { type: 'signature', province },
    { type: 'rally', province },
    { type: 'nominate_governor', province },
    { type: 'handle_protest', province, method: 'negotiate' },
    { type: 'handle_protest', province, method: 'repress' },
    { type: 'public_duty', province },
    ...UNIT_TYPES.flatMap((unit): ConquestMove[] => [
      { type: 'train_troops', province, unit },
      { type: 'handle_protest', province, method: 'repress', unit },
      ...game.provinces[province]!.adjacent.map((to) => ({
        type: 'move_troops' as const,
        from: province,
        to,
        amount: 2,
        unit,
      })),
    ]),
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
    ...AI_PARTIES.map((party) => ({ type: 'alliance' as const, party, terms: 'treasury' as const })),
    ...AI_PARTIES.map((party) => ({ type: 'break_alliance' as const, party })),
    ...PARTY_LINES.map((line) => ({ type: 'set_line' as const, line })),
    ...votes,
    { type: 'buy_ads' },
    { type: 'call_internal' },
    { type: 'leave_party' },
    ...CONQUEST_TRADES.map((path) => ({ type: 'choose_path' as const, path })),
    ...ECONOMIC_MEASURE_IDS.map((measure) => ({ type: 'economic_measure' as const, measure })),
    { type: 'found_party', name: 'Frente Sur', color: '#14b8a6' },
    { type: 'fundraise' },
    { type: 'work' },
    { type: 'run_for_office' },
    ...openOffices(game.player).map((office) => ({ type: 'run_for_office' as const, office })),
    { type: 'hire_security' },
    { type: 'develop_supplies' },
    { type: 'civil_war' },
    { type: 'organize_cell' },
    { type: 'disband_cells' },
    { type: 'move_capital', move: 'inject' },
    { type: 'move_capital', move: 'withdraw' },
    { type: 'state_of_siege', active: !game.siege },
    { type: 'end_turn' },
  ];
}

/** What the ranking route accepts. */
const MAX_SUBMISSION_BYTES = 24_576;
const LONGEST_ORDER: ConquestMove = {
  type: 'handle_protest',
  province: '14',
  method: 'negotiate',
  unit: 'gendarmerie',
};

const LONGEST_BILL: LawDecision = {
  congress: 'vote',
  concession: 'gobernadores',
  bought: ['dominguez', 'ferreyra', 'villegas'],
  consulta: true,
};

interface PlayedGame extends ConquestSave {
  record: ConquestRecord;
  snapshots: ConquestSave[];
}

/** Orders that name a force count as a kind of their own. */
const kindOf = (move: ConquestMove) => ('unit' in move ? `${move.type} unit` : move.type);

/** Narrows down the kinds of move a random player picks from. */
type Taste = (kinds: string[], game: ConquestState) => string[];

/** Someone who only wants an uprising, has second thoughts once, and then fights at random. */
const plotter: Taste = (kinds, { player, turn, cells = 0 }) => {
  if (player.status !== 'active') return kinds;
  if (cells === 1 && turn < 10) return kinds.includes('disband_cells') ? ['disband_cells'] : kinds;
  const urgent = kinds.find((kind) => ['civil_war', 'organize_cell', 'join_party'].includes(kind));
  if (urgent) return [urgent];
  const patient = kinds.filter((kind) => kind === 'militate' || kind === 'fundraise');
  return patient.length ? patient : kinds;
};

/** Plays random legal moves to the end, one kind of move at a time so rare ones come up too. */
function playRandomly(seed: number, options: ConquestOptions, taste: Taste = (kinds) => kinds): PlayedGame {
  const rng = createRng(seed + 1000);
  let game = createConquestGame(seed, options);
  let record = newConquestRecord(options);
  const snapshots: ConquestSave[] = [{ game, record }];
  while (!game.isOver) {
    const legal = possibleMoves(game).filter((move) => applyConquestMove(game, move) !== game);
    const kinds = taste([...new Set(legal.map(kindOf))], game);
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const options = legal.filter((move) => kindOf(move) === kind);
    const move = options[Math.floor(rng() * options.length)]!;
    game = applyConquestMove(game, move);
    record = recordConquestMove(record, move)!;
    snapshots.push({ game, record });
  }
  return { game, record, snapshots };
}

const throughJson = <T>(value: T): unknown => JSON.parse(JSON.stringify(value));
const playSeeds = (options: ConquestOptions, seeds: number, taste?: Taste) =>
  seedRange(seeds, 1).map((seed) => ({ seed, ...playRandomly(seed, options, taste) }));
const played = [
  ...playSeeds(FREE, 6),
  ...playSeeds(MENEM, 9),
  ...playSeeds(FALKLANDS_WAR, 6),
  ...playSeeds({ ...FREE, openingCard: true }, 4),
  ...playSeeds(LA_PAMPA, 6, plotter),
  ...playSeeds({ ...LA_PAMPA, warMode: true }, 3, plotter),
];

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
    for (const kind of [
      'found_party',
      'join_party',
      'leave_party',
      'choose_path',
      'signature',
      'presidential_decision',
      'move_troops',
      'organize_cell',
      'disband_cells',
      'civil_war',
    ])
      expect(kinds).toContain(kind);
  });

  it('covers typed orders for every force', () => {
    const typed = played.flatMap(({ record }) => record.moves.filter((move) => 'unit' in move));
    for (const type of ['train_troops', 'move_troops', 'handle_protest'])
      expect(typed.map((move) => move.type)).toContain(type);
    for (const unit of UNIT_TYPES) expect(typed).toContainEqual(expect.objectContaining({ unit }));
  });

  it('covers bills that were negotiated', () => {
    const decisions = played.flatMap(({ record }) =>
      record.moves.flatMap((move) => (move.type === 'presidential_decision' ? [move.decision] : [])),
    );
    expect(decisions).toContainEqual({ congress: 'vote', concession: 'radical' });
  });

  it('fits a game made of the longest orders in one submission', () => {
    const turn: ConquestMove[] = [
      ...Array.from({ length: CONQUEST_DEFAULTS.actionPoints }, () => LONGEST_ORDER),
      { type: 'resolve_event', choice: 1 },
      { type: 'presidential_decision', decision: LONGEST_BILL },
      { type: 'end_turn' },
    ];
    const moves = Array.from({ length: CONQUEST_DEFAULTS.turnLimit }, () => turn).flat();
    expect(parseConquestMoves(moves)).toEqual(moves);
    const setup = conquestSetupRecord({ ...MENEM, warMode: true });
    const body = JSON.stringify({ ticketId: crypto.randomUUID(), rules: CONQUEST_RULES, setup, moves });
    expect(new TextEncoder().encode(body).length).toBeLessThan(MAX_SUBMISSION_BYTES);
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
    { type: 'move_troops', from: '14', to: '82', amount: 1, unit: 'navy' },
    { type: 'train_troops', province: '14', unit: null },
    { type: 'handle_protest', province: '14', method: 'repress', unit: 'toString' },
    { type: 'public_duty', province: '99' },
    { type: 'signature', province: '99' },
    { type: 'signature' },
  ])('refuses %j', (value) => {
    expect(parseConquestMove(value)).toBeNull();
  });

  it.each([
    { type: 'train_troops', province: '14', unit: 'gendarmerie' },
    { type: 'move_troops', from: '14', to: '82', amount: 3, unit: 'police' },
    { type: 'handle_protest', province: '14', method: 'repress', unit: 'army' },
    { type: 'public_duty', province: '14' },
    { type: 'signature', province: '14' },
  ])('keeps %j whole', (value) => {
    expect(parseConquestMove({ ...value, score: 9 })).toEqual(value);
  });

  it('keeps the type of troops only in the orders that take one', () => {
    const order = { type: 'move_troops', from: '14', to: '82', amount: 3, unit: 'army' };
    expect(parseConquestMatchAction(order)).toEqual(order);
    expect(parseConquestMatchAction({ ...order, unit: 'marines' })).toBeNull();
    expect(parseConquestMove({ type: 'militate', province: '14', unit: 'army' })).toEqual({
      type: 'militate',
      province: '14',
    });
  });

  it('refuses lists longer than a whole game and lists with one bad move', () => {
    const endTurns = (length: number) => Array.from({ length }, () => ({ type: 'end_turn' }));
    expect(parseConquestMoves(endTurns(MAX_CONQUEST_MOVES))).toHaveLength(MAX_CONQUEST_MOVES);
    expect(parseConquestMoves(endTurns(MAX_CONQUEST_MOVES + 1))).toBeNull();
    expect(parseConquestMoves([{ type: 'end_turn' }, { type: 'win' }])).toBeNull();
  });

  it('deals the opening card only to games that asked for it', () => {
    const opening = createConquestGame(3, { ...FREE, openingCard: true });
    expect(opening.pendingEvent).not.toBeNull();
    expect(opening).toMatchObject({ turn: 1, isOver: false });
    expect(createConquestGame(3, FREE).pendingEvent).toBeNull();
    expect(conquestSetupRecord(FREE)).not.toHaveProperty('openingCard');
  });

  it('refuses setups that do not exist', () => {
    const setup = conquestSetupRecord(MENEM);
    expect(parseConquestSetupRecord(setup)).toEqual(setup);
    expect(parseConquestSetupRecord({ ...setup, scenarioId: 'constructor' })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, scenarioId: null })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, home: '99' })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, openingCard: 'yes' })).toBeNull();
    expect(parseConquestSetupRecord({ ...setup, turnLimit: 400 })).toEqual(setup);
  });
});

describe('conquest save parser', () => {
  it('reads back every state of every game unchanged', { timeout: 20_000 }, () => {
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

  it('sorts the troops of games from before types, which can no longer rank', () => {
    const { game, record } = played[0]!.snapshots.at(-1)!;
    const provinces = Object.fromEntries(
      Object.entries(game.provinces).map(([id, { units: _units, ...province }]) => [id, province]),
    );
    const { rules: _rules, ...old } = record!;
    const save = parseConquestSave(throughJson({ game: { ...game, provinces }, record: old }))!;
    expect(save.record).toBeNull();
    for (const [id, { troops, units }] of Object.entries(save.game.provinces)) {
      expect(troops).toBe(game.provinces[id]!.troops);
      expect(UNIT_TYPES.reduce((sum, unit) => sum + units![unit], 0)).toBe(troops);
    }
  });

  it('plays on a game from before the rules changed, without a place in the ranking', () => {
    const save = parseConquestSave(throughJson(savedUnderFirstRules))!;
    expect(save.record).toBeNull();
    expect(save.game).toMatchObject({ turn: 6, score: savedUnderFirstRules.game.score });
    let { game } = save;
    while (!game.isOver) {
      const legal = possibleMoves(game).find((move) => applyConquestMove(game, move) !== game)!;
      game = applyConquestMove(game, legal);
    }
    expect(game.turn).toBe(game.turnLimit);
    expect(parseConquestSave(throughJson({ game, record: null }))).toEqual({ game, record: null });
  });

  it('drops the record of any other version of the rules', () => {
    const { game, record } = played[0]!;
    for (const rules of [undefined, null, 1, CONQUEST_RULES + 1, String(CONQUEST_RULES)])
      expect(parseConquestSave({ game, record: { ...record, rules } })).toEqual({ game, record: null });
    expect(parseConquestSave({ game, record })!.record).toEqual(record);
  });

  it('refuses troops by type that do not add up', () => {
    const { game } = played[0]!;
    const home = game.provinces['14']!;
    const withUnits = (units: unknown) => ({
      ...game,
      provinces: { ...game.provinces, '14': { ...home, troops: 4, units } },
    });
    const units = { army: 3, gendarmerie: 0, police: 1, rebels: 0 };
    expect(parseConquestSave(withUnits(units))).not.toBeNull();
    for (const broken of [
      null,
      {},
      { ...units, army: 4 },
      { ...units, army: 5, police: -1 },
      { ...units, army: 2.5, police: 1.5 },
      { ...units, navy: 0 },
    ])
      expect(parseConquestSave(withUnits(broken))).toBeNull();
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
      { ...game, log: [{ turn: 1, kind: 'battle', unit: 'navy' }] },
      { ...game, log: [{ turn: 1, kind: 'crisis', stage: 'toString' }] },
      { ...game, crisisTurns: -1 },
    ];
    for (const value of broken) expect(parseConquestSave(value)).toBeNull();
  });
});
