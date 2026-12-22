import { describe, expect, it } from 'vitest';
import {
  CONQUEST_PROVINCE_IDS,
  CONQUEST_TRADES,
  ERA_CARDS,
  MAX_CLASSROOMS_PER_PROVINCE,
  SIGNATURES,
  TRADES,
  TRADE_CARDS,
  TRADE_COOLDOWN,
  TRADE_GROUPS,
  applyConquestAction,
  conquestActionError,
  createConquestGame,
  en,
  endConquestTurn,
  es,
  lifeHistory,
  parseConquestSave,
  startingRank,
  strikeRisk,
  tradeUpkeep,
} from '../index.js';
import { playPath } from '../conquest/pathSimulation.js';
import type { ConquestAction, ConquestLife, ConquestPlayer, ConquestState, ConquestTrade } from '../index.js';

const HOME = '50';
const AWAY = '02';
const NEW_TRADES = ['doctor', 'teacher', 'union', 'journalist', 'athlete', 'influencer'] as const;
const WORK: ConquestAction = { type: 'work' };
const SIGNATURE = { type: 'signature', province: HOME } as const satisfies ConquestAction;
const choose = (path: ConquestTrade): ConquestAction => ({ type: 'choose_path', path });

const newGame = (seed = 7) => createConquestGame(seed, { playerName: 'Rocío', home: HOME });

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function withLife(state: ConquestState, life: Partial<ConquestLife>): ConquestState {
  return { ...state, life: { ...state.life!, ...life } };
}

/** A player with a rank in a trade they chose this turn, and a fresh pair of actions. */
function inTrade(trade: ConquestTrade, player: Partial<ConquestPlayer> = {}, seed = 7): ConquestState {
  const chosen = applyConquestAction(newGame(seed), choose(trade));
  return withPlayer(
    { ...chosen, actionPoints: 2 },
    { rank: 2, funds: 100, party: 'provinciales', ...player },
  );
}

/** Closes the turn and skips the card it deals. */
function nextTurn(state: ConquestState): ConquestState {
  const drawn = endConquestTurn({ ...state, politics: { ...state.politics!, vote: 'blank' } });
  return { ...drawn, pendingEvent: null };
}

const errorOf = (state: ConquestState, action: ConquestAction = SIGNATURE) =>
  conquestActionError(state, action);
const home = (state: ConquestState) => state.provinces[HOME]!;

describe('conquest trades', () => {
  it('sorts every trade in a group of three', () => {
    for (const group of TRADE_GROUPS)
      expect(
        CONQUEST_TRADES.filter((trade) => TRADES[trade].group === group),
        group,
      ).toHaveLength(3);
  });

  it.each(NEW_TRADES)('%s: pays work, promotes and opens its own action at rank 1', (trade) => {
    const game = inTrade(trade, { rank: 0 });
    const worked = applyConquestAction(game, WORK);
    expect(worked.player.funds).toBeGreaterThan(game.player.funds);
    const ranks = Array.from({ length: 30 }, (_, seed) =>
      applyConquestAction(inTrade(trade, { rank: 0 }, seed), WORK),
    ).map(({ player }) => player.rank);
    expect(ranks).toContain(1);
    expect(ranks).toContain(0);
    expect(errorOf(game)).toBe('needs_rank');
    expect(errorOf(withPlayer(game, { rank: 1 }))).toBeNull();
    expect(errorOf(withPlayer(game, { rank: 1 }), { type: 'signature', province: AWAY })).toBe(
      'out_of_reach',
    );
  });

  it('keeps the action away from other trades and from online matches', () => {
    expect(errorOf(newGame())).toBe('needs_path');
    expect(errorOf(inTrade('spy'))).toBe('needs_path');
    const { life: _life, ...online } = inTrade('doctor');
    expect(errorOf(online)).toBe('needs_path');
  });

  it('doctor: a clinic calms the province today and for good', () => {
    const game = inTrade('doctor');
    const hot = { ...game, provinces: { ...game.provinces, [HOME]: { ...home(game), unrest: 40 } } };
    const next = applyConquestAction(hot, SIGNATURE);
    expect(home(next).unrest).toBe(34);
    expect(home(next).baseUnrest).toBe(Math.max(5, home(game).baseUnrest - 2));
    expect(next.player.funds).toBeLessThan(100);
    const atWar = applyConquestAction({ ...hot, warMode: true }, SIGNATURE);
    expect(atWar.player.funds).toBe(100);
    expect(atWar.player.security).toBeGreaterThan(game.player.security);
    const calm = { ...game, provinces: { ...game.provinces, [HOME]: { ...home(game), baseUnrest: 3 } } };
    expect(home(applyConquestAction(calm, SIGNATURE)).baseUnrest).toBe(3);
  });

  it('teacher: study centres bring votes every turn, even after leaving the trade', () => {
    const game = inTrade('teacher', { rank: 1 });
    const opened = applyConquestAction(game, SIGNATURE);
    expect(opened.life!.classrooms).toEqual({ [HOME]: 1 });
    expect(errorOf(opened)).toBe('max_classrooms');
    const full = withLife(withPlayer(opened, { rank: 5 }), {
      classrooms: { [HOME]: MAX_CLASSROOMS_PER_PROVINCE },
    });
    expect(errorOf(full)).toBe('max_classrooms');
    const left = withPlayer(full, { path: 'worker' });
    const without = nextTurn(withLife(left, { classrooms: {} }));
    expect(home(nextTurn(left)).support.provinciales).toBeGreaterThan(home(without).support.provinciales);
  });

  it('union: a strike pays more the longer it holds, and can break', () => {
    const called = applyConquestAction(inTrade('union', { rank: 5 }), SIGNATURE);
    expect(called.life!.strike).toEqual({ province: HOME, since: 1 });
    expect(errorOf(called, choose('worker'))).toBe('strike_running');
    const neighbour: ConquestAction = { type: 'signature', province: home(called).adjacent[0]! };
    expect(errorOf(called, neighbour)).toBe('strike_running');

    const held = nextTurn(called);
    expect(held.life!.strike).not.toBeNull();
    expect(strikeRisk(held)).toBeGreaterThan(strikeRisk(called));
    const pay = (state: ConquestState) =>
      SIGNATURES.union!.preview({ ...state, turn: state.turn }, HOME).effect.funds!;
    expect(pay({ ...held, turn: 3 })).toBeGreaterThan(pay(held));
    const lifted = applyConquestAction(held, SIGNATURE);
    expect(lifted.life!.strike).toBeNull();
    expect(lifted.player.funds).toBeGreaterThan(held.player.funds);
    expect(home(lifted).unrest).toBeLessThan(home(held).unrest);

    const armed = { ...held, cells: 4 };
    expect(errorOf(armed, { type: 'civil_war' })).toBe('strike_running');
    expect(errorOf(applyConquestAction(armed, SIGNATURE), { type: 'civil_war' })).toBeNull();

    const broke = nextTurn(withPlayer(called, { funds: 0, office: 'civilian' }));
    expect(broke.life!.strike).toBeNull();
    expect(home(broke).unrest).toBeLessThanOrEqual(home(called).unrest);
    expect(broke.player.renown).toBeLessThan(called.player.renown);
    expect(broke.log).toContainEqual({ turn: 1, kind: 'strike', province: HOME, step: 'broken' });
  });

  it('journalist: a story sinks the governor, wears down their government and makes enemies', () => {
    const game = inTrade('journalist');
    const { governor } = home(game);
    expect(errorOf(withPlayer(game, { party: governor }))).toBe('bad_target');
    expect(errorOf(withPlayer(game, { allies: [governor] }))).toBe('bad_target');
    const governed = withPlayer(
      {
        ...game,
        politics: { ...game.politics!, government: { party: governor as 'ucr', name: 'Alguien' } },
      },
      { party: null },
    );
    const next = applyConquestAction(governed, SIGNATURE);
    expect(home(next).support[governor]).toBeLessThan(home(game).support[governor]);
    expect(next.politics!.wear[governor]).toBeGreaterThan(0);
    expect(next.player.security).toBe(game.player.security - 8);
  });

  it('athlete: fame comes early, fades later, and a charity match needs a rest', () => {
    const game = inTrade('athlete');
    expect(applyConquestAction(game, WORK).player.renown).toBe(game.player.renown + 5);
    const fade = (turn: number) => tradeUpkeep({ ...game, turn }).renown ?? 0;
    expect(fade(8)).toBe(0);
    expect(fade(12)).toBe(-2);
    expect(fade(20)).toBeLessThan(fade(12));
    const played = applyConquestAction(game, SIGNATURE);
    expect(played.player.funds).toBeGreaterThan(100);
    expect(errorOf(played)).toBe('signature_cooldown');
    expect(errorOf({ ...played, turn: 5 })).toBeNull();
  });

  it('worker: reopens a factory from the first day, for the barrio and a little for the country', () => {
    const game = inTrade('worker', { rank: 0 });
    const angry = { ...game, provinces: { ...game.provinces, [HOME]: { ...home(game), unrest: 40 } } };
    const next = applyConquestAction(angry, SIGNATURE);
    expect(next.player.funds).toBe(92);
    expect(home(next).unrest).toBe(35);
    expect(home(next).support.provinciales).toBeGreaterThan(home(game).support.provinciales);
    expect(next.economy!.unemployment).toBeLessThan(game.economy!.unemployment);
    expect(errorOf(next)).toBe('signature_cooldown');
    expect(errorOf(withPlayer(game, { funds: 7 }))).toBe('needs_funds');
  });

  it('criminal: shops pay more to a feared name, and a hot one gets reported', () => {
    const collect = (player: Partial<ConquestPlayer>, seed = 7) =>
      applyConquestAction(inTrade('criminal', player, seed), SIGNATURE);
    expect(errorOf(inTrade('criminal', { rank: 0 }))).toBe('needs_rank');
    const cold = collect({ rank: 1 });
    expect(cold.player.funds).toBeGreaterThan(100);
    expect(cold.player.heat).toBeGreaterThan(0);
    expect(home(cold).unrest).toBeGreaterThan(home(inTrade('criminal')).unrest);
    expect(collect({ rank: 4 }).player.funds).toBeGreaterThan(cold.player.funds);
    const burning = Array.from({ length: 30 }, (_, seed) => collect({ heat: 75 }, seed));
    const reported = burning.filter(({ log }) => log.some(({ kind }) => kind === 'botched'));
    expect(reported.length).toBeGreaterThan(5);
    expect(reported.length).toBeLessThan(25);
    expect(reported[0]!.player.funds).toBeLessThan(100);
  });

  it('influencer: a stream moves the whole country, up or down', () => {
    const streams = Array.from({ length: 30 }, (_, seed) => {
      const game = inTrade('influencer', { renown: 30 }, seed);
      const next = applyConquestAction(game, SIGNATURE);
      const log = next.log.at(-1)!;
      const viral = log.kind === 'stream' && log.viral;
      const moved = next.provinces[AWAY]!.support.provinciales - game.provinces[AWAY]!.support.provinciales;
      expect(Math.sign(moved)).toBe(viral ? 1 : -1);
      expect(next.player.renown).toBe(viral ? 36 : 22);
      return viral;
    });
    expect(streams).toContain(true);
    expect(streams).toContain(false);
  });
});

describe('a life of several trades', () => {
  it('charges for the change, keeps part of the name and makes the player settle in', () => {
    const first = applyConquestAction(newGame(), choose('doctor'));
    expect(first.player.funds).toBe(newGame().player.funds);
    expect(errorOf(first, choose('teacher'))).toBe('path_cooldown');
    const ready = withPlayer({ ...first, turn: 1 + TRADE_COOLDOWN }, { rank: 3, renown: 30, funds: 50 });
    expect(errorOf(withPlayer(ready, { funds: 9 }), choose('teacher'))).toBe('needs_funds');
    const changed = applyConquestAction(ready, choose('teacher'));
    expect(changed.player).toMatchObject({ path: 'teacher', rank: 1, renown: 24, funds: 40 });
    expect(lifeHistory(changed)).toEqual([
      { trade: 'doctor', from: 1, to: 6, rank: 3, isCurrent: false },
      { trade: 'teacher', from: 6, to: 6, rank: 1, isCurrent: true },
    ]);
  });

  it('remembers half of a trade the player comes back to', () => {
    const chapters = [{ trade: 'spy' as const, from: 1, to: 8, rank: 5 }];
    const back = withLife(newGame(), { chapters });
    expect(startingRank(back, 'spy')).toBe(2);
    expect(startingRank(back, 'journalist')).toBe(1);
    expect(startingRank(back, 'athlete')).toBe(0);
  });

  it('keeps the highest rank even when it is lost later', () => {
    const owner = applyConquestAction(inTrade('business', { rank: 3 }), WORK);
    expect(owner.player.rank).toBe(4);
    const sold = applyConquestAction(owner, { type: 'move_capital', move: 'withdraw' });
    expect(sold.player.rank).toBe(3);
    expect(lifeHistory(sold).at(-1)!.rank).toBe(4);
  });

  it('closes the armed and secret services to anyone who served time', () => {
    const arrested = {
      ...withPlayer(newGame(), { heat: 70, funds: 60 }),
      pendingEvent: { cardId: 'arrest', province: HOME },
    };
    const bribed = applyConquestAction(arrested, { type: 'resolve_event', choice: 0 });
    const jailed = applyConquestAction(arrested, { type: 'resolve_event', choice: 1 });
    for (const trade of ['police', 'military', 'spy'] as const) {
      expect(errorOf(bribed, choose(trade)), trade).toBeNull();
      expect(errorOf(jailed, choose(trade)), trade).toBe('has_record');
    }
    expect(errorOf(jailed, choose('teacher'))).toBeNull();
  });
});

describe('saves with a life story', () => {
  const stored = (game: unknown) => parseConquestSave(JSON.parse(JSON.stringify(game)))?.game;

  it('starts the story from the current trade in games from before it', () => {
    const { life: _life, ...old } = withPlayer(newGame(), { path: 'spy', rank: 2 });
    expect(stored({ ...old, turn: 9 })!.life).toMatchObject({
      chapters: [{ trade: 'spy', from: 1, to: null, rank: 2 }],
      convicted: false,
    });
    const { life: _none, ...jobless } = newGame();
    expect(stored(jobless)!.life!.chapters).toEqual([]);
    const save = parseConquestSave({ game: old, record: { ticketId: null, setup: {}, moves: [] } });
    expect(save!.record).toBeNull();
  });

  it('refuses a story the game cannot hold', () => {
    const game = inTrade('union');
    const [chapter] = game.life!.chapters;
    expect(stored(game)).toEqual(game);
    const broken: Record<string, unknown>[] = [
      { chapters: [] },
      { chapters: [{ ...chapter, trade: 'none' }] },
      { chapters: [{ ...chapter, trade: 'doctor' }] },
      { chapters: [{ ...chapter, rank: 6 }] },
      { chapters: [{ ...chapter, to: 3 }] },
      { chapters: [chapter, chapter] },
      { chapters: Array.from({ length: 41 }, () => ({ ...chapter, to: 2 })) },
      { changeReadyAt: -1 },
      { signatureReadyAt: 'now' },
      { classrooms: { [HOME]: 3 } },
      { classrooms: { '99': 1 } },
      { strike: { province: 'constructor', since: 1 } },
      { strike: { province: HOME, since: -1 } },
      { convicted: 'no' },
    ];
    for (const change of broken)
      expect(stored({ ...game, life: { ...game.life, ...change } }), JSON.stringify(change)).toBeUndefined();
    expect(stored({ ...game, life: 'story' })).toBeUndefined();
  });

  it('refuses life news with unknown trades, provinces or outcomes', () => {
    const game = newGame();
    for (const entry of [
      { kind: 'trade', trade: 'toString' },
      { kind: 'strike', province: HOME, step: 'won' },
      { kind: 'expose', province: '99' },
      { kind: 'stream', viral: 1 },
    ])
      expect(stored({ ...game, log: [{ turn: 1, ...entry }] }), JSON.stringify(entry)).toBeUndefined();
    const real = { turn: 1, kind: 'strike', province: HOME, step: 'broken' };
    expect(stored({ ...game, log: [real] })!.log).toEqual([real]);
  });
});

describe('cards that move the country while the player governs', () => {
  it('never leave a president with a national card nobody can answer', () => {
    // On this seed a union leader in office answers the general strike with a national card waiting.
    expect(playPath(169, 'union').isOver).toBe(true);
  });
});

describe('trade and era texts', () => {
  it('has every string in both languages', () => {
    const errors = [
      'path_cooldown',
      'has_record',
      'strike_running',
      'signature_cooldown',
      'max_classrooms',
      'bad_target',
    ];
    const keys = [
      ...[...TRADE_CARDS, ...ERA_CARDS].flatMap(({ id }) =>
        ['title', 'body', 'a', 'b'].map((part) => `conquest.card.${id}.${part}`),
      ),
      ...CONQUEST_TRADES.flatMap((trade) => [`conquest.path.${trade}`, `conquest.path.good.${trade}`]),
      ...[...NEW_TRADES, 'worker', 'criminal'].flatMap((trade) => [
        `conquest.action.work.${trade}`,
        `conquest.signature.${trade}`,
        `conquest.signature.${trade}.hint`,
      ]),
      ...TRADE_GROUPS.map((group) => `conquest.path.group.${group}`),
      ...errors.map((error) => `conquest.error.${error}`),
    ];
    for (const key of keys) {
      expect(es[key], key).toBeTruthy();
      expect(en[key], key).toBeTruthy();
    }
    expect(CONQUEST_PROVINCE_IDS).toContain(HOME);
  });
});
