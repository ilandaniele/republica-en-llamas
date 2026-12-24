import { describe, expect, it } from 'vitest';
import {
  PLACES,
  actsHere,
  applyWorldAction,
  capitalCell,
  nearestProvince,
  worldOptions,
} from '../../conquest/index.js';
import type { ConquestState, FieldUnit, WorldCard } from '../../conquest/index.js';
import { musterArmies, restUnits } from '../../conquest/world/armies.js';
import { sufferAttack } from '../../conquest/world/attacks.js';
import { attackCell } from '../../conquest/world/battle.js';
import { runNations } from '../../conquest/world/diplomacy.js';
import { answered, civilianGame, presidentGame, withWorldPart } from './helpers.js';

const cellOf = (id: string) => PLACES.find((place) => place.id === id)!.cell;
const onTable = (state: ConquestState, card: Omit<WorldCard, 'id'> & { id: string }) =>
  withWorldPart(state, { cards: [card as WorldCard] });
const standingAt = (state: ConquestState, cell: number) =>
  withWorldPart(state, { hero: { ...state.world!.hero, cell } });
const unit = (part: Partial<FieldUnit>): FieldUnit => ({
  id: 1,
  type: 'infantry',
  side: 'state',
  cell: capitalCell('14'),
  strength: 10,
  moves: 6,
  hasFought: false,
  ...part,
});

describe('what each choice really does', () => {
  it('grows the community of the shrine the pilgrims walk to', () => {
    const cell = cellOf('mezquita_palermo');
    const game = answered(civilianGame());
    const after = applyWorldAction(onTable(game, { id: 'pilgrims', cell }), { type: 'answer', choice: 0 });
    const muslims = (state: ConquestState) => state.world!.faiths[nearestProvince(cell)]!.muslim;
    expect(muslims(after)).toBeGreaterThan(muslims(game));
  });

  it('brings the works a legislator trades a vote for to their own province', () => {
    const game = answered(civilianGame());
    const card = { id: 'bill_vote', cell: capitalCell('02'), bill: 'tax_cut' };
    const choice = worldOptions(game, card).findIndex(({ id }) => id === 'trade_vote');
    const after = applyWorldAction(onTable(game, card), { type: 'answer', choice });
    const relief = (id: string) => game.provinces[id]!.unrest - after.provinces[id]!.unrest;
    expect(relief('14')).toBeGreaterThanOrEqual(relief('02') + 4);
  });

  it('keeps presidents away from the docks and the harvest', () => {
    const port = cellOf('puerto_rosario');
    expect(actsHere(standingAt(answered(civilianGame()), port))).toContain('load_ships');
    expect(actsHere(standingAt(presidentGame(), port))).not.toContain('load_ships');
  });

  it('refits the state faster with logistics', () => {
    const tired = withWorldPart(presidentGame(), { units: [unit({ strength: 2 })] });
    const without = withWorldPart(tired, { research: { done: [], current: null, progress: 0 } });
    const supplied = withWorldPart(tired, { research: { done: ['logistics'], current: null, progress: 0 } });
    expect(restUnits(supplied).world!.units[0]!.strength).toBeGreaterThan(
      restUnits(without).world!.units[0]!.strength,
    );
  });

  it('halves the alarm of an attack during an evacuation', () => {
    const game = presidentGame();
    const ready = withWorldPart(game, { decrees: { evacuation: game.turn } });
    const cell = capitalCell('14');
    const unrest = (state: ConquestState) => sufferAttack(state, 'bomb', cell).provinces['14']!.unrest;
    expect(unrest(ready)).toBeLessThan(unrest(game));
  });

  it('counts on allies in a war', () => {
    const war = { nation: 'gb', since: 1, score: 0 };
    const alone = withWorldPart(presidentGame(), { wars: [war], nations: {} });
    const allied = withWorldPart(alone, {
      nations: { br: { relation: 60, tension: 0, treaties: ['defense'] } },
    });
    expect(musterArmies(allied).world!.wars[0]!.score).toBeGreaterThan(
      musterArmies(alone).world!.wars[0]!.score,
    );
  });

  it('always names a rival when a country speaks up', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const [card] = runNations(presidentGame(seed)).world!.cards;
      if (card) expect(card.rival).toMatch(/^[a-z]{2}$/);
    }
  });

  it('tells the president about the battles their army wins and loses', () => {
    const cell = capitalCell('14');
    const fight = (ours: number, theirs: number) =>
      attackCell(
        withWorldPart(presidentGame(), {
          units: [
            unit({ cell: cell + 1, strength: ours }),
            unit({ id: 2, type: 'rebels', side: 'rebels', cell: cell + 2, strength: theirs }),
          ],
        }),
        1,
        cell + 2,
      ).log.at(-1);
    expect(fight(10, 1)).toMatchObject({ news: 'clash_won', unit: 'rebels' });
    expect(fight(1, 10)).toMatchObject({ news: 'clash_lost', unit: 'infantry' });
  });
});
