import { describe, expect, it } from 'vitest';
import {
  MAX_DEBT,
  RESPECT_TO_LEAD,
  WORLD_CARDS,
  actsHere,
  applyWorldAction,
  capitalCell,
  conquestActionError,
  costOfLiving,
  debtOf,
  endConquestTurn,
  gripIn,
  isDesperate,
  isInside,
  jailOf,
  leadsResistance,
  parseConquestSave,
  protectionIncome,
  provinceCrime,
  turnsInside,
  walletOf,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState } from '../../conquest/index.js';
import { runZones } from '../../conquest/world/group.js';
import { GATE_CARD, imprison, runJail, shiftJail } from '../../conquest/world/jail.js';
import { settleLiving } from '../../conquest/world/money.js';
import { plantGang, runTurf, shiftGrip } from '../../conquest/world/turf.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));
const poor = (funds = 0) => rich(answered(civilianGame()), funds);
const inmate = (turns = 6) => imprison(poor(30), turns);
const withRespect = (respect: number) => withWorldPart(inmate(), { jail: { ...jailOf(inmate())!, respect } });

function answer(state: ConquestState, id: string, option: string): ConquestState {
  const choice = WORLD_CARDS.find((card) => card.id === id)!.options.findIndex((o) => o.id === option);
  const dealt = withWorldPart(state, { cards: [{ id, cell: state.world!.hero.cell }] });
  return applyWorldAction(dealt, { type: 'answer', choice });
}
/** The same answer under many lucks. */
const lucks = (state: ConquestState, id: string, option: string) =>
  Array.from({ length: 60 }, (_, i) => answer({ ...state, rngStep: state.rngStep + i * 3 }, id, option));

describe('money', () => {
  it('goes from debt to plenty', () => {
    const cost = costOfLiving(poor());
    expect(cost).toBeGreaterThan(0);
    expect(walletOf(withWorldPart(poor(), { debt: 5 }))).toBe('debt');
    expect(walletOf(poor(cost - 1))).toBe('broke');
    expect(walletOf(poor(cost))).toBe('tight');
    expect(walletOf(poor(60))).toBe('steady');
    expect(walletOf(poor(200))).toBe('rich');
  });

  it('pays for living every turn, and what is missing is owed', () => {
    const cost = costOfLiving(poor());
    expect(settleLiving(poor(50)).player.funds).toBe(50 - costOfLiving(poor(50)));
    expect(costOfLiving(poor(200))).toBeGreaterThan(cost);
    const owing = settleLiving(poor(0));
    expect(debtOf(owing)).toBe(cost);
    expect(owing.log.at(-1)).toMatchObject({ news: 'in_debt' });
    expect(debtOf(settleLiving(withWorldPart(poor(0), { debt: MAX_DEBT })))).toBe(MAX_DEBT);
  });

  it('pays the debt back once there is enough left to live', () => {
    const settled = settleLiving(withWorldPart(poor(80), { debt: 10 }));
    expect(debtOf(settled)).toBe(0);
    expect(settled.log.at(-1)).toMatchObject({ news: 'debt_paid' });
    expect(reload(settled)).not.toBeNull();
  });

  it('costs nothing to a president, an outlaw or an inmate', () => {
    expect(costOfLiving(presidentGame())).toBe(0);
    expect(costOfLiving(withWorldPart(poor(), { outlaw: true }))).toBe(0);
    expect(costOfLiving(inmate())).toBe(0);
  });

  it('only pushes to crime somebody without a peso', () => {
    expect(isDesperate(poor(0))).toBe(true);
    expect(isDesperate(poor(60))).toBe(false);
    expect(isDesperate(rich(presidentGame(), 0))).toBe(false);
  });
});

describe('a job against the law', () => {
  it('pays, or ends behind bars', () => {
    const ends = lucks(poor(), 'offer_bank', 'go_in');
    const jailed = ends.filter(isInside);
    const paid = ends.filter((state) => !isInside(state));
    expect(jailed.length).toBeGreaterThan(10);
    expect(paid.length).toBeGreaterThan(10);
    expect(paid[0]!.player.funds).toBe(46);
    expect(jailed[0]!.life?.convicted).toBe(true);
    expect(turnsInside(jailed[0]!)).toBe(9);
  });

  it('costs an official the office', () => {
    const mayor = { ...poor(), player: { ...poor().player, office: 'intendente' as const } };
    const caught = lucks(mayor, 'office_envelope', 'keep_it').find(isInside)!;
    expect(caught.player).toMatchObject({ office: 'civilian', candidacy: null });
  });
});

describe('prison', () => {
  it('leaves only what can be done from a cell', () => {
    const state = inmate();
    expect(worldActionError(state, { type: 'walk', to: capitalCell('02') })).toBe('in_jail');
    expect(conquestActionError(state, { type: 'fundraise' })).toBe('in_jail');
    expect(actsHere(state)).toContain('study_inside');
    expect(actsHere(state)).not.toContain('meet_people');
    expect(actsHere(poor())).not.toContain('escape_jail');
    expect(reload(state)).not.toBeNull();
  });

  it('gets shorter with study, once a turn', () => {
    const state = inmate();
    const studied = applyWorldAction(state, { type: 'act', act: 'study_inside' });
    expect(turnsInside(studied)).toBe(turnsInside(state) - 1);
    expect(worldActionError(studied, { type: 'act', act: 'study_inside' })).toBe('not_ready');
    expect(turnsInside(shiftJail(state, { turns: -50 }))).toBe(1);
  });

  it('ends at the gate', () => {
    const state = inmate(2);
    expect(isInside(runJail({ ...state, turn: state.turn + 1 }))).toBe(true);
    const free = runJail({ ...state, turn: state.turn + 2 });
    expect(isInside(free)).toBe(false);
    expect(free.world!.cards[0]).toMatchObject({ id: GATE_CARD });
    expect(free.world!.hero.moves).toBeGreaterThan(0);
  });

  it('can be escaped from, into hiding', () => {
    const tries = Array.from({ length: 60 }, (_, i) =>
      applyWorldAction({ ...withRespect(80), rngStep: i * 3 }, { type: 'act', act: 'escape_jail' }),
    );
    const out = tries.find((state) => !isInside(state))!;
    expect(leadsResistance(out)).toBe(true);
    const caught = tries.find(isInside)!;
    expect(turnsInside(caught)).toBe(turnsInside(withRespect(80)) + 3);
  });

  it('is where a respected inmate founds an organisation that works outside', () => {
    const order = { type: 'found_group', kind: 'cartel', name: 'La Reja' } as const;
    expect(worldActionError(withRespect(RESPECT_TO_LEAD - 1), order)).toBe('needs_respect');
    const boss = applyWorldAction(withRespect(RESPECT_TO_LEAD), order);
    const { group, units, hero } = boss.world!;
    expect(isInside(boss)).toBe(true);
    expect(protectionIncome(group!)).toBe(1);
    const band = units.find(({ side }) => side === 'resistance')!;
    expect(band).toBeDefined();
    expect(hero.cell).toBe(withRespect(1).world!.hero.cell);
    expect(worldActionError(boss, { type: 'halt_unit', unit: band.id })).toBeNull();
    expect(reload(boss)).not.toBeNull();
    const out = runJail({ ...boss, turn: 99 });
    expect(leadsResistance(out)).toBe(true);
    expect(out.world!.group?.name).toBe('La Reja');
  });
});

describe('gangs that do not rule, but are there', () => {
  it('sell in the city of the river since a few years ago', () => {
    expect(gripIn(civilianGame(1).world!.rival, '82')).toBe(2);
    expect(civilianGame(1).world!.rival!.zones).toEqual([]);
    expect(civilianGame(1, { scenarioId: 'primavera_1983' }).world!.rival).toBeUndefined();
  });

  it('make a province more dangerous and lose it to patrols', () => {
    const { rival: _rival, ...world } = poor().world!;
    const calm: ConquestState = { ...poor(), world: { ...world, units: [] } };
    const held = plantGang(calm, '14', 3);
    expect(provinceCrime(held, '14')).toBe(provinceCrime(calm, '14') + 9);
    const patrol = {
      id: 900,
      side: 'state' as const,
      type: 'police' as const,
      cell: capitalCell('14'),
      strength: 8,
      moves: 0,
      hasFought: false,
    };
    let state = withWorldPart(held, { units: [patrol] });
    for (let turn = 0; turn < 60 && state.world!.rival; turn++)
      state = runZones(runTurf({ ...state, turn: state.turn + 1 }));
    expect(state.world!.rival).toBeUndefined();
  });

  it('pay whoever charges for protection', () => {
    const boss = withWorldPart(rich(poor(), 20), {
      outlaw: true,
      units: [],
      hero: { cell: capitalCell('14'), moves: 9 },
      group: { kind: 'cartel', name: 'La Reja', zones: [] },
    });
    const paid = runZones(shiftGrip(boss, 'resistance', '14', 2));
    expect(paid.player.funds).toBe(boss.player.funds + 2);
    expect(actsHere(boss)).toContain('run_protection');
  });
});

describe('a whole life of hunger', () => {
  it('always has a way on', () => {
    for (let seed = 1; seed <= 12; seed++) {
      let state: ConquestState = rich(civilianGame(seed), 0);
      for (let step = 0; step < 160 && !state.isOver; step++) {
        const { cards } = state.world!;
        if (cards.length) {
          const next = [0, 1, 2]
            .map((choice) => applyWorldAction(state, { type: 'answer', choice }))
            .find((after) => after !== state);
          expect(next, cards[0]!.id).toBeDefined();
          state = next!;
        } else state = endConquestTurn({ ...state, pendingEvent: null });
        expect(reload(state)).not.toBeNull();
      }
    }
  });
});
