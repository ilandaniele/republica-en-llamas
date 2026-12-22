import { describe, expect, it } from 'vitest';
import { CONQUEST_CARDS, NEWS_CARD_PREFIX } from '@republica/game-engine';
import imageManifest from '../../../assets/image-manifest.json';
import { CARD_SCENES, cardScene } from '../cardScenes.js';

const isNews = (id: string) => id.startsWith(NEWS_CARD_PREFIX);
const ids = CONQUEST_CARDS.map((card) => card.id);

describe('Conquest card illustrations', () => {
  it.each(ids)('%s shows one of the classic illustrations', (id) => {
    expect(isNews(id) || id in CARD_SCENES).toBe(true);
    expect(imageManifest).toHaveProperty(cardScene(id).scene);
  });

  it('gives each national news the picture of its own classic card', () => {
    const scenes = ids.filter(isNews).map((id) => cardScene(id).scene);
    expect(new Set(scenes).size).toBe(scenes.length);
  });

  it('keeps no illustration for a card that does not exist', () => {
    expect(Object.keys(CARD_SCENES).filter((id) => !ids.includes(id))).toEqual([]);
  });
});
