import { describe, expect, it } from 'vitest';
import { CONQUEST_CARDS } from '@republica/game-engine';
import imageManifest from '../../../assets/image-manifest.json';
import { CARD_SCENES } from '../cardScenes.js';

describe('Conquest card illustrations', () => {
  it.each(CONQUEST_CARDS.map((card) => card.id))('%s shows one of the classic illustrations', (id) => {
    const scene = CARD_SCENES[id]?.scene;
    expect(scene).toBeDefined();
    expect(imageManifest).toHaveProperty(scene!);
  });

  it('keeps no illustration for a card that does not exist', () => {
    const ids = new Set(CONQUEST_CARDS.map((card) => card.id));
    expect(Object.keys(CARD_SCENES).filter((id) => !ids.has(id))).toEqual([]);
  });
});
