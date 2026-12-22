import { describe, expect, it } from 'vitest';
import {
  CAPITAL,
  PUBLIC_DUTY,
  REPRESSION,
  UNIT_TYPES,
  applyConquestAction,
  backfireChance,
  commandError,
  commandedUnits,
  conquestActionError,
  createConquestGame,
  crowdUnits,
  endConquestTurn,
  movableTroops,
  orderableProvinces,
  recruitError,
  splitForces,
  syncPresidency,
  triggerConquestEvent,
  troopDestinations,
  withForceDefaults,
} from '../index.js';
import type {
  ConquestAction,
  ConquestForce,
  ConquestPlayer,
  ConquestProvince,
  ConquestState,
  ForceUnits,
  UnitType,
} from '../index.js';
import { en } from '../i18n/en.js';
import { es } from '../i18n/es.js';

/** Mendoza, on the Chilean border, and its inland neighbour San Luis. */
const HOME = '50';
const NEXT = '74';
const FAR = '06';

const forces = (units: Partial<ForceUnits>): Pick<ConquestProvince, 'troops' | 'units'> => {
  const full = { army: 0, gendarmerie: 0, police: 0, rebels: 0, ...units };
  return { units: full, troops: Object.values(full).reduce((sum, count) => sum + count, 0) };
};

function withProvince(state: ConquestState, id: string, province: Partial<ConquestProvince>): ConquestState {
  return { ...state, provinces: { ...state.provinces, [id]: { ...state.provinces[id]!, ...province } } };
}

function game(player: Partial<ConquestPlayer> = {}, warMode = true, seed = 7): ConquestState {
  const base = createConquestGame(seed, { playerName: 'Rocío', home: HOME, warMode, electionEvery: 99 });
  const mixed = forces({ army: 4, gendarmerie: 3, police: 3 });
  const staffed = [HOME, NEXT, FAR].reduce((state, id) => withProvince(state, id, mixed), base);
  return { ...staffed, player: { ...staffed.player, funds: 100, ...player } };
}

const president = (warMode = true, seed = 7) => game({ party: 'pj', office: 'presidente' }, warMode, seed);
const governor = (warMode = true) => game({ party: 'pj', office: 'gobernador' }, warMode);

const move = (unit: UnitType, amount: number, to = NEXT): ConquestAction => ({
  type: 'move_troops',
  from: HOME,
  to,
  amount,
  unit,
});

const countsMatch = (state: ConquestState) =>
  Object.values(state.provinces).every(
    ({ troops, units }) =>
      UNIT_TYPES.reduce((sum, unit) => sum + units![unit], 0) === troops &&
      UNIT_TYPES.every((unit) => units![unit] >= 0),
  );

describe('conquest force types', () => {
  it('open every province with police, and the border with gendarmes', () => {
    const { provinces } = createConquestGame(7, { playerName: 'Rocío', home: HOME });
    for (const province of Object.values(provinces)) {
      expect(province.units!.police).toBeGreaterThan(0);
      expect(province.units!.rebels).toBe(0);
    }
    expect(provinces[HOME]!.units!.gendarmerie).toBeGreaterThan(0);
  });

  it('sort any troop count of any side without losing troops', () => {
    for (const force of ['state', 'rebels', 'foreign', 'resistance'] satisfies ConquestForce[])
      for (const id of [HOME, NEXT])
        for (let troops = 0; troops <= 14; troops += 1) {
          const units = splitForces({ id, force, troops });
          expect(Object.values(units).reduce((sum, count) => sum + count, 0)).toBe(troops);
          expect(Math.min(...Object.values(units))).toBeGreaterThanOrEqual(0);
        }
    expect(splitForces({ id: HOME, force: 'rebels', troops: 5 }).rebels).toBe(5);
    expect(splitForces({ id: HOME, force: 'foreign', troops: 5 }).army).toBe(5);
  });

  it('convert old saves and leave newer ones alone', () => {
    const saved = game();
    const old = withProvince(
      {
        ...saved,
        provinces: Object.fromEntries(
          Object.entries(saved.provinces).map(([id, { units: _units, ...province }]) => [id, province]),
        ),
      },
      NEXT,
      { force: 'rebels' },
    );
    const converted = withForceDefaults(old);
    expect(countsMatch(converted)).toBe(true);
    expect(converted.provinces[NEXT]!.units!.rebels).toBe(10);
    expect(converted.provinces[HOME]!.troops).toBe(10);
    expect(withForceDefaults(saved)).toEqual(saved);
  });

  it('keep the total right through whole wars', () => {
    for (let seed = 1; seed <= 6; seed += 1) {
      let state = president(true, seed);
      for (let turn = 0; turn < 25 && !state.isOver; turn += 1) {
        const from = orderableProvinces(state)[0];
        const target = from && troopDestinations(state, from)[0];
        if (from && target) {
          const order = { type: 'move_troops', from, to: target.id, amount: 1 } as const;
          state = applyConquestAction(state, order);
        }
        state = endConquestTurn({ ...state, pendingEvent: null });
        expect(countsMatch(state)).toBe(true);
      }
    }
  });

  it('make soldiers win battles that policemen lose', () => {
    const wins = (unit: UnitType) =>
      Array.from({ length: 60 }, (_, seed) => {
        const staffed = withProvince(president(true, seed), HOME, forces({ [unit]: 7 }));
        const state = withProvince(staffed, NEXT, { force: 'rebels', unrest: 30, ...forces({ rebels: 4 }) });
        return applyConquestAction(state, move(unit, 6)).provinces[NEXT]!.force === 'state';
      }).filter(Boolean).length;
    expect(conquestActionError(president(), move('police', 1))).toBe('police_command');
    const police = Array.from({ length: 60 }, (_, seed) => {
      const chief = game({ path: 'police', rank: 5 }, true, seed);
      const state = withProvince(chief, NEXT, { force: 'rebels', unrest: 30, ...forces({ rebels: 2 }) });
      const soldier = { ...state, player: { ...state.player, path: 'military' as const } };
      const won = (from: ConquestState, unit: UnitType) =>
        applyConquestAction(from, move(unit, 3)).provinces[NEXT]!.force === 'state' ? 1 : 0;
      return won(soldier, 'army') - won(state, 'police');
    }).reduce<number>((sum, edge) => sum + edge, 0);
    expect(police).toBeGreaterThan(5);
    expect(wins('army')).toBeGreaterThan(wins('gendarmerie'));
  });

  it('let gendarmes hold the border better than an inland province', () => {
    const taken = (id: string, unit: UnitType) =>
      Array.from({ length: 80 }, (_, seed) => {
        const from = id === HOME ? NEXT : HOME;
        const staffed = withProvince(president(true, seed), from, forces({ army: 6 }));
        const state = withProvince(staffed, id, { force: 'rebels', unrest: 30, ...forces({ [unit]: 5 }) });
        const order = { type: 'move_troops', from, to: id, amount: 5, unit: 'army' } as const;
        return applyConquestAction(state, order).provinces[id]!.force === 'state';
      }).filter(Boolean).length;
    expect(taken(HOME, 'gendarmerie')).toBeLessThan(taken(NEXT, 'gendarmerie'));
    expect(taken(NEXT, 'gendarmerie')).toBeLessThan(taken(NEXT, 'police'));
  });

  it('wear down a foreign incursion at a guarded border', () => {
    const invaders = (gendarmerie: number) =>
      triggerConquestEvent(
        withProvince(president(), HOME, forces({ army: 1, gendarmerie })),
        'incursion',
        HOME,
      ).provinces[HOME]!;
    expect(invaders(3).troops).toBeLessThan(invaders(0).troops);
    expect(invaders(9)).toMatchObject({ force: 'foreign', troops: 2, units: { army: 2 } });
  });

  it('move and train only the chosen type', () => {
    const before = president();
    const moved = applyConquestAction(before, move('gendarmerie', 2));
    expect(moved.provinces[HOME]!.units).toEqual({ army: 4, gendarmerie: 1, police: 3, rebels: 0 });
    expect(moved.provinces[NEXT]!.units).toEqual({ army: 4, gendarmerie: 5, police: 3, rebels: 0 });
    const trained = applyConquestAction(before, {
      type: 'train_troops',
      province: HOME,
      unit: 'gendarmerie',
    });
    expect(trained.provinces[HOME]!.units!.gendarmerie).toBe(6);
    expect(conquestActionError(before, move('gendarmerie', 4))).toBe('bad_amount');
    const unmanned = withProvince(before, HOME, forces({ army: 4 }));
    expect(conquestActionError(unmanned, move('gendarmerie', 1))).toBe('no_units');
  });
});

describe('conquest chain of command', () => {
  it('gives the president the national forces everywhere', () => {
    expect(commandedUnits(president(), FAR)).toEqual(['army', 'gendarmerie']);
    expect(commandError(president(), FAR, 'police')).toBe('police_command');
  });

  it('gives a governor every force at home and none elsewhere', () => {
    expect(commandedUnits(governor(), HOME)).toEqual(['army', 'gendarmerie', 'police']);
    expect(movableTroops(governor(), HOME, 'army')).toBe(4);
    expect(commandedUnits(governor(), NEXT)).toEqual([]);
    expect(commandError(governor(), NEXT, 'police')).toBe('outside_command');
  });

  it('gives officers their own force, further as they rise', () => {
    const soldier = (rank: number) => game({ path: 'military', rank });
    const officer = (rank: number) => game({ path: 'police', rank });
    expect(commandError(soldier(1), HOME, 'army')).toBe('needs_command_rank');
    expect(commandedUnits(soldier(3), HOME)).toEqual(['army']);
    expect(movableTroops(soldier(3), HOME, 'army')).toBe(2);
    expect(commandError(soldier(3), NEXT, 'army')).toBe('outside_command');
    expect(commandedUnits(soldier(4), NEXT)).toEqual(['army']);
    expect(commandError(soldier(5), HOME, 'police')).toBe('police_command');
    expect(commandedUnits(officer(2), HOME)).toEqual(['police']);
    expect(commandError(officer(5), HOME, 'gendarmerie')).toBe('gendarmerie_command');
    expect(commandError(officer(5), HOME, 'army')).toBe('army_command');
    expect(conquestActionError(officer(2), move('police', 1))).toBeNull();
  });

  it('lets only a known party leader raise rebels, where they already hold the home province', () => {
    const leader = (player: Partial<ConquestPlayer> = {}) =>
      withProvince(game({ party: 'pj', renown: 40, ...player }), HOME, {
        force: 'rebels',
        ...forces({ rebels: 4 }),
      });
    const train: ConquestAction = { type: 'train_troops', province: HOME, unit: 'rebels' };
    expect(conquestActionError(leader(), train)).toBeNull();
    expect(applyConquestAction(leader(), train).provinces[HOME]!.units!.rebels).toBe(7);
    expect(conquestActionError(leader({ renown: 39 }), train)).toBe('rebels_need_leader');
    expect(conquestActionError(leader({ party: null }), train)).toBe('rebels_need_leader');
    expect(conquestActionError(game({ party: 'pj', renown: 60 }), train)).toBe('rebels_need_base');
    expect(commandError(leader(), HOME, 'army')).toBe('enemy_troops');
  });

  it('has the resistance train rebels only, and the army take them in after it wins', () => {
    let state = withProvince(governor(), NEXT, { governor: 'pj' });
    state = applyConquestAction(withProvince(state, HOME, { governor: 'pj' }), { type: 'civil_war' });
    expect(recruitError(state, HOME, 'rebels')).toBeNull();
    expect(recruitError(state, HOME, 'army')).toBe('rebels_only');
    expect(commandedUnits(state, HOME)).toHaveLength(4);
    const ring = state.provinces[CAPITAL]!.adjacent[0]!;
    state = withProvince(state, ring, { force: 'resistance', ...forces({ rebels: 40 }) });
    state = withProvince(state, CAPITAL, forces({ police: 1 }));
    const won = applyConquestAction(state, { type: 'move_troops', from: ring, to: CAPITAL, amount: 39 });
    expect(won.player.office).toBe('presidente');
    expect(countsMatch(won)).toBe(true);
    expect(Object.values(won.provinces).every(({ units }) => units!.rebels === 0)).toBe(true);
  });

  it('lets forces march at peace, but only trains them in wartime', () => {
    const peace = president(false);
    expect(orderableProvinces(peace)).toContain(HOME);
    expect(applyConquestAction(peace, move('army', 2)).provinces[NEXT]!.units!.army).toBe(6);
    expect(conquestActionError(peace, { type: 'train_troops', province: HOME, unit: 'army' })).toBe(
      'war_disabled',
    );
    expect(orderableProvinces(game({}, false))).toEqual([]);
    expect(orderableProvinces(game({ party: 'pj', office: 'diputado' }, false))).toEqual([]);
  });

  it('tells reinforcements from attacks', () => {
    const state = withProvince(president(), NEXT, { force: 'rebels' });
    const destinations = troopDestinations(state, HOME);
    expect(destinations.map(({ id }) => id)).toEqual(state.provinces[HOME]!.adjacent);
    expect(destinations.filter(({ kind }) => kind === 'attack').map(({ id }) => id)).toEqual([NEXT]);
  });
});

describe('conquest forces on the streets', () => {
  const protest = (state: ConquestState) => withProvince(state, HOME, { unrest: 50 });
  const repress = (unit?: UnitType): ConquestAction => ({
    type: 'handle_protest',
    province: HOME,
    method: 'repress',
    ...(unit && { unit }),
  });

  it('offer each authority the forces it leads, police first', () => {
    expect(crowdUnits(protest(governor(false)), HOME)).toEqual(['police', 'gendarmerie', 'army']);
    expect(crowdUnits(protest(president(false)), HOME)).toEqual(['gendarmerie', 'army']);
    expect(conquestActionError(protest(president(false)), repress('police'))).toBe('no_units');
    const unmanned = withProvince(protest(governor(false)), HOME, forces({ army: 2 }));
    expect(conquestActionError(unmanned, repress('police'))).toBe('no_units');
    expect(conquestActionError(unmanned, repress())).toBeNull();
  });

  it('anger people more when soldiers do it', () => {
    const { police, army } = REPRESSION;
    expect(army.effect.unrest!).toBeLessThan(police.effect.unrest!);
    expect(army.effect.support!).toBeLessThan(police.effect.support!);
    const chief = { path: 'none', rank: 0 } as const;
    expect(backfireChance(chief, 'army')).toBeGreaterThan(backfireChance(chief, 'police'));
    expect(backfireChance(chief, 'police', 5)).toBeLessThan(backfireChance(chief, 'police', 1));

    const calm = Array.from({ length: 30 }, (_, seed) => protest(syncPresidency(president(false, seed))))
      .map((state) => [applyConquestAction(state, repress('army')), applyConquestAction(state, repress())])
      .find((after) =>
        after.every(({ log }) => {
          const entry = log.at(-1);
          return entry?.kind === 'protest' && !entry.backfired;
        }),
      )!;
    const [soldiers, gendarmes] = calm.map((state) => state.presidency!.game.political.popularity);
    expect(soldiers).toBeLessThan(gendarmes!);
  });
});

describe('conquest officers at peace', () => {
  const duty = (province = HOME): ConquestAction => ({ type: 'public_duty', province });

  it('serve their area, calm it down and can be promoted', () => {
    const officer = (seed: number) => {
      const state = game({ path: 'military', rank: 2, party: 'pj' }, false, seed);
      return withProvince(state, HOME, { unrest: 30 });
    };
    const served = applyConquestAction(officer(1), duty());
    expect(served.provinces[HOME]!.unrest).toBe(30 + PUBLIC_DUTY.military.unrest!);
    expect(served.provinces[HOME]!.support.pj).toBeGreaterThan(officer(1).provinces[HOME]!.support.pj);
    expect(served.player.funds).toBeGreaterThan(officer(1).player.funds);
    const ranks = Array.from(
      { length: 30 },
      (_, seed) => applyConquestAction(officer(seed), duty()).player.rank,
    );
    expect(new Set(ranks)).toEqual(new Set([2, 3]));
  });

  it('need the rank, the area and a country at peace', () => {
    const error = (player: Partial<ConquestPlayer>, warMode = false, province = HOME) =>
      conquestActionError(game(player, warMode), duty(province));
    expect(error({})).toBe('needs_path');
    expect(error({ path: 'police', rank: 1 })).toBe('needs_command_rank');
    expect(error({ path: 'police', rank: 2 })).toBeNull();
    expect(error({ path: 'police', rank: 2 }, false, NEXT)).toBe('outside_command');
    expect(error({ path: 'police', rank: 2 }, true)).toBe('war_duty');
  });
});

describe('conquest force texts', () => {
  it('exist in both languages', () => {
    const keys = [
      ...UNIT_TYPES.flatMap((unit) => [`conquest.unit.${unit}`, `conquest.unit.role.${unit}`]),
      ...[
        'army_command',
        'gendarmerie_command',
        'police_command',
        'rebels_need_leader',
        'rebels_need_base',
        'rebels_only',
        'enemy_troops',
        'needs_command_rank',
        'outside_command',
        'no_units',
        'war_duty',
      ].map((error) => `conquest.error.${error}`),
      ...['protests', 'riots', 'siege'].flatMap((stage) => [
        `conquest.crisis.${stage}`,
        `conquest.log.crisis.${stage}`,
      ]),
    ];
    for (const key of keys) {
      expect(es[key], key).toBeTruthy();
      expect(en[key], key).toBeTruthy();
      expect(en[key]).not.toBe(es[key]);
    }
  });
});
