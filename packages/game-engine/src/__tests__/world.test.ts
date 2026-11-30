import { describe, it, expect } from 'vitest';
import { advanceTurn, applyChoiceEffects, initGame } from '../gameLoop.js';
import type { GameState } from '../types.js';
import { diplomaticCardStatus, warCardStatus } from '../events/worldCardStatus.js';
import {
  applyWorldEffect,
  dominantBloc,
  meetsWorldCondition,
  populationSummary,
  provinceCases,
  tickWorld,
  type PandemicPolicy,
} from '../world/index.js';

function runTurns(state: GameState, turns: number): GameState {
  let s = state;
  for (let i = 0; i < turns; i++) s = tickWorld({ ...s, turn: s.turn + 1 });
  return s;
}

function pandemicRun(policy: PandemicPolicy): GameState {
  return applyWorldEffect(initGame('normal', 7), { startPandemic: true, pandemicPolicy: policy });
}

describe('world setup', () => {
  it('starts calm in a free run', () => {
    const { world } = initGame('normal', 1);
    expect(world?.pandemic).toBeNull();
    expect(world?.war).toBeNull();
    expect(world?.tradeDeals).toEqual([]);
  });

  it('opens the pandemic and malvinas scenarios with their crisis running', () => {
    expect(initGame('normal', 1, 'es', 'pandemia_2020').world?.pandemic?.policy).toBe('lockdown');
    expect(initGame('normal', 1, 'es', 'malvinas_1982').world?.war?.front).toBe('malvinas');
  });

  it('rebuilds a missing world for saves made before the simulation', () => {
    const { world: _world, ...legacy } = initGame('normal', 3);
    expect(advanceTurn(legacy as GameState).world).toBeDefined();
  });
});

describe('pandemic', () => {
  it('is deterministic for the same seed', () => {
    expect(runTurns(pandemicRun('open'), 6).world).toEqual(runTurns(pandemicRun('open'), 6).world);
  });

  it('kills more people when the country stays open than under lockdown', () => {
    const open = runTurns(pandemicRun('open'), 8).world!;
    const lockdown = runTurns(pandemicRun('lockdown'), 8).world!;
    expect(open.casualties.pandemicDead).toBeGreaterThan(lockdown.casualties.pandemicDead);
  });

  it('costs more growth under lockdown than open', () => {
    const open = runTurns(pandemicRun('open'), 4);
    const lockdown = runTurns(pandemicRun('lockdown'), 4);
    expect(lockdown.economic.gdpGrowth).toBeLessThan(open.economic.gdpGrowth);
  });

  it('raises crime when the response is chaotic', () => {
    const chaos = runTurns(pandemicRun('chaos'), 6).world!;
    const targeted = runTurns(pandemicRun('targeted'), 6).world!;
    expect(chaos.crime).toBeGreaterThan(targeted.crime);
  });

  it('vaccinates once a deal is signed and keeps one outbreak per run', () => {
    const vaccinated = runTurns(
      applyWorldEffect(pandemicRun('targeted'), { vaccineDeal: 'russia' }),
      3,
    ).world!;
    expect(vaccinated.pandemic?.vaccinated ?? 1).toBeGreaterThan(0);
    const ended = applyWorldEffect(
      {
        ...pandemicRun('lockdown'),
        world: { ...pandemicRun('lockdown').world!, pandemic: null, pandemicEnded: true },
      },
      { startPandemic: true },
    );
    expect(ended.world?.pandemic).toBeNull();
  });

  it('spreads cases by province population and density', () => {
    const cases = provinceCases(pandemicRun('open').world!);
    expect(cases.buenos_aires).toBeGreaterThan(cases.neuquen);
  });
});

describe('war', () => {
  it('sending troops speeds progress and withdrawing ends the war', () => {
    const base = initGame('normal', 5, 'es', 'malvinas_1982');
    const reinforced = runTurns(applyWorldEffect(base, { troopsDelta: 30 }), 3).world!;
    const thin = runTurns(base, 3).world!;
    expect(reinforced.war?.progress ?? 100).toBeGreaterThan(thin.war?.progress ?? -100);
    const out = applyWorldEffect(base, { warAction: 'withdraw' }).world!;
    expect(out.war).toBeNull();
    expect(out.warOutcome).toBe('withdrawal');
  });

  it('shifts front progress within bounds only during a war', () => {
    const base = initGame('normal', 5, 'es', 'malvinas_1982');
    const start = base.world!.war!.progress;
    expect(applyWorldEffect(base, { warProgressDelta: 15 }).world!.war!.progress).toBe(start + 15);
    expect(applyWorldEffect(base, { warProgressDelta: -500 }).world!.war!.progress).toBe(-100);
    expect(applyWorldEffect(initGame('normal', 5), { warProgressDelta: 20 }).world!.war).toBeNull();
  });

  it('counts soldier casualties', () => {
    const world = runTurns(initGame('normal', 5, 'es', 'malvinas_1982'), 2).world!;
    expect(world.casualties.warDead).toBeGreaterThan(0);
    expect(world.casualties.injured).toBeGreaterThan(world.casualties.warDead);
  });
});

describe('diplomacy', () => {
  it('a deal with China improves ties with Beijing and hurts the West', () => {
    const base = initGame('normal', 2).world!;
    const world = applyWorldEffect(initGame('normal', 2), { tradeDeal: 'china' }).world!;
    expect(world.relations.china).toBeGreaterThan(base.relations.china);
    expect(world.relations.usa).toBeLessThan(base.relations.usa);
    expect(world.relations.brazil).toBe(base.relations.brazil);
    expect(dominantBloc(world)).toBe('east');
  });

  it('trade deals pay reserves every turn', () => {
    const base = initGame('normal', 2);
    const dealt = applyWorldEffect(base, { tradeDeal: 'eu' });
    expect(tickWorld(dealt).economic.foreignReserves).toBeGreaterThan(
      tickWorld(base).economic.foreignReserves,
    );
  });
});

describe('card conditions and effects', () => {
  it('filters by world condition', () => {
    const calm = initGame('normal', 4).world;
    expect(meetsWorldCondition(calm, 'noPandemic')).toBe(true);
    expect(meetsWorldCondition(calm, 'war')).toBe(false);
    expect(meetsWorldCondition(calm, 'noDeal:usa')).toBe(true);
    expect(meetsWorldCondition({ ...calm!, crime: 90 }, 'highCrime')).toBe(true);
    expect(
      meetsWorldCondition({ ...calm!, provinces: { ...calm!.provinces, santa_fe: 90 } }, 'unrest:santa_fe'),
    ).toBe(true);
  });

  it('filters by ally and hostile relations', () => {
    const calm = initGame('normal', 4).world!;
    expect(meetsWorldCondition(calm, 'ally:brazil')).toBe(false);
    expect(
      meetsWorldCondition({ ...calm, relations: { ...calm.relations, brazil: 40 } }, 'ally:brazil'),
    ).toBe(true);
    expect(meetsWorldCondition(calm, 'hostile:uk')).toBe(false);
    expect(meetsWorldCondition({ ...calm, relations: { ...calm.relations, uk: -40 } }, 'hostile:uk')).toBe(
      true,
    );
  });

  it('applies world effects through choice effects', () => {
    const s = applyChoiceEffects(initGame('normal', 4), { popularityDelta: 2, world: { crimeDelta: -10 } });
    expect(s.world?.crime).toBe(25);
  });

  it('summarizes healthy, infected, dead and injured', () => {
    const world = runTurns(pandemicRun('open'), 3).world!;
    const summary = populationSummary(world);
    expect(summary.dead).toBeGreaterThan(0);
    expect(summary.healthy + summary.infected + summary.dead + summary.injured).toBe(46_000_000);
  });
});

describe('diplomatic cards', () => {
  it('lists relation-gated cards and unlocks them with the relation', () => {
    const calm = initGame('normal', 4).world!;
    const locked = diplomaticCardStatus(calm);
    expect(locked.map((s) => s.card.id)).toContain('vecinos_tunel_andino');
    expect(locked.every((s) => !s.unlocked)).toBe(true);
    const allied = diplomaticCardStatus({ ...calm, relations: { ...calm.relations, chile: 50 } });
    expect(allied.find((s) => s.card.id === 'vecinos_tunel_andino')?.unlocked).toBe(true);
  });

  it('unlocks war cards by war state', () => {
    const peace = warCardStatus(initGame('normal', 4).world!);
    const atWar = warCardStatus(initGame('normal', 4, 'es', 'malvinas_1982').world!);
    const unlockedIn = (list: typeof peace, id: string) => list.find((s) => s.card.id === id)?.unlocked;
    expect(unlockedIn(peace, 'guerra_vaticano')).toBe(false);
    expect(unlockedIn(atWar, 'guerra_vaticano')).toBe(true);
    expect(unlockedIn(peace, 'guerra_mision_paz_onu')).toBe(true);
    expect(unlockedIn(atWar, 'guerra_mision_paz_onu')).toBe(false);
  });
});
