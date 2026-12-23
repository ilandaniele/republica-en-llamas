import { describe, expect, it } from 'vitest';
import { createConquestGame, triggerConquestEvent } from '@republica/game-engine';
import type { EventCard } from '@republica/game-engine';
import { currentDeal } from '../turnDeal.js';

const national = { id: 'swap' } as EventCard;
const calm = createConquestGame(3, { playerName: 'Ana', home: '14' });
const flooded = triggerConquestEvent(calm, 'flood', '14');

describe('currentDeal', () => {
  it('has nothing on the table without cards, or once the game is over', () => {
    expect(currentDeal({ ...calm, pendingEvent: null }, null)).toBeNull();
    expect(currentDeal({ ...flooded, isOver: true }, national)).toBeNull();
  });

  it('counts a single card, whoever it is for', () => {
    expect(currentDeal(flooded, null)).toMatchObject({ step: 1, total: 1 });
    expect(currentDeal({ ...calm, pendingEvent: null, log: [] }, national)).toMatchObject({
      step: 1,
      total: 1,
    });
  });

  it("counts the province's card first and the presidential one second", () => {
    const first = currentDeal(flooded, national)!;
    const second = currentDeal({ ...flooded, pendingEvent: null }, national)!;
    expect(first).toMatchObject({ step: 1, total: 2 });
    expect(second).toMatchObject({ step: 2, total: 2 });
    expect(second.key).not.toBe(first.key);
  });
});
