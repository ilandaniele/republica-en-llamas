import { describe, expect, it } from 'vitest';
import { ALL_CARDS } from '@republica/game-engine';
import manifest from '../../../assets/image-manifest.json';
import { selectPresidentScene } from '../event-scenes/presidentScenes.js';
import { selectScene } from '../event-scenes/selectScene.js';
import { SHARED_CARDS_WITH_SCENE, TOPICS_WITH_SCENE, topicScene } from '../event-scenes/topicArt.js';

const cardIds = new Set(ALL_CARDS.map((card) => card.id));

describe('topic art', () => {
  it('names only cards and topics that exist, with imported scenes', () => {
    expect(SHARED_CARDS_WITH_SCENE.filter((id) => !cardIds.has(id))).toEqual([]);
    const topics = TOPICS_WITH_SCENE.filter(
      (topic) => ![...cardIds].some((id) => /^(exp|pres)_/.test(id) && id.endsWith(`_${topic}`)),
    );
    expect(topics).toEqual([]);
    const scenes = [...cardIds].map(topicScene).filter((scene) => scene !== undefined);
    expect(scenes.filter((scene) => !(scene in manifest))).toEqual([]);
  });

  it('shows the subject first and the president in the second stage', () => {
    const finalScene = (id: string) => selectPresidentScene(selectScene('social', id, null), id, 'milei');
    expect(finalScene('exp_milei_guardias_hospital')).toBe('soc_health');
    expect(finalScene('exp_milei_guardias_hospital_followup')).toMatch(/^president_milei_/);
  });

  it('shows the president under attack in the assassination attempts', () => {
    expect(selectPresidentScene('pol_congress', 'sec_atentado_plaza', 'milei')).toBe(
      'president_milei_crisis',
    );
  });
});
