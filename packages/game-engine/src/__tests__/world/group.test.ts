import { describe, expect, it } from 'vitest';
import {
  GROUP_COST,
  PLACES,
  applyWorldAction,
  capitalCell,
  MAX_GRIP,
  gripIn,
  leadsResistance,
  parseConquestSave,
  raisableTypes,
  worldActionError,
  zoneIncome,
  zonesOf,
} from '../../conquest/index.js';
import type { ArmedGroup, ConquestState, FieldUnit } from '../../conquest/index.js';
import { ZONES, loseZone, raiseRival, runZones, takeZone } from '../../conquest/world/group.js';
import { shiftGrip } from '../../conquest/world/turf.js';
import { nearestProvince } from '../../conquest/world/grid.js';
import { packStoryMove, unpackStoryMove } from '../../conquest/world/moves.js';
import { answered, civilianGame, rich, withWorldPart } from './helpers.js';

const PORT = PLACES.find(({ kind }) => kind === 'port')!.cell;
const HOME = nearestProvince(PORT);
const FOUND = { type: 'found_group', kind: 'cartel', name: 'La Prueba' } as const;

const outlaw = (part: object = {}): ConquestState =>
  withWorldPart(rich(answered(civilianGame())), {
    outlaw: true,
    units: [],
    hero: { cell: PORT, moves: 9 },
    ...part,
  });
const boss = (zones: number[] = [], kind: ArmedGroup['kind'] = 'cartel'): ConquestState =>
  outlaw({ group: { kind, name: 'La Prueba', zones } });
const unit = (side: FieldUnit['side'], cell: number, id = 900): FieldUnit => ({
  id,
  side,
  type: side === 'state' ? 'police' : 'rebels',
  cell,
  strength: 8,
  moves: 0,
  hasFought: false,
});
const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));

describe('an armed organisation', () => {
  it('is founded by whoever lives outside the law, once and for a price', () => {
    const before = outlaw();
    const after = applyWorldAction(before, FOUND);
    expect(after.world!.group).toEqual({ kind: 'cartel', name: 'La Prueba', zones: [] });
    expect(after.player.funds).toBe(before.player.funds - GROUP_COST);
    expect(after.world!.units.every(({ side }) => side === 'state')).toBe(true);
    expect(worldActionError(after, FOUND)).toBe('in_force');
    expect(worldActionError(rich(outlaw(), GROUP_COST - 1), FOUND)).toBe('needs_funds');
    expect(worldActionError(answered(civilianGame()), FOUND)).toBe('not_here');
    expect(reload(after)).not.toBeNull();
  });

  it.each(['', ' La Prueba', 'x'.repeat(25)])('does not take "%s" for a name', (name) => {
    expect(worldActionError(outlaw(), { ...FOUND, name })).toBe('bad_name');
  });

  it('travels to the server and back', () => {
    expect(unpackStoryMove(packStoryMove(FOUND))).toEqual(FOUND);
    expect(unpackStoryMove(packStoryMove({ ...FOUND, name: ' ' }))).toBeNull();
  });

  it('holds a zone with whoever is on it and is paid for it every turn', () => {
    const held = runZones({ ...boss(), world: { ...boss().world!, units: [unit('resistance', PORT)] } });
    expect(zonesOf(held, 'resistance')).toEqual([PORT]);
    expect(held.player.funds).toBe(boss().player.funds + zoneIncome(held.world!.group!));
    expect(held.player.heat).toBeGreaterThan(boss().player.heat);
  });

  it('loses the zone the state walks into', () => {
    const raided = runZones(withWorldPart(boss([PORT]), { units: [unit('state', PORT)] }));
    expect(zonesOf(raided, 'resistance')).toEqual([]);
    expect(raided.log.at(-1)).toMatchObject({ news: 'zone_lost', province: HOME });
  });

  it('cannot claim ground the state is watching', () => {
    const watched = withWorldPart(boss(), { units: [unit('state', PORT + 1)] });
    const claim = { type: 'act', act: 'claim_zone' } as const;
    expect(worldActionError(watched, claim)).toBe('guarded');
    expect(worldActionError(boss(), claim)).toBeNull();
    expect(worldActionError(boss([PORT]), claim)).not.toBeNull();
  });

  it('recruits where it holds ground, more kinds of forces than a band', () => {
    expect(raisableTypes(boss(), HOME)).toEqual([]);
    expect(raisableTypes(boss([PORT]), HOME)).toEqual(['rebels', 'armor', 'drone']);
    expect(raisableTypes(boss([PORT], 'guerrilla'), HOME)).toEqual(['rebels', 'artillery']);
    const raised = applyWorldAction(boss([PORT]), { type: 'raise_unit', unit: 'armor', province: HOME });
    expect(raised.world!.units.at(-1)).toMatchObject({ side: 'resistance', type: 'armor' });
  });

  it('never counts a provincial capital as a zone', () => {
    expect(ZONES).not.toContain(capitalCell('14'));
  });

  it('is dissolved by a pardon', () => {
    const pardoned = applyWorldAction(
      withWorldPart(boss([PORT]), { hero: { cell: capitalCell('14'), moves: 9 } }),
      { type: 'act', act: 'seek_amnesty' },
    );
    expect(leadsResistance(pardoned)).toBe(false);
    expect(pardoned.world!.group).toBeUndefined();
  });
});

describe('a rival organisation', () => {
  it('starts from one place and takes it from whoever held it', () => {
    const risen = raiseRival(boss([PORT]), PORT, 2);
    expect(zonesOf(risen, 'rebels')).toEqual([PORT]);
    expect(zonesOf(risen, 'resistance')).toEqual([]);
    expect(risen.world!.units).toHaveLength(2);
    expect(raiseRival(risen, PORT, 2)).toBe(risen);
    expect(reload(risen)).not.toBeNull();
  });

  it('is over without people or ground', () => {
    const risen = raiseRival(outlaw(), PORT, 0);
    const alive = runZones(risen);
    expect(alive.world!.rival).toBeDefined();
    const beaten = runZones(loseZone(risen, 'rebels', PORT));
    expect(gripIn(beaten.world!.rival, HOME)).toBeGreaterThan(0);
    expect(beaten.world!.rival).toBeDefined();
    const gone = runZones(shiftGrip(beaten, 'rebels', HOME, -MAX_GRIP));
    expect(gone.world!.rival).toBeUndefined();
    expect(gone.log.at(-1)).toMatchObject({ news: 'rival_over' });
  });
});

describe('a save with an organisation', () => {
  it.each([
    { kind: 'army', name: 'La Prueba', zones: [] },
    { kind: 'cartel', name: '', zones: [] },
    { kind: 'cartel', name: 'La Prueba', zones: [capitalCell('14')] },
    { kind: 'cartel', name: 'La Prueba', zones: ['x'] },
  ])('is refused when it makes no sense: %o', (group) => {
    expect(reload(withWorldPart(outlaw(), { group: group as unknown as ArmedGroup }))).toBeNull();
  });

  it('takes a zone only once', () => {
    const once = takeZone(boss(), 'resistance', PORT);
    expect(takeZone(once, 'resistance', PORT)).toBe(once);
  });
});

describe.each(['kingpin', 'commander'])('starting as a %s', (character) => {
  it('opens outside the law with people, ground and a capital on guard', () => {
    const game = civilianGame(3, { character });
    const { group, outlaw: isOutlaw, units } = game.world!;
    expect(isOutlaw).toBe(true);
    expect(group!.zones).toHaveLength(1);
    expect(units.filter(({ side }) => side === 'resistance')).toHaveLength(2);
    expect(reload(game)).not.toBeNull();
  });
});
