import { describe, expect, it } from 'vitest';
import {
  PLACES,
  TECH_CARD,
  WORLD_CARDS,
  actsHere,
  applyWorldAction,
  capitalCell,
  endConquestTurn,
  parseConquestSave,
  worldActionError,
  worldOptionError,
  worldOptions,
} from '../../conquest/index.js';
import type { ConquestState, WorldCard } from '../../conquest/index.js';
import { ENCOUNTERS } from '../../conquest/world/cards/encounters.js';
import { sufferAttack } from '../../conquest/world/attacks.js';
import { simulateWorld } from '../../conquest/world/simulation.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

const cardFor = (id: string): WorldCard => ({
  id,
  cell: capitalCell('14'),
  nation: 'br',
  rival: 'cn',
  faith: 'muslim',
  bill: 'tax_cut',
});
const facing = (state: ConquestState, id: string) => withWorldPart(state, { cards: [cardFor(id)] });

describe('cards of the living world', () => {
  it('are all different and always leave a free way out', () => {
    expect(new Set(WORLD_CARDS.map(({ id }) => id)).size).toBe(WORLD_CARDS.length);
    const broke = rich(presidentGame(), 0);
    for (const { id, options } of WORLD_CARDS) {
      expect(options.length, id).toBeGreaterThanOrEqual(2);
      expect(new Set(options.map((option) => option.id)).size, id).toBe(options.length);
      const state = facing(broke, id);
      expect(
        options.some((_, choice) => !worldOptionError(state, choice)),
        id,
      ).toBe(true);
    }
  });

  it('can be answered any way without breaking the save', () => {
    const wealthy = rich(presidentGame());
    for (const { id, options } of WORLD_CARDS) {
      options.forEach((option, choice) => {
        const state = facing(wealthy, id);
        if (worldOptionError(state, choice)) return;
        const after = applyWorldAction(state, { type: 'answer', choice });
        expect(
          after.world!.cards.some((card) => card.id === id),
          `${id}/${option.id}`,
        ).toBe(false);
        expect(parseConquestSave(JSON.parse(JSON.stringify(after))), `${id}/${option.id}`).not.toBeNull();
      });
    }
  });

  it('hold back every other order and the end of the turn', () => {
    const state = facing(presidentGame(), 'war_council');
    expect(worldActionError(state, { type: 'walk', to: capitalCell('66') })).toBe('card_pending');
    expect(endConquestTurn(state)).toBe(state);
    expect(worldActionError(presidentGame(), { type: 'answer', choice: 0 })).toBe('no_card');
    expect(worldActionError(state, { type: 'answer', choice: 9 })).toBe('bad_choice');
  });

  it('offers inventions the country can start', () => {
    const state = withWorldPart(presidentGame(), { cards: [{ id: TECH_CARD, cell: 0 }] });
    const [first] = worldOptions(state, state.world!.cards[0]!);
    expect(applyWorldAction(state, { type: 'answer', choice: 0 }).world!.research.current).toBe(first!.id);
  });

  it('has someone to meet in every kind of place', () => {
    const game = answered(civilianGame());
    const president = presidentGame();
    for (const { cell, kind } of PLACES) {
      const spot = { cell, kind, terrain: 'plain' as const };
      expect(
        ENCOUNTERS.some(({ when }) => when!(game, spot) > 0),
        kind,
      ).toBe(true);
      expect(
        ENCOUNTERS.some(({ when }) => when!(president, spot) > 0),
        kind,
      ).toBe(true);
    }
  });
});

describe('the player on the map', () => {
  it('starts in their province, the president in the capital', () => {
    expect(presidentGame().world!.hero.cell).toBe(capitalCell('02'));
    const starts = new Set(Array.from({ length: 12 }, (_, seed) => civilianGame(seed + 1).world!.hero.cell));
    expect(starts.size).toBeGreaterThan(1);
  });

  it('walks for free and meets someone in the city it reaches', () => {
    const game = withWorldPart(answered(civilianGame()), { hero: { cell: capitalCell('14'), moves: 60 } });
    const arrived = applyWorldAction(game, { type: 'walk', to: capitalCell('82') });
    expect(arrived.world!.hero.cell).toBe(capitalCell('82'));
    expect(arrived.actionPoints).toBe(game.actionPoints);
    expect(arrived.world!.cards).toHaveLength(1);
  });

  it('can only steal where there is something to steal, and once underground', () => {
    const base = PLACES.find(({ kind }) => kind === 'base')!;
    const visitor = withWorldPart(answered(civilianGame()), { hero: { cell: base.cell, moves: 10 } });
    expect(actsHere(visitor)).toContain('visit_troops');
    expect(actsHere(visitor)).not.toContain('steal_tank');
    const outlaw = applyWorldAction(visitor, { type: 'act', act: 'go_underground' });
    expect(actsHere(outlaw)).toContain('steal_tank');
    const tried = applyWorldAction(outlaw, { type: 'act', act: 'steal_tank' });
    expect(tried.player.heat).toBeGreaterThan(outlaw.player.heat);
    expect(tried.log.some((entry) => entry.kind === 'world' && entry.news === 'dispatched')).toBe(true);
  });

  it('leaves a mark on the map where an attack happened', () => {
    const hit = sufferAttack(presidentGame(), 'bomb', capitalCell('14'));
    expect(hit.world!.scars).toContainEqual(
      expect.objectContaining({ kind: 'bomb', cell: capitalCell('14') }),
    );
    expect(hit.provinces['14']!.unrest).toBeGreaterThan(presidentGame().provinces['14']!.unrest);
  });
});

describe('whole games', () => {
  const starts = {
    civilian: {},
    president: { home: '02', scenarioId: 'libertad_avanza_2023', startAs: 'president' },
    crisis: { home: '02', scenarioId: 'corralito_2001', startAs: 'president' },
    war: { warMode: true },
  } as const;

  it.each(Object.entries(starts))('a %s game always reaches its end with a sound save', (_, options) => {
    for (let seed = 1; seed <= 6; seed++) {
      const end = simulateWorld(seed, options, (state, step) => {
        if (step !== 'end_turn') return;
        expect(parseConquestSave(JSON.parse(JSON.stringify(state)))).not.toBeNull();
      });
      expect(end.isOver).toBe(true);
      expect(JSON.stringify(end).length).toBeLessThan(60_000);
    }
  });

  it('leaves the classic game untouched', () => {
    expect(civilianGame(1, { world: false }).world).toBeUndefined();
    expect(civilianGame(1, { startAs: 'voter' }).world).toBeUndefined();
  });
});

/** A save as text gives it back: anything may be anywhere. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;

describe('untrusted saves', () => {
  const broken = (change: (world: Record<string, unknown>) => void) => {
    const state = JSON.parse(JSON.stringify(presidentGame()));
    change(state.world);
    return parseConquestSave(state);
  };

  it.each([
    ['a unit off the map', (w: Loose) => (w.units[0].cell = 99_999)],
    ['an invented unit', (w: Loose) => (w.units[0].type = 'godzilla')],
    ['two units with one id', (w: Loose) => (w.units[1].id = w.units[0].id)],
    ['a hero at sea', (w: Loose) => (w.hero.cell = 0)],
    ['an unknown country', (w: Loose) => (w.nations.zz = { relation: 0, tension: 0, treaties: [] })],
    ['a card without its country', (w: Loose) => (w.cards = [{ id: 'nation_spy', cell: 5 }])],
    ['an unknown card', (w: Loose) => (w.cards = [{ id: 'constructor', cell: 5 }])],
    ['a made-up technology', (w: Loose) => w.research.done.push('time_travel')],
    ['missing faiths', (w: Loose) => delete w.faiths['14']],
    ['no list of units', (w: Loose) => (w.units = null)],
  ])('refuses %s', (_, change) => {
    expect(broken(change)).toBeNull();
  });

  it('accepts one nobody touched', () => {
    expect(broken(() => {})).not.toBeNull();
  });
});
