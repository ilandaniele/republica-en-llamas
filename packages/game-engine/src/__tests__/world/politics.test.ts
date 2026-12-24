import { describe, expect, it } from 'vitest';
import {
  BILLS,
  CHAMBER_SEATS,
  FAITHS,
  NATIONS,
  TECHNOLOGIES,
  WAR_RUNG,
  applyWorldAction,
  chamberSeats,
  decreeError,
  diplomacyError,
  inForce,
  openTechnologies,
  tiesWith,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState } from '../../conquest/index.js';
import { voteBill } from '../../conquest/world/congress.js';
import { escalate } from '../../conquest/world/diplomacy.js';
import { growFaith } from '../../conquest/world/faith.js';
import { changeTies } from '../../conquest/world/nations.js';
import { runResearch } from '../../conquest/world/tech.js';
import { civilianGame, presidentGame, rich, answered, withWorldPart } from './helpers.js';

describe('the tree of inventions', () => {
  it('only needs inventions that exist and are drawn before', () => {
    const tiers = new Map(TECHNOLOGIES.map(({ id, tier }) => [id, tier]));
    for (const { id, needs, tier } of TECHNOLOGIES)
      for (const need of needs) expect(tiers.get(need), `${id} needs ${need}`).toBeLessThan(tier + 1);
  });

  it('can be finished whole', () => {
    let state = presidentGame();
    for (let step = 0; step < TECHNOLOGIES.length; step++) {
      const [next] = openTechnologies(state);
      const { research } = state.world!;
      state = withWorldPart(state, { research: { ...research, done: [...research.done, next!.id] } });
    }
    expect(openTechnologies(state)).toHaveLength(0);
  });

  it('is directed by the president, turn after turn', () => {
    const game = presidentGame();
    const tech = openTechnologies(game)[0]!.id;
    expect(worldActionError(answered(civilianGame()), { type: 'research', tech })).toBe('not_president');
    expect(worldActionError(game, { type: 'research', tech: 'swarms' })).toBe('needs_tech');
    let state = applyWorldAction(game, { type: 'research', tech });
    for (let turn = 0; turn < 8 && !state.world!.research.done.length; turn++) state = runResearch(state);
    expect(state.world!.research.done).toEqual([tech]);
  });
});

describe('Congress', () => {
  it('seats every chamber in full', () => {
    const total = (state: ConquestState, chamber: 'diputados' | 'senado') =>
      Object.values(chamberSeats(state, chamber)).reduce((sum, seats) => sum + seats, 0);
    expect(total(presidentGame(), 'diputados')).toBe(CHAMBER_SEATS.diputados);
    expect(total(presidentGame(), 'senado')).toBe(CHAMBER_SEATS.senado);
  });

  it('counts every seat once and only passes a majority', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const { vote } = voteBill(presidentGame(seed), { bill: BILLS[seed % BILLS.length]!.id }).world!;
      const away = vote!.blocs.reduce((sum, bloc) => sum + bloc.away, 0);
      expect(vote!.yes + vote!.no + away).toBe(CHAMBER_SEATS.diputados);
      expect(vote!.passed).toBe(vote!.yes > vote!.no);
    }
  });

  it('listens to lobbying', () => {
    const votes = (everyone: number) =>
      Array.from(
        { length: 12 },
        (_, seed) => voteBill(presidentGame(seed + 1), { bill: 'wealth_tax' }, { everyone }).world!.vote!.yes,
      ).reduce((sum, yes) => sum + yes, 0);
    expect(votes(1)).toBeGreaterThan(votes(0));
  });

  it('lets a legislator vote what the president sends', () => {
    const member = answered(civilianGame());
    const seated: ConquestState = {
      ...member,
      player: { ...member.player, office: 'diputado', party: 'ucr', renown: 60 },
    };
    const card = { id: 'bill_vote', cell: seated.world!.hero.cell, bill: 'tax_cut' };
    const asked = withWorldPart(seated, { chamber: 'senado', cards: [card] });
    const voted = applyWorldAction(asked, { type: 'answer', choice: 1 });
    expect(voted.world!.vote).toMatchObject({ bill: 'tax_cut', chamber: 'senado' });
    expect(voted.world!.cards).toHaveLength(0);
  });

  it('makes a president wait before sending the same bill again', () => {
    const sent = applyWorldAction(presidentGame(), { type: 'send_bill', bill: 'tax_cut' });
    expect(sent.world!.vote?.bill).toBe('tax_cut');
    expect(worldActionError(answered(sent), { type: 'send_bill', bill: 'tax_cut' })).toBe('not_ready');
    expect(worldActionError(presidentGame(), { type: 'send_bill', bill: 'nonsense' })).toBe('bad_bill');
    expect(worldActionError(presidentGame(), { type: 'send_bill', bill: 'official_faith' })).toBe('bad_bill');
  });
});

describe('the world', () => {
  it('knows every country once, each with a place on the globe', () => {
    expect(NATIONS.length).toBeGreaterThanOrEqual(190);
    expect(new Set(NATIONS.map(({ id }) => id)).size).toBe(NATIONS.length);
    for (const { id, lon, lat, power, faith, lean } of NATIONS) {
      expect(Math.abs(lon) <= 180 && Math.abs(lat) <= 90, id).toBe(true);
      expect(power, id).toBeGreaterThan(0);
      expect(faith && lean, id).toBeTruthy();
    }
  });

  it('climbs to war one rung at a time', () => {
    let state = presidentGame();
    for (let rung = 1; rung < WAR_RUNG; rung++) {
      state = escalate(state, 'cl');
      expect(tiesWith(state, 'cl').tension).toBe(rung);
      expect(state.world!.wars).toHaveLength(0);
    }
    state = escalate(state, 'cl');
    expect(state.world!.wars).toEqual([{ nation: 'cl', since: state.turn, score: 0 }]);
    expect(diplomacyError(state, 'cl', 'free_trade')).toBe('at_war');
    expect(diplomacyError(state, 'cl', 'peace')).toBe('unwilling');
  });

  it('only signs with countries that trust Argentina', () => {
    const game = rich(presidentGame());
    expect(diplomacyError(game, 'jp', 'free_trade')).toBe('cold_relation');
    const friendly = changeTies(game, 'jp', () => ({ relation: 60 }));
    expect(diplomacyError(friendly, 'jp', 'free_trade')).toBeNull();
    const signed = applyWorldAction(friendly, { type: 'diplomacy', nation: 'jp', move: 'free_trade' });
    expect(signed.world!.vote).toMatchObject({ bill: 'free_trade', nation: 'jp' });
    expect(tiesWith(signed, 'jp').treaties.includes('trade')).toBe(signed.world!.vote!.passed);
  });

  it('refuses strikes before the clashes begin, and unknown countries', () => {
    expect(diplomacyError(presidentGame(), 'br', 'strike')).toBe('wrong_rung');
    const lost = { type: 'diplomacy', nation: '__proto__', move: 'visit' } as const;
    expect(worldActionError(presidentGame(), lost)).toBe('bad_choice');
  });
});

describe('emergency orders and religion', () => {
  it('keeps an order in force and then rests', () => {
    const signed = applyWorldAction(presidentGame(), { type: 'decree', decree: 'curfew' });
    expect(inForce(signed, 'curfew')).toBe(true);
    expect(decreeError(signed, 'curfew')).toBe('in_force');
    expect(decreeError({ ...signed, turn: signed.turn + 3 }, 'curfew')).toBe('not_ready');
    expect(decreeError({ ...signed, turn: signed.turn + 7 }, 'curfew')).toBeNull();
  });

  it('keeps every province adding up to a hundred', () => {
    const grown = growFaith(presidentGame(), '14', 'muslim', 12);
    const shares = grown.world!.faiths['14']!;
    expect(shares.muslim).toBeCloseTo(14, 1);
    expect(FAITHS.reduce((sum, faith) => sum + shares[faith], 0)).toBeCloseTo(100, 0);
  });
});
