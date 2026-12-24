import { describe, expect, it } from 'vitest';
import {
  CITIES,
  PLACES,
  capitalCell,
  cellAtPoint,
  cellDistance,
  cellPoint,
  isSea,
  provinceOf,
  reachableCells,
  terrainAt,
  heroRoute,
  unitRoute,
  applyWorldAction,
  findUnit,
  unitsOf,
} from '../../conquest/index.js';
import { CONQUEST_PROVINCE_IDS } from '../../conquest/constants.js';
import { travel } from '../../conquest/world/movement.js';
import { BORDERING_NATIONS, foreignCityCell } from '../../conquest/world/grid.js';
import { answered, civilianGame, presidentGame } from './helpers.js';

describe('campaign grid', () => {
  it('gives every province a capital on its own dry land', () => {
    for (const id of CONQUEST_PROVINCE_IDS) {
      expect(provinceOf(capitalCell(id)), id).toBe(id);
      expect(isSea(capitalCell(id)), id).toBe(false);
    }
  });

  it('connects every city by land, Tierra del Fuego by ferry included', () => {
    const { cost } = travel({ domain: 'land', from: capitalCell('02') });
    for (const { id, cell } of CITIES) expect(cost[cell], id).toBeGreaterThanOrEqual(0);
    for (const { id, cell } of PLACES) expect(cost[cell], id).toBeGreaterThanOrEqual(0);
  });

  it('lets an army at war walk to every bordering capital', () => {
    const { cost } = travel({ domain: 'land', from: capitalCell('02'), isExpedition: true });
    for (const id of BORDERING_NATIONS) expect(cost[foreignCityCell(id)!], id).toBeGreaterThan(0);
  });

  it('turns a cell into a point of the map and back', () => {
    for (const { cell } of CITIES) expect(cellAtPoint(...cellPoint(cell))).toBe(cell);
    expect(cellAtPoint(-9999, 0)).toBeNull();
  });
});

describe('movement', () => {
  const game = civilianGame();
  const find = (type: string) => game.world!.units.find((unit) => unit.type === type)!;

  it('keeps ships at sea and columns on land', () => {
    for (const cell of reachableCells(game, find('warship')).keys()) expect(isSea(cell)).toBe(true);
    for (const cell of reachableCells(game, find('infantry')).keys()) {
      expect(isSea(cell)).toBe(false);
      expect(terrainAt(cell)).not.toBe('peak');
      expect(provinceOf(cell)).not.toBeNull();
    }
  });

  it('never offers a cell where another unit stands', () => {
    const taken = game.world!.units.map(({ cell }) => cell);
    const reach = reachableCells(game, find('armor'));
    expect(taken.some((cell) => reach.has(cell))).toBe(false);
    expect(reach.size).toBeGreaterThan(20);
  });

  it('takes armour further than infantry', () => {
    const furthest = (type: string) => {
      const unit = find(type);
      return Math.max(...[...reachableCells(game, unit).keys()].map((cell) => cellDistance(unit.cell, cell)));
    };
    expect(furthest('armor')).toBeGreaterThan(furthest('infantry'));
  });
});

describe('planned routes', () => {
  it('tells how many turns a trip takes and how far it gets today', () => {
    const game = answered(civilianGame());
    const far = heroRoute(game, capitalCell('94'))!;
    expect(far.turns).toBeGreaterThan(3);
    expect(far.path[0]).toBe(game.world!.hero.cell);
    expect(far.path.at(-1)).toBe(capitalCell('94'));
    const walked = applyWorldAction(game, { type: 'walk', to: capitalCell('94') });
    expect(walked.world!.hero.cell).toBe(far.path[far.today]);
  });

  it('has no way across the sea for a person on foot', () => {
    expect(heroRoute(civilianGame(), 0)).toBeNull();
  });

  it('stops a column where it will really stop', () => {
    const game = presidentGame();
    const unit = unitsOf(game, 'state').find(({ type }) => type === 'infantry')!;
    const route = unitRoute(game, unit, capitalCell('66'))!;
    const marched = applyWorldAction(game, { type: 'march_unit', unit: unit.id, to: capitalCell('66') });
    expect(findUnit(marched, unit.id)!.cell).toBe(route.path[route.today]);
  });
});
