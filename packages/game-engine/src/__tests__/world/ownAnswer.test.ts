import { describe, expect, it } from 'vitest';
import {
  OWN_EFFECT_KEYS,
  TECH_CARD,
  WORLD_CARDS,
  applyStoryMove,
  applyWorldAction,
  boundOwnEffect,
  capitalCell,
  newStoryRecord,
  ownEffectFor,
  parseConquestSave,
  recordStoryMove,
  takesOwnAnswer,
  unpackStoryLog,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState, OwnEffect, StoryMove, WorldCard } from '../../conquest/index.js';
import { createRng } from '../../utils.js';
import { answered, civilianGame, rich, withWorldPart } from './helpers.js';

const OPEN_CARD = WORLD_CARDS.find(({ id }) => takesOwnAnswer(id))!.id;
const deal = (state: ConquestState, ...ids: string[]) =>
  withWorldPart(answered(state), {
    cards: ids.map((id): WorldCard => ({ id, cell: capitalCell('14') })),
  });
const GAME = deal(rich(civilianGame()), OPEN_CARD);
const own = (effect: OwnEffect): StoryMove => ({ type: 'own_answer', effect });
const RECORD = newStoryRecord({ playerName: 'Vera', home: '14', character: 'mayor' }, 'ticket');

const WORTH: Record<string, number> = { support: 1.5, unrest: -1, heat: -1 };
const valueOf = (effect: OwnEffect) =>
  Object.entries(effect).map(([key, amount]) => amount * (WORTH[key] ?? 1));

describe('the bounds of an own answer', () => {
  it('gives nothing for free', () => {
    expect(boundOwnEffect({ funds: 1000, renown: 100 })).toEqual({});
    expect(boundOwnEffect({ unrest: -50 })).toEqual({});
  });

  it('keeps known keys with whole numbers in range', () => {
    const effect = boundOwnEffect({ funds: -900, renown: 6.9, rank: 5, nation: { dollar: -9 }, heat: '9' });
    expect(effect).toEqual({ funds: -20, renown: 6 });
    expect(boundOwnEffect({ funds: NaN, renown: -Infinity, security: null })).toEqual({});
  });

  it('shrinks the good side to what the bad side pays', () => {
    expect(boundOwnEffect({ funds: -4, renown: 7, security: 6 })).toEqual({
      funds: -4,
      renown: 3,
      security: 2,
    });
  });

  it('takes no more than the player holds, and pays only for that', () => {
    expect(boundOwnEffect({ funds: -10, renown: 7 }, { funds: 2 })).toEqual({ funds: -2, renown: 3 });
    expect(boundOwnEffect({ funds: -10, renown: 7 }, { funds: 0 })).toEqual({});
  });

  it('never ends better than a good card, and bounding twice changes nothing', () => {
    const rng = createRng(7);
    for (let i = 0; i < 500; i++) {
      const raw = Object.fromEntries(OWN_EFFECT_KEYS.map((key) => [key, (rng() - 0.5) * 80]));
      const effect = boundOwnEffect(raw);
      const values = valueOf(effect);
      const gain = values.filter((value) => value > 0).reduce((a, b) => a + b, 0);
      const cost = -values.filter((value) => value < 0).reduce((a, b) => a + b, 0);
      expect(gain).toBeLessThanOrEqual(Math.min(12, cost * 1.5));
      expect(boundOwnEffect(effect)).toEqual(effect);
    }
  });

  it('leaves out the votes of somebody without a party', () => {
    const loner = { ...GAME, player: { ...GAME.player, party: null } };
    expect(ownEffectFor(loner, { support: -5, renown: 7 })).toEqual({});
  });
});

describe('answering a card in the player’s own words', () => {
  it('clears the card and applies the bounded effect, without touching the game before', () => {
    const before = JSON.stringify(GAME);
    const next = applyWorldAction(GAME, { type: 'own_answer', effect: { funds: -999, renown: 4 } });
    expect(next.world!.cards).toEqual([]);
    expect(next.player.funds).toBe(GAME.player.funds - 20);
    expect(next.player.renown).toBe(GAME.player.renown + 4);
    expect(next.actionPoints).toBe(GAME.actionPoints - 1);
    expect(JSON.stringify(GAME)).toBe(before);
  });

  it('needs a card, and one that can end in other ways', () => {
    const effect = { funds: -1 };
    expect(worldActionError(answered(GAME), { type: 'own_answer', effect })).toBe('no_card');
    for (const id of [TECH_CARD, 'robbery', 'bomb_incoming', 'bill_vote', 'chamber_choice'])
      expect(worldActionError(deal(GAME, id), { type: 'own_answer', effect })).toBe('bad_choice');
    const robbed = deal(GAME, 'robbery');
    expect(applyStoryMove(robbed, own(effect))).toBe(robbed);
  });

  it('leaves most cards open to it', () => {
    expect(WORLD_CARDS.filter(({ id }) => takesOwnAnswer(id)).length).toBeGreaterThan(
      WORLD_CARDS.length * 0.7,
    );
  });
});

describe('a game with an own answer and the ranking', () => {
  it('ends the record, even one that was already full', () => {
    expect(recordStoryMove(RECORD, own({ funds: -1 }))).toBeNull();
    expect(recordStoryMove({ ...RECORD, full: true }, own({ funds: -1 }))).toBeNull();
    expect(recordStoryMove({ ...RECORD, full: true }, { type: 'end_turn' })).toMatchObject({ full: true });
  });

  it('is refused by the server when the log holds it', () => {
    expect(unpackStoryLog([own({ funds: -1 })])).toBeNull();
  });

  it('still loads from a save', () => {
    const game = applyStoryMove(GAME, own({ funds: -5, renown: 3 }));
    const save = JSON.parse(JSON.stringify({ game, record: null })) as unknown;
    expect(parseConquestSave(save)?.game).toEqual(game);
  });
});
