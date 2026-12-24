import { describe, expect, it } from 'vitest';
import {
  CHAMBER_SEATS,
  FAITHS,
  TECHNOLOGIES,
  applyWorldAction,
  canHeroGo,
  capitalCell,
  diplomacyError,
  provinceOf,
  tiesWith,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState, FieldUnit, WorldCard } from '../../conquest/index.js';
import { clearArrivals } from '../../conquest/world/armies.js';
import { countVotes } from '../../conquest/world/congress.js';
import { runNations, signPeace, startWar } from '../../conquest/world/diplomacy.js';
import { growFaith } from '../../conquest/world/faith.js';
import { CELL_COUNT, adjacentCells, isAbroad, isSea } from '../../conquest/world/grid.js';
import { startingCell } from '../../conquest/world/hero.js';
import { changeTies } from '../../conquest/world/nations.js';
import { placeUnit, unitsOf } from '../../conquest/world/state.js';
import { isWorld } from '../../conquest/world/validate.js';
import { withProvince } from '../../conquest/support.js';
import { answered, civilianGame, presidentGame, withWorldPart } from './helpers.js';

const CORDOBA = capitalCell('14');
const deal = (state: ConquestState, ...cards: (Omit<WorldCard, 'cell'> & Partial<WorldCard>)[]) =>
  withWorldPart(state, { cards: cards.map((card) => ({ cell: CORDOBA, ...card })) });
const bandAt = (state: ConquestState, cell: number) =>
  placeUnit(state, cell, { type: 'rebels', side: 'resistance' });

/** An island the ferry never calls at. */
const ISLAND = Array.from({ length: CELL_COUNT }, (_, cell) => cell).find(
  (cell) => provinceOf(cell) === '94' && !isSea(cell) && !isAbroad(cell) && !canHeroGo(civilianGame(), cell),
);

describe('places nobody can leave', () => {
  it('never starts a life on them', () => {
    const cells = Array.from({ length: 200 }, (_, i) => {
      const rolls = [0, i / 200];
      return startingCell('94', () => rolls.shift()!);
    });
    expect(cells.every((cell) => canHeroGo(civilianGame(), cell))).toBe(true);
  });

  it('keeps the presidential plane from landing on them', () => {
    expect(ISLAND).toBeDefined();
    expect(canHeroGo(presidentGame(), ISLAND!)).toBe(false);
  });
});

describe('units in the field', () => {
  it('makes a column wait a turn, so that garrisons are no shortcut', () => {
    const game = withProvince(presidentGame(), '14', () => ({
      troops: 8,
      units: { army: 8, gendarmerie: 0, police: 0, rebels: 0 },
    }));
    const out = applyWorldAction(game, { type: 'form_column', unit: 'infantry', province: '14' });
    expect(out.world!.units.at(-1)).toMatchObject({ moves: 0, hasFought: true });
  });

  it('charges nothing for a band there is no room for', () => {
    const outlaw = withWorldPart(answered(civilianGame()), { outlaw: true, arms: 3 });
    const full = Array.from({ length: 16 }).reduce<ConquestState>((next) => bandAt(next, CORDOBA), outlaw);
    expect(unitsOf(full, 'resistance')).toHaveLength(16);
    expect(worldActionError(full, { type: 'act', act: 'raise_band' })).toBe('too_many_units');
    const shelter = deal(full, { id: 'farm_shelter' });
    expect(worldActionError(shelter, { type: 'answer', choice: 1 })).toBe('too_many_units');
  });

  it('stops waiting beside a place one of its own already holds', () => {
    const side = { type: 'infantry', side: 'state', strength: 10, moves: 0, hasFought: false } as const;
    const near = adjacentCells(CORDOBA)[0]!;
    const units: FieldUnit[] = [
      { ...side, id: 1, cell: CORDOBA },
      { ...side, id: 2, cell: near, target: CORDOBA },
      { ...side, id: 3, cell: capitalCell('02'), target: CORDOBA },
    ];
    const cleared = clearArrivals(withWorldPart(presidentGame(), { units, nextUnit: 4 }));
    expect(cleared.world!.units.map(({ target }) => target)).toEqual([undefined, undefined, CORDOBA]);
  });
});

describe('wars and peace', () => {
  it('ends the wars of a president of the computer', () => {
    const war = { ...startWar(answered(civilianGame()), 'cl'), turn: 9 };
    expect(war.world!.wars).toHaveLength(1);
    expect(runNations(war).world!.wars).toHaveLength(0);
    const losing = withWorldPart(war, { wars: [{ nation: 'cl', since: 8, score: -30 }] });
    expect(runNations(losing).world!.wars).toHaveLength(1);
    const lost = withWorldPart(war, { wars: [{ nation: 'cl', since: 8, score: -70 }] });
    expect(runNations(lost).world!.wars).toHaveLength(0);
  });

  it('gives occupied cities back once the last war is over', () => {
    const occupied = withProvince(startWar(presidentGame(), 'cl'), '58', () => ({ force: 'foreign' }));
    const alsoBrazil = startWar(occupied, 'br');
    expect(signPeace(occupied, 'cl').provinces['58']!.force).toBe('state');
    expect(signPeace(alsoBrazil, 'cl').provinces['58']!.force).toBe('foreign');
  });

  it('lets only peace cool a country at war', () => {
    const quarrel = { id: 'nation_clash', nation: 'cl' };
    const war = deal(startWar(presidentGame(), 'cl'), quarrel);
    const backed = applyWorldAction(war, { type: 'answer', choice: 0 });
    expect(tiesWith(backed, 'cl').tension).toBe(7);
    expect(diplomacyError(backed, 'cl', 'strike')).not.toBe('wrong_rung');
    expect(startWar(deal(presidentGame(), quarrel), 'cl').world!.cards).toHaveLength(0);
  });

  it('brings the closest friend into the war', () => {
    const tense = changeTies(presidentGame(), 'cl', () => ({ tension: 6 }));
    const friendly = changeTies(tense, 'br', () => ({ relation: 60 }));
    const card = { id: 'nation_declares_war', nation: 'cl' };
    const war = applyWorldAction(deal(friendly, card), { type: 'answer', choice: 1 });
    expect(war.world!.wars).toHaveLength(1);
    expect(tiesWith(war, 'br').treaties).toContain('defense');
    expect(war.log.some((entry) => entry.kind === 'world' && entry.news === 'ally_joined')).toBe(true);
  });
});

describe('communities', () => {
  it('always add up to the whole province', () => {
    const grown = Array.from({ length: 60 }).reduce<ConquestState>(
      (next, _, i) => growFaith(next, '14', FAITHS[i % FAITHS.length]!, (i % 5) - 1.7),
      civilianGame(),
    );
    const total = FAITHS.reduce((sum, faith) => sum + grown.world!.faiths['14']![faith], 0);
    expect(total).toBeCloseTo(100, 5);
  });
});

describe('saves that would break the game', () => {
  const accepts = (...cards: Parameters<typeof deal>[1][]) => isWorld(deal(civilianGame(), ...cards).world);

  it('refuses a treaty without its country and a faith without its name', () => {
    expect(accepts({ id: 'bill_vote', bill: 'free_trade' })).toBe(false);
    expect(accepts({ id: 'bill_vote', bill: 'official_faith' })).toBe(false);
    expect(accepts({ id: 'bill_vote', bill: 'free_trade', nation: 'br' })).toBe(true);
    expect(accepts({ id: 'bill_vote', bill: 'tax_cut' })).toBe(true);
  });

  it('refuses a choice of technology with none left', () => {
    expect(accepts({ id: 'tech_choice' })).toBe(true);
    const research = { done: TECHNOLOGIES.map(({ id }) => id), current: null, progress: 0 };
    const done = withWorldPart(deal(civilianGame(), { id: 'tech_choice' }), { research });
    expect(isWorld(done.world)).toBe(false);
  });

  it('refuses a vote that does not fill the chamber', () => {
    const [game, vote] = countVotes(presidentGame(), { bill: 'tax_cut' });
    const seats = vote.blocs.reduce((sum, { yes, no, away }) => sum + yes + no + away, 0);
    expect(seats).toBe(CHAMBER_SEATS[vote.chamber]);
    expect(isWorld(withWorldPart(game, { vote }).world)).toBe(true);
    expect(isWorld(withWorldPart(game, { vote: { ...vote, blocs: [] } }).world)).toBe(false);
  });
});
