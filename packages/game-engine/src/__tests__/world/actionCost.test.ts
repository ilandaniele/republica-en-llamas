import { describe, expect, it } from 'vitest';
import {
  WORLD_CARDS,
  answerCost,
  applyConquestAction,
  applyWorldAction,
  canPassEvent,
  capitalCell,
  conquestActionError,
  eventCost,
  mustAnswer,
  worldActionError,
  worldOptions,
} from '../../conquest/index.js';
import type { ConquestState, WorldCard } from '../../conquest/index.js';
import { answered, civilianGame, rich, withWorldPart } from './helpers.js';

const GAME = answered(rich(civilianGame()));
const deal = (id: string, state = GAME): ConquestState =>
  withWorldPart(state, { cards: [{ id, cell: capitalCell('14') } as WorldCard] });
const spent = (state: ConquestState): ConquestState => ({ ...state, actionPoints: 0 });
const pending = (cardId: string, state = GAME): ConquestState => ({
  ...state,
  pendingEvent: { cardId, province: '14' },
});

describe('what answering a card costs', () => {
  it('takes one action for an answer that changes something', () => {
    const before = deal('market_queue');
    const after = applyWorldAction(before, { type: 'answer', choice: 0 });
    expect(after.actionPoints).toBe(before.actionPoints - 1);
  });

  it('lets a card pass for nothing, even with no actions left', () => {
    const before = spent(deal('market_queue'));
    const options = worldOptions(before, before.world!.cards[0]!);
    expect(worldActionError(before, { type: 'answer', choice: 0 })).toBe('no_action_points');
    const after = applyWorldAction(before, { type: 'answer', choice: options.length - 1 });
    expect(after.world!.cards).toEqual([]);
    expect(after.player).toEqual(before.player);
  });

  it('does not add a second way of doing nothing', () => {
    const offer = deal('smuggler_offer');
    const options = worldOptions(offer, offer.world!.cards[0]!);
    expect(options.map(({ id }) => id)).toEqual(['accept', 'report', 'refuse']);
    expect(options.map((option) => answerCost('smuggler_offer', option))).toEqual([1, 1, 0]);
  });

  it('asks for nothing when the card cannot wait', () => {
    const before = spent(deal('river_rising'));
    const options = worldOptions(before, before.world!.cards[0]!);
    expect(mustAnswer('river_rising')).toBe(true);
    expect(options.some(({ id }) => id === 'pass')).toBe(false);
    expect(worldActionError(before, { type: 'answer', choice: options.length - 1 })).toBeNull();
  });

  it('always leaves a free way out of a card that can wait', () => {
    for (const { id } of WORLD_CARDS.filter((card) => !mustAnswer(card.id))) {
      const state = deal(id);
      const options = worldOptions(state, state.world!.cards[0]!);
      expect(
        options.filter((option) => answerCost(id, option) === 0),
        id,
      ).toHaveLength(1);
    }
  });
});

describe('what the cards of a province cost', () => {
  it('takes one action, and none to let it pass', () => {
    const before = pending('school_coop');
    expect(applyConquestAction(before, { type: 'resolve_event', choice: 0 }).actionPoints).toBe(
      before.actionPoints - 1,
    );
    const passed = applyConquestAction(before, { type: 'pass_event' });
    expect(passed.pendingEvent).toBeNull();
    expect(passed.actionPoints).toBe(before.actionPoints);
  });

  it('cannot let an arrest pass', () => {
    const before = spent(pending('arrest'));
    expect(eventCost(before, 'arrest')).toBe(0);
    expect(canPassEvent(before)).toBe(false);
    expect(conquestActionError(before, { type: 'pass_event' })).not.toBeNull();
  });
});
