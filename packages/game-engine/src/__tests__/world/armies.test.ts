import { describe, expect, it } from 'vitest';
import {
  applyWorldAction,
  capitalCell,
  commandsUnit,
  endConquestTurn,
  unitsOf,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState } from '../../conquest/index.js';
import { attackCell, attackTarget, takeCity } from '../../conquest/world/battle.js';
import { adjacentCells, isSea } from '../../conquest/world/grid.js';
import { isHidden } from '../../conquest/world/movement.js';
import { changeUnit, findUnit, isBesieged, placeUnit } from '../../conquest/world/state.js';
import { runSieges } from '../../conquest/world/armies.js';
import { withProvince } from '../../conquest/support.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

const FAR = capitalCell('66');
const bare = (state: ConquestState) => withWorldPart(state, { units: [], nextUnit: 1 });
const gateOf = (id: string) => adjacentCells(capitalCell(id)).find((cell) => !isSea(cell))!;

/** A rebel band at the gates of a city left almost empty. */
function assault(troops: number): ConquestState {
  const emptied = withProvince(bare(presidentGame()), '66', () => ({ troops }));
  return placeUnit(emptied, gateOf('66'), { type: 'rebels', side: 'rebels', moves: 14 });
}

describe('orders to units', () => {
  it('keeps a column walking to a far place turn after turn', () => {
    const game = presidentGame();
    const tank = game.world!.units.find(({ type }) => type === 'armor')!;
    const ordered = applyWorldAction(game, { type: 'march_unit', unit: tank.id, to: FAR });
    const moved = findUnit(ordered, tank.id)!;
    expect(moved.cell).not.toBe(tank.cell);
    expect(moved.target).toBe(FAR);
    expect(moved.trail![0]).toBe(tank.cell);
    expect(ordered.actionPoints).toBe(game.actionPoints);
    const later = findUnit(endConquestTurn(ordered), tank.id)!;
    expect(later.cell).not.toBe(moved.cell);
  });

  it('only obeys whoever commands it', () => {
    const civilian = answered(civilianGame());
    const [unit] = civilian.world!.units;
    expect(commandsUnit(civilian, unit!)).toBe(false);
    expect(worldActionError(civilian, { type: 'march_unit', unit: unit!.id, to: FAR })).toBe('no_command');
    expect(worldActionError(presidentGame(), { type: 'march_unit', unit: 999, to: FAR })).toBe('no_command');
    expect(worldActionError(presidentGame(), { type: 'march_unit', unit: 1, to: -4 })).toBe('bad_cell');
  });

  it('raises units for funds and an action, and drones only once invented', () => {
    const game = rich(presidentGame());
    const raised = applyWorldAction(game, { type: 'raise_unit', unit: 'armor', province: '14' });
    expect(raised.world!.units).toHaveLength(game.world!.units.length + 1);
    expect(raised.player.funds).toBeLessThan(game.player.funds);
    expect(raised.actionPoints).toBe(game.actionPoints - 1);
    const drone = { type: 'raise_unit', unit: 'drone', province: '14' } as const;
    expect(worldActionError(game, drone)).toBe('needs_tech');
    const inventive = withWorldPart(game, { research: { done: ['drones'], current: null, progress: 0 } });
    expect(worldActionError(inventive, drone)).toBeNull();
    expect(worldActionError(game, { type: 'raise_unit', unit: 'warship', province: '14' })).toBe(
      'no_command',
    );
  });

  it('moves troops between a garrison and the field without losing any', () => {
    const game = withProvince(presidentGame(), '14', () => ({
      troops: 8,
      units: { army: 8, gendarmerie: 0, police: 0, rebels: 0 },
    }));
    const out = applyWorldAction(game, { type: 'form_column', unit: 'infantry', province: '14' });
    expect(out.provinces['14']!.troops).toBe(6);
    const column = out.world!.units.at(-1)!;
    const home = applyWorldAction(changeUnit(out, column.id, { cell: capitalCell('14') }), {
      type: 'garrison_unit',
      unit: column.id,
    });
    expect(home.provinces['14']!.troops).toBe(8);
    expect(findUnit(home, column.id)).toBeUndefined();
  });
});

describe('battles', () => {
  it('takes a city whose garrison falls', () => {
    const attacked = attackCell(assault(1), 1, capitalCell('66'));
    const { force } = attacked.provinces['66']!;
    const again =
      force === 'state'
        ? attackCell(changeUnit(attacked, 1, { strength: 10 }), 1, capitalCell('66'))
        : attacked;
    expect(again.provinces['66']!.force).toBe('rebels');
    expect(findUnit(again, 1)!.cell).toBe(capitalCell('66'));
    expect(again.world!.scenes.at(-1)?.at).toBe(capitalCell('66'));
  });

  it('never puts a new band inside a city of the other side', () => {
    const game = placeUnit(bare(presidentGame()), capitalCell('66'), { type: 'rebels', side: 'rebels' });
    expect(game.world!.units[0]!.cell).not.toBe(capitalCell('66'));
  });

  it('starves a besieged city without emptying it', () => {
    const besieged = assault(3);
    expect(isBesieged(besieged, capitalCell('66'), 'state')).toBe(true);
    const next = runSieges(besieged);
    expect(next.provinces['66']!.troops).toBe(2);
    expect(next.provinces['66']!.unrest).toBeGreaterThan(besieged.provinces['66']!.unrest);
    expect(next.world!.scars.some(({ kind }) => kind === 'siege')).toBe(true);
  });

  it('hides submarines and bands under cover until someone comes close', () => {
    const base = bare(presidentGame());
    const sea = Array.from({ length: 6900 }, (_, cell) => cell).find((cell) => isSea(cell))!;
    const dived = placeUnit(base, sea, { type: 'submarine', side: 'foreign', nation: 'gb' });
    const [submarine] = dived.world!.units;
    expect(isHidden(dived, submarine!, 'state')).toBe(true);
    const hunted = placeUnit(dived, sea, { type: 'warship', side: 'state' });
    expect(isHidden(hunted, submarine!, 'state')).toBe(false);
    expect(attackTarget(hunted, hunted.world!.units[1]!, submarine!.cell)?.kind).toBe('unit');
  });
});

describe('the player in arms', () => {
  it('becomes the leader of the resistance with the first city', () => {
    const outlaw = withWorldPart(answered(civilianGame()), { outlaw: true });
    const risen = takeCity(outlaw, '46', 'resistance');
    expect(risen.player.status).toBe('resistance');
    expect(unitsOf(risen, 'state').some((unit) => commandsUnit(risen, unit))).toBe(false);
  });

  it('takes power with the capital and hands the country its army back', () => {
    const outlaw = withWorldPart(answered(civilianGame()), { outlaw: true, units: [], nextUnit: 1 });
    const risen = takeCity(outlaw, '46', 'resistance');
    const gates = withProvince(risen, '02', () => ({ troops: 1 }));
    let state = placeUnit(gates, gateOf('02'), { type: 'armor', side: 'resistance', moves: 20 });
    for (let tries = 0; tries < 4 && state.player.office !== 'presidente'; tries++) {
      state = applyWorldAction(changeUnit(state, 1, { hasFought: false, moves: 20, strength: 10 }), {
        type: 'march_unit',
        unit: 1,
        to: capitalCell('02'),
      });
    }
    expect(state.player.office).toBe('presidente');
    expect(state.world!.outlaw).toBe(false);
    expect(state.world!.units.every(({ side }) => side === 'state')).toBe(true);
  });
});
