import { describe, expect, it } from 'vitest';
import { CRISIS_ART } from '../event-scenes/dedicatedArt.js';
import { selectScene } from '../event-scenes/selectScene.js';
import manifest from '../../../assets/image-manifest.json';
import pack from '../../../../../../art/crisis-art-pack.json';

describe('crisis card art', () => {
  it('has a generation spec for every crisis card without hand-made art', () => {
    const scenes = Object.values(CRISIS_ART).map(({ scene }) => scene);
    expect(scenes).toHaveLength(25);
    for (const scene of scenes) expect(pack).toHaveProperty(scene);
  });

  it.each(Object.entries(CRISIS_ART))('uses the dedicated scene for %s only once imported', (id, art) => {
    const selected = selectScene(art.category, id, null);
    if (art.scene in manifest) expect(selected).toBe(art.scene);
    else expect(selected).not.toBe(art.scene);
  });
});
