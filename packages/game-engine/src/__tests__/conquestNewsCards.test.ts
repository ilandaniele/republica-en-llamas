import { describe, expect, it } from 'vitest';
import { playPath } from '../conquest/pathSimulation.js';
import {
  CARD_REGISTRY,
  NEWS_CARDS,
  NEWS_CARD_PREFIX,
  createConquestGame,
  triggerConquestEvent,
} from '../index.js';
import type { ConquestState } from '../index.js';
import { en } from '../i18n/en.js';
import { es } from '../i18n/es.js';

const start = (scenarioId?: ConquestState['scenarioId']) =>
  createConquestGame(1, { playerName: 'Ana', home: '14', ...(scenarioId && { scenarioId }) });
const dealtTo = (state: ConquestState) => NEWS_CARDS.filter((card) => card.weight(state) > 0);

describe('national news cards', () => {
  it('retell a classic card, in both languages', () => {
    for (const { id } of NEWS_CARDS) {
      expect(CARD_REGISTRY.has(id.slice(NEWS_CARD_PREFIX.length))).toBe(true);
      for (const texts of [es, en]) {
        for (const part of ['title', 'body', 'a', 'b'])
          expect(texts[`conquest.card.${id}.${part}`]).toBeTruthy();
      }
    }
  });

  it('reach a civilian, but not the president, who decides them', () => {
    const civilian = start();
    expect(dealtTo(civilian)).toHaveLength(NEWS_CARDS.length);
    expect(dealtTo({ ...civilian, player: { ...civilian.player, office: 'presidente' } })).toEqual([]);
  });

  it('leave recent names out of the past', () => {
    const past = dealtTo(start('hiperinflacion_1989')).map(({ id }) => id);
    expect(past).toContain('news_eco_001');
    expect(past).not.toContain('news_new_004');
  });

  it('happen where the news says and stir that province', () => {
    const before = start();
    const after = triggerConquestEvent(before, 'news_new_010');
    expect(after.pendingEvent?.province).toBe('30');
    expect(after.provinces['30']!.unrest).toBe(before.provinces['30']!.unrest + 8);
  });

  it('show up in ordinary games without taking over the deck', () => {
    const drawn = [1, 2, 3, 4, 5, 6]
      .flatMap((seed) => playPath(seed, 'none').log)
      .flatMap((entry) => (entry.kind === 'event' ? [entry.cardId] : []));
    const share = drawn.filter((id) => id.startsWith(NEWS_CARD_PREFIX)).length / drawn.length;
    expect(share).toBeGreaterThan(0.1);
    expect(share).toBeLessThan(0.45);
  });
});
