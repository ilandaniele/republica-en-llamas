import { describe, expect, it } from 'vitest';
import {
  CONQUEST_CARDS,
  ECONOMIC_MEASURES,
  ECONOMIC_MEASURE_IDS,
  MEASURE_BILL_TURNS,
  applyConquestAction,
  backfireChance,
  capitalMove,
  conquestActionError,
  createConquestGame,
  createConquestMatch,
  en,
  endConquestTurn,
  es,
  getConquestCard,
  measureCooldown,
  nationalEconomy,
  neighbourCountry,
  parseConquestMatchAction,
  policesProvince,
  seatView,
  syncPresidency,
  triggerConquestEvent,
  unrestLevel,
} from '../index.js';
import type {
  ConquestAction,
  ConquestPlayer,
  ConquestProvince,
  ConquestState,
  EconomicMeasure,
} from '../index.js';

const HOME = '50';
const REPRESS: ConquestAction = { type: 'handle_protest', province: HOME, method: 'repress' };
const NEGOTIATE: ConquestAction = { type: 'handle_protest', province: HOME, method: 'negotiate' };

const newGame = (seed = 7, warMode = false) =>
  createConquestGame(seed, { playerName: 'Rocío', home: HOME, warMode, electionEvery: 99 });

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function withProvince(state: ConquestState, id: string, province: Partial<ConquestProvince>): ConquestState {
  return { ...state, provinces: { ...state.provinces, [id]: { ...state.provinces[id]!, ...province } } };
}

const president = (seed = 7) =>
  syncPresidency(withPlayer(newGame(seed), { party: 'pj', office: 'presidente', renown: 80, funds: 100 }));

const take = (measure: EconomicMeasure): ConquestAction => ({ type: 'economic_measure', measure });
const averageUnrest = (state: ConquestState) =>
  Object.values(state.provinces).reduce((sum, p) => sum + p.unrest, 0) / 24;
const partySupport = (state: ConquestState) =>
  Object.values(state.provinces).reduce((sum, p) => sum + p.support.pj, 0);

/** Closes turns with every card out of the way. */
function pass(state: ConquestState, turns: number): ConquestState {
  let next = state;
  for (let turn = 0; turn < turns; turn += 1)
    next = endConquestTurn({
      ...next,
      pendingEvent: null,
      ...(next.presidency && { presidency: { ...next.presidency, cardId: null } }),
    });
  return next;
}

describe('conquest economic measures', () => {
  it('are for the president only and cost an action', () => {
    for (const measure of ECONOMIC_MEASURE_IDS) {
      expect(conquestActionError(newGame(), take(measure))).toBe('not_president');
      expect(conquestActionError(president(), take(measure))).toBeNull();
    }
    expect(applyConquestAction(president(), take('print_money')).actionPoints).toBe(1);
    expect(conquestActionError(president(), take('nope' as EconomicMeasure))).toBe('bad_decision');
  });

  it('move the classic government figures at once', () => {
    const before = president();
    const after = applyConquestAction(before, take('raise_rates'));
    const { now } = ECONOMIC_MEASURES.raise_rates;
    const change = (key: 'inflation' | 'dollar' | 'unemployment') =>
      nationalEconomy(after)![key] - nationalEconomy(before)![key];
    expect(change('inflation')).toBeCloseTo(now.inflation!);
    expect(change('dollar')).toBeCloseTo(now.dollar!);
    expect(change('unemployment')).toBeCloseTo(now.unemployment!);
    expect(after.presidency!.game.political.popularity).toBe(
      before.presidency!.game.political.popularity + now.approval!,
    );
  });

  it('calm the street now and send the bill later', () => {
    const printed = applyConquestAction(president(), take('print_money'));
    expect(averageUnrest(printed)).toBeLessThan(averageUnrest(president()));
    expect(printed.economy!.bills).toEqual([{ measure: 'print_money', due: 1 + MEASURE_BILL_TURNS }]);
    const waiting = pass(printed, MEASURE_BILL_TURNS);
    expect(waiting.log.some((entry) => entry.kind === 'bill')).toBe(false);
    const { bills: _bills, ...rest } = waiting.economy!;
    const billed = pass(waiting, 1);
    const spared = pass({ ...waiting, economy: { ...rest, bills: [] } }, 1);
    expect(billed.log).toContainEqual({ turn: 4, kind: 'bill', measure: 'print_money' });
    expect(billed.economy!.bills).toEqual([]);
    expect(nationalEconomy(billed)!.inflation).toBeGreaterThan(nationalEconomy(spared)!.inflation + 10);
  });

  it('cannot be repeated until they have worked', () => {
    const printed = applyConquestAction(president(), take('print_money'));
    expect(conquestActionError(printed, take('print_money'))).toBe('cooldown');
    expect(measureCooldown(printed, 'print_money')).toBe(4);
    expect(conquestActionError(printed, take('raise_rates'))).toBeNull();
    expect(measureCooldown({ ...printed, turn: 5 }, 'print_money')).toBe(0);
  });

  it('move taxes both ways: the treasury against the street and the markets', () => {
    const base = president();
    const raised = applyConquestAction(base, take('raise_taxes'));
    const cut = applyConquestAction(base, take('lower_taxes'));
    const figures = (state: ConquestState) => {
      const { political, economic } = state.presidency!.game;
      return {
        deficit: economic.publicDeficit,
        approval: political.popularity,
        markets: economic.marketConfidence,
        unrest: averageUnrest(state),
      };
    };
    const [before, up, down] = [base, raised, cut].map(figures) as [
      ReturnType<typeof figures>,
      ReturnType<typeof figures>,
      ReturnType<typeof figures>,
    ];
    expect(up.deficit).toBeLessThan(before.deficit);
    expect(up.approval).toBeLessThan(before.approval);
    expect(up.unrest).toBeGreaterThan(before.unrest);
    expect(up.markets).toBeLessThan(before.markets);
    expect(down.deficit).toBeGreaterThan(before.deficit);
    expect(down.approval).toBeGreaterThan(before.approval);
    expect(down.unrest).toBeLessThan(before.unrest);
    expect(down.markets).toBeGreaterThan(before.markets);
  });

  it('do not let taxes go up and down at once', () => {
    const raised = applyConquestAction(president(), take('raise_taxes'));
    expect(conquestActionError(raised, take('lower_taxes'))).toBe('cooldown');
    expect(measureCooldown(raised, 'lower_taxes')).toBe(measureCooldown(raised, 'raise_taxes'));
    expect(conquestActionError(raised, take('raise_rates'))).toBeNull();
    const { now, later } = ECONOMIC_MEASURES.raise_taxes;
    const undone = ECONOMIC_MEASURES.lower_taxes;
    expect(now.deficit! + later.deficit! + undone.now.deficit! + undone.later.deficit!).toBeGreaterThan(-3);
  });

  it('refuse to spend without a treasury', () => {
    const base = president();
    const { game } = base.presidency!;
    const broke = {
      ...base,
      presidency: {
        ...base.presidency!,
        game: { ...game, economic: { ...game.economic, publicDeficit: 85 } },
      },
    };
    expect(conquestActionError(broke, take('public_works'))).toBe('no_treasury');
    expect(conquestActionError(broke, take('subsidies'))).toBe('no_treasury');
    expect(conquestActionError(broke, take('lower_taxes'))).toBe('no_treasury');
    expect(conquestActionError(broke, take('raise_taxes'))).toBeNull();
    expect(conquestActionError(broke, take('print_money'))).toBeNull();
  });

  it('impose currency controls that wear the country down until lifted', () => {
    const controlled = applyConquestAction(president(), take('currency_controls'));
    expect(controlled.economy!.controls).toBe(true);
    expect(nationalEconomy(controlled)!.dollar).toBeLessThan(nationalEconomy(president())!.dollar);
    const free = { ...controlled, economy: { ...controlled.economy!, controls: false } };
    const markets = (state: ConquestState) => state.presidency!.game.economic.marketConfidence;
    expect(markets(pass(controlled, 1))).toBeLessThan(markets(pass(free, 1)));
    const lifted = applyConquestAction({ ...controlled, turn: 5 }, take('currency_controls'));
    expect(lifted.economy!.controls).toBe(false);
    expect(nationalEconomy(lifted)!.dollar).toBeGreaterThan(nationalEconomy(controlled)!.dollar);
    expect(lifted.log.at(-1)).toMatchObject({ kind: 'controls_lifted' });
  });
});

describe('conquest business capital', () => {
  const owner = (player: Partial<ConquestPlayer> = {}) =>
    withPlayer(newGame(), { path: 'business', rank: 3, funds: 90, renown: 20, ...player });
  const move = (direction: 'inject' | 'withdraw'): ConquestAction => ({
    type: 'move_capital',
    move: direction,
  });

  it('is for established business owners', () => {
    expect(conquestActionError(owner({ path: 'worker' }), move('inject'))).toBe('needs_path');
    expect(conquestActionError(owner({ rank: 2 }), move('inject'))).toBe('needs_rank');
    expect(conquestActionError(owner({ funds: 5 }), move('inject'))).toBe('needs_funds');
    expect(conquestActionError(owner({ funds: 0 }), move('withdraw'))).toBeNull();
  });

  it('moves the economy both ways', () => {
    const before = nationalEconomy(owner())!;
    const injected = applyConquestAction(owner(), move('inject'));
    expect(nationalEconomy(injected)!.dollar).toBeLessThan(before.dollar);
    expect(injected.player).toMatchObject({ funds: 50, rank: 3, renown: 23 });
    const fled = applyConquestAction(owner(), move('withdraw'));
    expect(nationalEconomy(fled)!.dollar).toBeGreaterThan(before.dollar);
    expect(nationalEconomy(fled)!.inflation).toBeGreaterThan(before.inflation);
    expect(fled.player).toMatchObject({ funds: 115, rank: 2, renown: 15 });
  });

  it('scales with the fortune behind it', () => {
    const small = capitalMove(owner({ funds: 40 }).player, 'inject');
    const large = capitalMove(owner({ funds: 390, rank: 3 }).player, 'inject');
    expect(large.nation.dollar!).toBeLessThan(small.nation.dollar! * 3);
    expect(large.funds).toBeLessThan(small.funds * 3);
  });
});

describe('conquest unrest ladder', () => {
  it('climbs from calm to revolt', () => {
    expect([0, 34, 35, 44, 45, 59, 60, 100].map((unrest) => unrestLevel({ unrest }))).toEqual([
      'calm',
      'calm',
      'protest',
      'protest',
      'riot',
      'riot',
      'revolt',
      'revolt',
    ]);
  });

  it('lets the president declare and lift a state of siege at a price', () => {
    const siege = (active: boolean): ConquestAction => ({ type: 'state_of_siege', active });
    const calm = Object.keys(newGame().provinces).reduce(
      (state, id) => withProvince(state, id, { unrest: 25 }),
      president(),
    );
    expect(conquestActionError(newGame(), siege(true))).toBe('not_president');
    expect(conquestActionError(calm, siege(true))).toBe('too_calm');
    expect(conquestActionError(calm, siege(false))).toBe('no_siege');

    const hot = withProvince(calm, HOME, { unrest: 50 });
    const declared = applyConquestAction(hot, siege(true));
    expect(declared.siege).toBe(true);
    expect(averageUnrest(declared)).toBeLessThan(averageUnrest(hot) - 7);
    expect(partySupport(declared)).toBeLessThan(partySupport(hot));
    expect(conquestActionError(declared, siege(true))).toBe('siege_active');

    const under = pass(declared, 3);
    const without = pass({ ...declared, siege: false }, 3);
    expect(averageUnrest(under)).toBeLessThan(averageUnrest(without));
    expect(partySupport(under)).toBeLessThan(partySupport(without));
    expect(nationalEconomy(under)!.dollar).toBeGreaterThan(nationalEconomy(without)!.dollar);

    expect(applyConquestAction(declared, siege(false)).siege).toBeUndefined();
    expect(syncPresidency(withPlayer(declared, { office: 'civilian' })).siege).toBeUndefined();
  });
});

describe('conquest protests', () => {
  const governor = (seed = 7) =>
    withProvince(withPlayer(newGame(seed), { party: 'pj', office: 'gobernador', renown: 50 }), HOME, {
      unrest: 50,
    });

  it('are handled by whoever answers for the streets, even at peace', () => {
    expect(policesProvince(governor(), HOME)).toBe(true);
    expect(policesProvince(governor(), '02')).toBe(false);
    expect(policesProvince(president(), '02')).toBe(true);
    for (const office of ['civilian', 'intendente', 'diputado'] as const)
      expect(conquestActionError(withPlayer(governor(), { office }), REPRESS)).toBe('not_commanded');
    const officer = (path: 'military' | 'police' | 'spy', rank: number) =>
      conquestActionError(withPlayer(governor(), { office: 'civilian', path, rank }), REPRESS);
    expect(officer('police', 2)).toBeNull();
    expect(officer('military', 3)).toBeNull();
    expect(officer('police', 1)).toBe('not_commanded');
    expect(officer('spy', 5)).toBe('not_commanded');
    expect(conquestActionError(withProvince(governor(), HOME, { force: 'rebels' }), REPRESS)).toBe(
      'not_commanded',
    );
  });

  it('need a protest to handle, and funds to negotiate', () => {
    expect(conquestActionError(withProvince(governor(), HOME, { unrest: 20 }), REPRESS)).toBe('no_protest');
    expect(conquestActionError(withPlayer(governor(), { funds: 5 }), NEGOTIATE)).toBe('needs_funds');
    expect(conquestActionError(withPlayer(governor(), { funds: 5 }), REPRESS)).toBeNull();
  });

  it('calm down slowly by talking', () => {
    const talked = applyConquestAction(governor(), NEGOTIATE);
    expect(talked.provinces[HOME]!.unrest).toBe(40);
    expect(talked.player.funds).toBe(governor().player.funds - 12);
    expect(talked.provinces[HOME]!.support.pj).toBeGreaterThan(governor().provinces[HOME]!.support.pj);
  });

  it('drop at once under repression, for support and renown, and sometimes backfire', () => {
    const outcomes = Array.from({ length: 80 }, (_, seed) => {
      const before = governor(seed);
      const after = applyConquestAction(before, REPRESS);
      const entry = after.log.at(-1);
      const backfired = entry?.kind === 'protest' && entry.backfired;
      expect(after.provinces[HOME]!.unrest).toBe(backfired ? 62 : 30);
      expect(after.player.renown).toBe(backfired ? 44 : 47);
      expect(after.provinces[HOME]!.support.pj).toBeLessThan(before.provinces[HOME]!.support.pj);
      return backfired;
    }).filter(Boolean).length;
    expect(outcomes).toBeGreaterThan(14);
    expect(outcomes).toBeLessThan(45);
    const veteran = withPlayer(governor(), { path: 'police', rank: 5 }).player;
    expect(backfireChance(veteran)).toBeLessThan(backfireChance(governor().player) / 2);
  });
});

describe('conquest neighbouring countries', () => {
  const REACTIONS = ['refugees', 'foreign_aid'];
  const weights = (state: ConquestState) => REACTIONS.map((id) => getConquestCard(id).weight(state));

  it('stay out of a calm country and react to war or deep crisis', () => {
    const calm = Object.keys(newGame().provinces).reduce(
      (state, id) => withProvince(state, id, { unrest: 20 }),
      newGame(),
    );
    expect(weights(calm)).toEqual([0, 0]);
    expect(getConquestCard('incursion').weight(calm)).toBe(0);
    expect(weights({ ...calm, warMode: true }).every((weight) => weight > 0)).toBe(true);
    expect(getConquestCard('incursion').weight({ ...calm, warMode: true })).toBeGreaterThan(0);
    const wrecked = {
      ...calm,
      economy: { ...calm.economy!, inflation: 190, dollar: 95, unemployment: 30 },
    };
    expect(weights(wrecked).every((weight) => weight > 0)).toBe(true);
  });

  it('only touch border provinces', () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const before = newGame(seed, true);
      for (const id of [...REACTIONS, 'incursion']) {
        const drawn = triggerConquestEvent(before, id);
        const { province } = drawn.pendingEvent!;
        expect(neighbourCountry(province)).not.toBeNull();
        if (id === 'incursion') expect(drawn.provinces[province]!.force).toBe('foreign');
        if (id === 'refugees')
          expect(drawn.provinces[province]!.unrest).toBeGreaterThan(before.provinces[province]!.unrest);
      }
    }
    expect(neighbourCountry('14')).toBeNull();
  });
});

describe('conquest national systems online', () => {
  it('share the economy and the neighbours, and take national orders but no votes among them', () => {
    const match = createConquestMatch(3, {
      warMode: true,
      events: true,
      seats: [
        { id: 'a', name: 'A', home: '50', party: 'pj' },
        { id: 'b', name: 'B', home: '14', party: 'ucr' },
      ],
    });
    const view = seatView(match, 'a');
    expect(nationalEconomy(view)).toEqual(nationalEconomy(seatView(match, 'b')));
    for (const id of ['refugees', 'foreign_aid', 'incursion'])
      expect(getConquestCard(id).weight(view)).toBeGreaterThan(0);
    const orders = [
      REPRESS,
      take('print_money'),
      { type: 'state_of_siege', active: true },
      { type: 'move_capital', move: 'inject' },
      { type: 'public_duty', province: '50' },
      { type: 'break_alliance', party: 'ucr' },
    ];
    expect(orders.map(parseConquestMatchAction)).toEqual(orders);
    const solo = [
      { type: 'cast_vote', ballot: 'blank' },
      { type: 'join_party', party: 'pj' },
      { type: 'found_party', name: 'Frente', color: '#ffffff' },
      { type: 'end_turn' },
    ];
    expect(solo.map(parseConquestMatchAction)).toEqual(solo.map(() => null));
  });
});

describe('conquest national texts', () => {
  it('exist in both languages', () => {
    const national = Object.keys(es).filter((key) => /^conquest\.(economy|measure|capital|unrest)/.test(key));
    expect(national.length).toBeGreaterThan(20);
    const keys = [
      ...national,
      ...ECONOMIC_MEASURE_IDS.map((id) => `conquest.measure.${id}`),
      ...Object.values(ECONOMIC_MEASURES).flatMap(({ now, later }) =>
        Object.keys({ ...now, ...later }).map((key) => `conquest.nation.effect.${key}`),
      ),
      ...['calm', 'protest', 'riot', 'revolt'].map((level) => `conquest.unrest.${level}`),
      ...[
        'not_president',
        'cooldown',
        'no_treasury',
        'no_protest',
        'too_calm',
        'siege_active',
        'no_siege',
      ].map((error) => `conquest.error.${error}`),
      ...['chile', 'bolivia', 'paraguay', 'brasil'].map((country) => `conquest.country.${country}`),
      ...CONQUEST_CARDS.map((card) => `conquest.card.${card.id}.title`),
    ];
    for (const key of keys) {
      expect(es[key], key).toBeTruthy();
      expect(en[key], key).toBeTruthy();
    }
  });
});
