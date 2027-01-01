import { describe, expect, it } from 'vitest';
import {
  applyWorldAction,
  capitalCell,
  createConquestGame,
  endConquestTurn,
  parseConquestSave,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState, FieldUnit } from '../../conquest/index.js';
import { runArmies, recallArmies } from '../../conquest/world/armies.js';
import { shiftWar, takeCity } from '../../conquest/world/battle.js';
import { signPeace, startWar } from '../../conquest/world/diplomacy.js';
import { dispatchState } from '../../conquest/world/dispatch.js';
import {
  PLACES,
  cellDistance,
  foreignCityCell,
  isAbroad,
  isSea,
  nearestCell,
} from '../../conquest/world/grid.js';
import { ZONES, foundGroup, runZones, takeZone, zonesOf } from '../../conquest/world/group.js';
import { placeHero } from '../../conquest/world/hero.js';
import { imprison } from '../../conquest/world/jail.js';
import { marchUnit } from '../../conquest/world/march.js';
import { costOfLiving } from '../../conquest/world/money.js';
import { findUnit } from '../../conquest/world/state.js';
import { settleHousehold } from '../../conquest/voter.js';
import { byText } from '../../utils.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

type Soldier = Pick<FieldUnit, 'type' | 'side' | 'cell'> & Partial<FieldUnit>;

const withUnits = (state: ConquestState, ...soldiers: Soldier[]): ConquestState =>
  withWorldPart(state, {
    units: soldiers.map((soldier, index) => ({
      id: index + 1,
      strength: 10,
      moves: 14,
      hasFought: false,
      badge: index + 1,
      ...soldier,
    })),
    nextUnit: soldiers.length + 1,
  });
const unit = (state: ConquestState, id = 1) => findUnit(state, id)!;
const COAST = capitalCell('06');
const OFFING = nearestCell(COAST, (cell) => isSea(cell) && cellDistance(cell, COAST) >= 6)!;

describe('a president in prison', () => {
  const taken = (): ConquestState => {
    const game = createConquestGame(3, { playerName: 'Vera', home: '02', world: true, character: 'massa' });
    expect(game.presidency?.cardId).toBeTruthy();
    return game;
  };

  it('leaves the national government behind and goes on playing', () => {
    const jailed = imprison(taken(), 4);
    expect(jailed.presidency ?? null).toBeNull();
    expect(endConquestTurn(answered(jailed)).turn).toBe(jailed.turn + 1);
  });

  it('gets out of a save stuck with the card of an office already lost', () => {
    const game = taken();
    const stuck = { ...imprison(game, 4), presidency: game.presidency };
    const loaded = parseConquestSave(JSON.parse(JSON.stringify({ game: stuck, record: null })))!.game;
    expect(loaded.presidency ?? null).toBeNull();
  });
});

describe('ships and guns against a target on land', () => {
  it('sail to where they can fire from', () => {
    const war = startWar(presidentGame(), 'gb');
    const raid = withUnits(
      war,
      { type: 'infantry', side: 'state', cell: COAST },
      { type: 'warship', side: 'foreign', nation: 'gb', cell: OFFING, moves: 8 },
    );
    const before = cellDistance(OFFING, COAST);
    expect(cellDistance(unit(runArmies(raid), 2).cell, COAST)).toBeLessThan(before);
  });

  it('accept the order from the player', () => {
    const war = startWar(presidentGame(), 'gb');
    const landed = withUnits(
      war,
      { type: 'warship', side: 'state', cell: OFFING, moves: 8 },
      { type: 'infantry', side: 'foreign', nation: 'gb', cell: COAST },
    );
    const order = { type: 'march_unit', unit: 1, to: COAST } as const;
    expect(worldActionError(landed, order)).toBeNull();
    expect(unit(applyWorldAction(landed, order)).cell).not.toBe(OFFING);
  });
});

describe('armies', () => {
  it('come home from abroad once there is no war left', () => {
    const santiago = foreignCityCell('cl')!;
    const camp = nearestCell(santiago, (cell) => isAbroad(cell) && !isSea(cell) && cell !== santiago)!;
    const away = withUnits(startWar(presidentGame(), 'cl'), { type: 'infantry', side: 'state', cell: camp });
    expect(recallArmies(away)).toBe(away);
    const home = unit(recallArmies(signPeace(away, 'cl')));
    expect(isAbroad(home.cell)).toBe(false);
  });

  it('do not fight the turn they are raised', () => {
    const raised = applyWorldAction(rich(presidentGame()), {
      type: 'raise_unit',
      unit: 'artillery',
      province: '14',
    });
    expect(raised.world!.units.at(-1)!.hasFought).toBe(true);
  });

  it('do not heal by going in and out of a garrison', () => {
    const cell = capitalCell('14');
    const worn = withUnits(presidentGame(), { type: 'infantry', side: 'state', cell, strength: 8 });
    const { troops } = worn.provinces['14']!;
    const inside = applyWorldAction(worn, { type: 'garrison_unit', unit: 1 });
    expect(inside.provinces['14']!.troops).toBe(troops + 1);
  });

  it('need something left of the turn to take the ferry', () => {
    const [north, south] = [5896, 6138];
    const waiting = withUnits(presidentGame(), { type: 'infantry', side: 'state', cell: north, moves: 0 });
    expect(unit(marchUnit(waiting, 1, south)).cell).toBe(north);
    const rested = withUnits(presidentGame(), { type: 'infantry', side: 'state', cell: north, moves: 1 });
    expect(unit(marchUnit(rested, 1, south)).cell).toBe(south);
  });

  it('are only announced when they set out', () => {
    const cell = capitalCell('14');
    const posts = Array.from({ length: 16 }, (_, index) => ({
      type: 'infantry' as const,
      side: 'state' as const,
      cell: index + 1,
    }));
    const full = withUnits(presidentGame(), ...posts);
    expect(dispatchState(full, 'police', cell)).toBe(full);
    const sent = dispatchState(withUnits(presidentGame()), 'police', cell);
    expect(sent.log.at(-1)).toMatchObject({ news: 'dispatched' });
  });
});

describe('two wars at once', () => {
  it('count a lost city for the country that took it', () => {
    const wars = startWar(startWar(presidentGame(), 'cl'), 'gb');
    const scores = (state: ConquestState) => state.world!.wars.map(({ score }) => score);
    expect(scores(takeCity(wars, '50', 'foreign', 'gb'))).toEqual([0, -20]);
    expect(scores(shiftWar(wars, 'cl', 10))).toEqual([10, 0]);
  });
});

describe('the limits of a turn', () => {
  it('lets an embassy handle one matter', () => {
    const visit = { type: 'diplomacy', nation: 'br', move: 'visit' } as const;
    const once = answered(applyWorldAction(rich(presidentGame()), visit));
    expect(worldActionError(once, visit)).toBe('not_ready');
    expect(worldActionError(once, { ...visit, nation: 'uy' })).toBeNull();
    expect(worldActionError({ ...once, turn: once.turn + 1 }, visit)).toBeNull();
  });

  it('does not sell arms to somebody with nowhere to put them', () => {
    const port = PLACES.find(({ kind }) => kind === 'port')!.cell;
    const game = createConquestGame(3, {
      playerName: 'Vera',
      home: '14',
      world: true,
      character: 'commander',
    });
    const commander = placeHero(rich(answered(game)), port);
    const buy = { type: 'act', act: 'buy_arms' } as const;
    expect(worldActionError(withWorldPart(commander, { arms: 6 }), buy)).toBe('arms_full');
    expect(worldActionError(withWorldPart(commander, { arms: 5 }), buy)).not.toBe('arms_full');
  });

  it('charges no household bills to a prisoner', () => {
    const family = answered(
      createConquestGame(3, { playerName: 'Vera', home: '14', world: true, character: 'family' }),
    );
    const broke = { ...family, player: { ...family.player, funds: 0 } };
    expect(settleHousehold(broke).household!.unpaidTurns).toBe(1);
    const jailed = imprison(broke, 9);
    expect(costOfLiving(jailed)).toBe(0);
    expect(settleHousehold(jailed)).toBe(jailed);
  });
});

describe('zones', () => {
  it('need people on the ground, not a drone over them', () => {
    const zone = ZONES[0]!;
    const leader = takeZone(
      foundGroup(answered(civilianGame()), 'cartel', 'Los del Sur'),
      'resistance',
      zone,
    );
    const flown = withUnits(leader, { type: 'drone', side: 'state', cell: zone });
    expect(zonesOf(runZones(flown), 'resistance')).toContain(zone);
    const walked = withUnits(leader, { type: 'infantry', side: 'state', cell: zone });
    expect(zonesOf(runZones(walked), 'resistance')).not.toContain(zone);
  });
});

it('orders ids the same in every language', () => {
  expect(['ch', 'cu', 'de'].sort(byText)).toEqual(['ch', 'cu', 'de']);
  expect(['z', 'a', 'a'].sort(byText)).toEqual(['a', 'a', 'z']);
});
