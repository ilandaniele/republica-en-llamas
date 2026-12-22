import { describe, expect, it } from 'vitest';
import {
  ARREST_HEAT,
  CONQUEST_PATH_COSTS,
  CONQUEST_TRADES,
  MAX_PATH_RANK,
  applyConquestAction,
  botchChance,
  commandedProvinces,
  conquestActionError,
  createConquestGame,
  en,
  endConquestTurn,
  es,
  getConquestCard,
  syncPresidency,
  troopCommandLimit,
  withCareerDefaults,
} from '../index.js';
import type { ConquestAction, ConquestPlayer, ConquestProvince, ConquestState } from '../index.js';

const HOME = '50';

function newGame(seed = 7, warMode = false): ConquestState {
  return createConquestGame(seed, { playerName: 'Rocío', home: HOME, warMode });
}

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function withProvince(state: ConquestState, id: string, province: Partial<ConquestProvince>): ConquestState {
  return { ...state, provinces: { ...state.provinces, [id]: { ...state.provinces[id]!, ...province } } };
}

const WORK: ConquestAction = { type: 'work' };

/** Works once on many seeds and returns how many of them gained a rank. */
function promotions(player: Partial<ConquestPlayer>): number {
  return Array.from({ length: 40 }, (_, seed) => {
    const before = withPlayer(newGame(seed), { funds: 100, ...player });
    return applyConquestAction(before, WORK).player.rank - before.player.rank;
  }).filter((gain) => gain === 1).length;
}

const neighbour = (state: ConquestState) => state.provinces[HOME]!.adjacent[0]!;

describe('conquest career paths', () => {
  it('starts every player without a path, rank or heat', () => {
    expect(newGame().player).toMatchObject({ path: 'none', rank: 0, heat: 0 });
    const president = createConquestGame(7, {
      playerName: 'Rocío',
      home: HOME,
      scenarioId: 'convertibilidad',
      startAs: 'president',
    });
    expect(president.player).toMatchObject({ path: 'none', rank: 0, heat: 0 });
  });

  it('fills the path fields that old saves lack', () => {
    const { path: _path, rank: _rank, heat: _heat, ...old } = newGame().player;
    expect(withCareerDefaults(old as ConquestPlayer)).toMatchObject({ path: 'none', rank: 0, heat: 0 });
    const kept = withCareerDefaults({ ...newGame().player, path: 'spy', rank: 3, heat: 20 });
    expect(kept).toMatchObject({ path: 'spy', rank: 3, heat: 20 });
  });

  it('chooses a trade, resets the rank and spends an action', () => {
    const game = withPlayer(newGame(), { path: 'worker', rank: 4 });
    const next = applyConquestAction(game, { type: 'choose_path', path: 'criminal' });
    expect(next.player).toMatchObject({ path: 'criminal', rank: 0 });
    expect(next.actionPoints).toBe(game.actionPoints - 1);
    expect(conquestActionError(next, { type: 'choose_path', path: 'criminal' })).toBe('same_path');
    expect(conquestActionError(game, { type: 'choose_path', path: 'none' as never })).toBe('bad_path');
  });

  it('needs a trade to work', () => {
    expect(conquestActionError(newGame(), WORK)).toBe('needs_path');
  });

  it('pays a worker a wage and a little renown', () => {
    const game = withPlayer(newGame(), { path: 'worker' });
    const next = applyConquestAction(game, WORK);
    expect(next.player.funds).toBe(game.player.funds + 8);
    expect(next.player.renown).toBe(game.player.renown + 1);
    expect(next.player.rank).toBe(0);
  });

  it('lets a business grow its rank for funds, up to the top rank', () => {
    const game = withPlayer(newGame(), { path: 'business', funds: 50 });
    const next = applyConquestAction(game, WORK);
    expect(next.player).toMatchObject({ funds: 50 - CONQUEST_PATH_COSTS.business, rank: 1 });
    expect(conquestActionError(withPlayer(game, { funds: 19 }), WORK)).toBe('needs_funds');
    expect(conquestActionError(withPlayer(game, { rank: MAX_PATH_RANK }), WORK)).toBe('max_rank');
  });

  it('pays business dividends every turn', () => {
    const game = withPlayer(newGame(), { path: 'business', rank: 3, funds: 10 });
    const civilian = endConquestTurn(withPlayer(game, { path: 'worker' }));
    const owner = endConquestTurn(game);
    expect(owner.player.funds - civilian.player.funds).toBe(12);
  });

  it('promotes soldiers and police officers about half the time', () => {
    const renownPerShift = { military: 1, police: 2 };
    for (const path of ['military', 'police'] as const) {
      const game = withPlayer(newGame(), { path });
      const next = applyConquestAction(game, WORK);
      expect(next.player.funds).toBe(game.player.funds + 2);
      expect(next.player.renown).toBe(game.player.renown + renownPerShift[path]);
      const promoted = promotions({ path });
      expect(promoted).toBeGreaterThan(10);
      expect(promoted).toBeLessThan(30);
    }
    expect(promotions({ path: 'military', rank: MAX_PATH_RANK })).toBe(0);
  });

  it('sends a new spy to the intelligence course before any field work', () => {
    const game = withPlayer(newGame(), { path: 'spy', funds: 40 });
    const course = applyConquestAction(game, WORK);
    expect(course.player).toMatchObject({ rank: 1, funds: 40 - CONQUEST_PATH_COSTS.spyCourse });
    expect(conquestActionError(withPlayer(game, { funds: 14 }), WORK)).toBe('needs_funds');
    const field = applyConquestAction({ ...course, actionPoints: 3 }, WORK);
    expect(field.player.funds).toBe(course.player.funds + 4);
    const promoted = promotions({ path: 'spy', rank: 1 });
    expect(promoted).toBeGreaterThan(5);
    expect(promoted).toBeLessThan(28);
  });

  it('pays crime well but draws heat', () => {
    const game = withPlayer(newGame(), { path: 'criminal' });
    const next = applyConquestAction(game, WORK);
    expect(next.player.funds).toBe(game.player.funds + 18);
    expect(next.player.renown).toBe(game.player.renown + 2);
    expect(next.player.heat).toBe(15);
    expect(applyConquestAction(withPlayer(game, { heat: 95 }), WORK).player.heat).toBe(100);
    expect(promotions({ path: 'criminal' })).toBeGreaterThan(5);
  });

  it('makes crime riskier the hotter the player is', () => {
    const botched = (heat: number) =>
      Array.from({ length: 60 }, (_, seed) => {
        const game = withPlayer(newGame(seed), { path: 'criminal', heat, renown: 10 });
        const next = applyConquestAction(game, WORK);
        const failed = next.log.some((entry) => entry.kind === 'botched');
        expect(next.player.funds).toBe(game.player.funds + (failed ? -10 : 18));
        expect(next.player.renown).toBe(failed ? 8 : 12);
        return failed;
      }).filter(Boolean).length;
    expect(botched(0)).toBe(0);
    expect(botched(30)).toBeGreaterThan(3);
    expect(botched(90)).toBeGreaterThan(botched(30));
    expect(botchChance(withPlayer(newGame(), { path: 'worker', heat: 90 }).player)).toBe(0);
  });

  it('lets a business invest in a province', () => {
    const game = withProvince(
      withPlayer(newGame(), { path: 'business', rank: 1, funds: 40, party: 'pj' }),
      HOME,
      {
        unrest: 30,
      },
    );
    const next = applyConquestAction(game, { type: 'invest', province: HOME });
    expect(next.provinces[HOME]!.unrest).toBe(22);
    expect(next.provinces[HOME]!.support.pj).toBeCloseTo(game.provinces[HOME]!.support.pj + 2, 0);
    expect(next.player.funds).toBe(40 - CONQUEST_PATH_COSTS.invest);
  });

  it('checks the invest rules', () => {
    const game = withPlayer(newGame(), { path: 'business', rank: 1, funds: 40 });
    const invest = (province: string): ConquestAction => ({ type: 'invest', province });
    expect(conquestActionError(withPlayer(game, { path: 'worker' }), invest(HOME))).toBe('needs_path');
    expect(conquestActionError(withPlayer(game, { rank: 0 }), invest(HOME))).toBe('needs_rank');
    expect(conquestActionError(withPlayer(game, { funds: 24 }), invest(HOME))).toBe('needs_funds');
    expect(conquestActionError(game, invest('02'))).toBe('out_of_reach');
    const noParty = applyConquestAction(game, invest(HOME));
    expect(noParty.provinces[HOME]!.support).toEqual(game.provinces[HOME]!.support);
  });

  it('cheers the markets when a president invests', () => {
    const base = withPlayer(newGame(), { party: 'pj', office: 'presidente', renown: 80 });
    const game = withPlayer(syncPresidency(base), { path: 'business', rank: 1, funds: 40 });
    const before = game.presidency!.game.economic.marketConfidence;
    const next = applyConquestAction(game, { type: 'invest', province: HOME });
    expect(next.presidency!.game.economic.marketConfidence).toBe(Math.min(100, before + 1));
    expect(game.presidency!.game.economic.marketConfidence).toBe(before);
  });

  it('lets a trained spy hurt the governing party', () => {
    const game = withProvince(withPlayer(newGame(), { path: 'spy', rank: 1, party: 'ucr' }), HOME, {
      governor: 'pj',
    });
    const next = applyConquestAction(game, { type: 'spy_on', province: HOME });
    expect(next.provinces[HOME]!.support.pj).toBeCloseTo(game.provinces[HOME]!.support.pj - 3, 0);
    expect(next.player.heat).toBe(5);
    const spy = (state: ConquestState) => conquestActionError(state, { type: 'spy_on', province: HOME });
    expect(spy(withPlayer(game, { rank: 0 }))).toBe('needs_rank');
    expect(spy(withPlayer(game, { path: 'police' }))).toBe('needs_path');
    expect(spy(withPlayer(game, { party: 'pj' }))).toBe('bad_party');
  });

  it('cools heat by 3 every turn', () => {
    expect(endConquestTurn(withPlayer(newGame(), { heat: 20 })).player.heat).toBe(17);
    expect(endConquestTurn(withPlayer(newGame(), { heat: 2 })).player.heat).toBe(0);
  });
});

describe('conquest troop command by path', () => {
  const war = () => withProvince(newGame(7, true), HOME, { force: 'state', troops: 6 });

  it('gives no command to a junior officer', () => {
    const game = withPlayer(war(), { path: 'military', rank: 1 });
    expect(commandedProvinces(game)).toEqual([]);
    expect(troopCommandLimit(game)).toBe(0);
  });

  it('gives a mid-rank officer the home province only', () => {
    for (const path of ['military', 'police'] as const) {
      const game = withPlayer(war(), { path, rank: 3 });
      expect(commandedProvinces(game)).toEqual([HOME]);
      expect(troopCommandLimit(game)).toBe(2);
      expect(
        conquestActionError(withPlayer(game, { funds: 50 }), { type: 'train_troops', province: HOME }),
      ).toBeNull();
    }
    expect(commandedProvinces(withPlayer(war(), { path: 'spy', rank: 5 }))).toEqual([]);
  });

  it('extends a senior officer to the state-held neighbours', () => {
    const game = withProvince(withPlayer(war(), { path: 'military', rank: 4 }), neighbour(war()), {
      force: 'rebels',
    });
    const commanded = commandedProvinces(game);
    expect(commanded[0]).toBe(HOME);
    expect(commanded).not.toContain(neighbour(war()));
    const stateNeighbours = game.provinces[HOME]!.adjacent.filter(
      (id) => game.provinces[id]!.force === 'state',
    );
    expect(commanded).toHaveLength(1 + stateNeighbours.length);
    expect(troopCommandLimit(game)).toBe(3);
  });

  it('keeps the larger of office and rank command', () => {
    const game = withPlayer(war(), { path: 'police', rank: 2, office: 'diputado', party: 'pj' });
    expect(troopCommandLimit(game)).toBe(3);
    expect(commandedProvinces(game)).toEqual([HOME]);
  });

  it('needs war mode for any command', () => {
    expect(commandedProvinces(withPlayer(newGame(), { path: 'military', rank: 5 }))).toEqual([]);
  });

  it('lets a known party leader arm rebels holding the home province', () => {
    const leader = withProvince(withPlayer(war(), { party: 'pj', renown: 40, funds: 50 }), HOME, {
      force: 'rebels',
    });
    const train: ConquestAction = { type: 'train_troops', province: HOME };
    expect(conquestActionError(leader, train)).toBeNull();
    expect(applyConquestAction(leader, train).provinces[HOME]!.troops).toBeGreaterThan(6);
    expect(conquestActionError(withPlayer(leader, { renown: 39 }), train)).toBe('not_commanded');
    expect(conquestActionError(withPlayer(leader, { party: null }), train)).toBe('not_commanded');
    expect(conquestActionError(withProvince(leader, HOME, { force: 'state' }), train)).toBe('not_commanded');
    const away = withProvince(leader, neighbour(leader), { force: 'rebels' });
    expect(conquestActionError(away, { type: 'train_troops', province: neighbour(leader) })).toBe(
      'not_commanded',
    );
  });
});

describe('conquest path cards', () => {
  it('draws an arrest only when the heat is high', () => {
    const arrest = getConquestCard('arrest');
    expect(arrest.weight(withPlayer(newGame(), { heat: ARREST_HEAT - 1 }))).toBe(0);
    expect(arrest.weight(withPlayer(newGame(), { heat: ARREST_HEAT }))).toBeGreaterThan(1);
  });

  it('resolves an arrest with a bribe or with time inside', () => {
    const jailed = { ...withPlayer(newGame(), { heat: 70, funds: 40, renown: 10, security: 30 }) };
    const pending = { ...jailed, pendingEvent: { cardId: 'arrest', province: HOME } };
    const bribe = applyConquestAction(pending, { type: 'resolve_event', choice: 0 });
    expect(bribe.player).toMatchObject({ funds: 10, heat: 40 });
    const time = applyConquestAction(pending, { type: 'resolve_event', choice: 1 });
    expect(time.player).toMatchObject({ renown: 5, heat: 20, security: 20 });
    const broke = { ...pending, player: { ...pending.player, funds: 29 } };
    expect(conquestActionError(broke, { type: 'resolve_event', choice: 0 })).toBe('no_event');
  });

  it('offers promotions to officers and big deals to established businesses', () => {
    const promotion = getConquestCard('promotion');
    expect(promotion.weight(withPlayer(newGame(), { path: 'police', rank: 0 }))).toBe(0);
    expect(promotion.weight(withPlayer(newGame(), { path: 'military', rank: 1 }))).toBeGreaterThan(0);
    expect(promotion.weight(withPlayer(newGame(), { path: 'spy', rank: 3 }))).toBe(0);
    const deal = getConquestCard('big_deal');
    expect(deal.weight(withPlayer(newGame(), { path: 'business', rank: 1 }))).toBe(0);
    expect(deal.weight(withPlayer(newGame(), { path: 'business', rank: 2 }))).toBeGreaterThan(0);

    const officer = withPlayer(newGame(), { path: 'military', rank: 2, security: 30 });
    const posted = applyConquestAction(
      { ...officer, pendingEvent: { cardId: 'promotion', province: HOME } },
      { type: 'resolve_event', choice: 0 },
    );
    expect(posted.player).toMatchObject({ rank: 3, security: 25 });
    const top = withPlayer(officer, { rank: MAX_PATH_RANK });
    const capped = applyConquestAction(
      { ...top, pendingEvent: { cardId: 'promotion', province: HOME } },
      { type: 'resolve_event', choice: 0 },
    );
    expect(capped.player.rank).toBe(MAX_PATH_RANK);

    const owner = withProvince(withPlayer(newGame(), { path: 'business', rank: 2 }), HOME, { unrest: 20 });
    const signed = applyConquestAction(
      { ...owner, pendingEvent: { cardId: 'big_deal', province: HOME } },
      { type: 'resolve_event', choice: 0 },
    );
    expect(signed.player.funds).toBe(owner.player.funds + 30);
    expect(signed.provinces[HOME]!.unrest).toBe(25);
  });

  it('translates every path string in both languages', () => {
    const keys = [
      ...CONQUEST_TRADES.flatMap((trade) => [`conquest.path.${trade}`, `conquest.action.work.${trade}`]),
      'conquest.action.work.spyCourse',
      ...['arrest', 'promotion', 'big_deal'].flatMap((id) =>
        ['title', 'body', 'a', 'b'].map((part) => `conquest.card.${id}.${part}`),
      ),
      ...['bad_path', 'same_path', 'needs_path', 'needs_rank', 'max_rank'].map((e) => `conquest.error.${e}`),
    ];
    for (const key of keys) {
      expect(es[key], key).toBeTruthy();
      expect(en[key], key).toBeTruthy();
    }
  });
});
