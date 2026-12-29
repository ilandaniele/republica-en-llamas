import { describe, expect, it } from 'vitest';
import {
  AREAS,
  actsHere,
  actsOffered,
  applyWorldAction,
  capitalCell,
  endConquestTurn,
  hasSayIn,
  heroRoute,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestPlayer, ConquestState } from '../../conquest/index.js';
import { answered, civilianGame, presidentGame, withAtom, withWorldPart } from './helpers.js';

const areasOf = (state: ConquestState) => AREAS.filter((area) => hasSayIn(state, area));
const civilian = answered(civilianGame());
const as = (part: Partial<ConquestPlayer>): ConquestState => ({
  ...civilian,
  player: { ...civilian.player, ...part },
});

describe('what the player has a say in', () => {
  it('is nothing for somebody who has just begun', () => {
    expect(areasOf(civilian)).toEqual([]);
    expect(areasOf(as({ path: 'journalist' }))).toEqual([]);
  });

  it('is everything for a president', () => {
    expect(areasOf(presidentGame())).toEqual([...AREAS]);
  });

  it('opens the units to whoever has people under command', () => {
    expect(hasSayIn(as({ path: 'police', rank: 0 }), 'forces')).toBe(false);
    expect(hasSayIn(as({ path: 'police', rank: 4 }), 'forces')).toBe(true);
    expect(hasSayIn(as({ path: 'military', rank: 4 }), 'forces')).toBe(true);
    expect(hasSayIn(applyWorldAction(civilian, { type: 'act', act: 'go_underground' }), 'forces')).toBe(true);
  });

  it('opens Congress to lawmakers and the bomb once the world fears it', () => {
    expect(hasSayIn(as({ office: 'diputado' }), 'congress')).toBe(true);
    expect(hasSayIn(withWorldPart(civilian, { chamber: 'senado' }), 'congress')).toBe(true);
    expect(hasSayIn(withAtom(civilian, { alarm: 60 }), 'atom')).toBe(true);
  });
});

describe('what is offered on the spot', () => {
  it('leaves out what nobody in that place would think of, though it can still be done', () => {
    expect(actsHere(civilian)).toEqual(expect.arrayContaining(['go_underground', 'dig_shelter']));
    expect(actsOffered(civilian)).not.toContain('go_underground');
    expect(actsOffered(civilian)).not.toContain('dig_shelter');
    expect(worldActionError(civilian, { type: 'act', act: 'go_underground' })).toBeNull();
  });

  it('offers a way out to the wanted and a shelter when the bomb is feared', () => {
    expect(actsOffered(as({ heat: 40 }))).toContain('go_underground');
    expect(actsOffered(withAtom(civilian, { alarm: 90 }))).toContain('dig_shelter');
  });
});

describe('a journey of several turns', () => {
  const to = capitalCell('94');
  const onTheWay = applyWorldAction(civilian, { type: 'walk', to });

  it('knows where each day ends', () => {
    const route = heroRoute(civilian, to)!;
    expect(route.stops).toHaveLength(route.turns);
    expect(route.stops[0]).toBe(route.today);
    expect(route.stops.at(-1)).toBe(route.path.length - 1);
  });

  it('can be left half way, without spending an action', () => {
    expect(onTheWay.world!.hero.target).toBe(to);
    const left = applyWorldAction(onTheWay, { type: 'stay' });
    expect(left.world!.hero.target).toBeUndefined();
    expect(left.world!.hero.cell).toBe(onTheWay.world!.hero.cell);
    expect(left.actionPoints).toBe(onTheWay.actionPoints);
    expect(endConquestTurn(left).world!.hero.cell).toBe(left.world!.hero.cell);
  });

  it('cannot be left when there is none', () => {
    expect(worldActionError(civilian, { type: 'stay' })).toBe('not_here');
  });
});
