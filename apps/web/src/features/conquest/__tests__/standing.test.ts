import { beforeAll, describe, expect, it } from 'vitest';
import { createConquestGame } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import i18n from 'i18next';
import { initI18n } from '../../../lib/i18n.js';
import { standingOf } from '../world/worldLabels.js';

const as = (player: Partial<ConquestState['player']>): string => {
  const game = createConquestGame(3, { playerName: 'Ana', home: '14' });
  return standingOf(i18n.t, { ...game, player: { ...game.player, ...player } });
};

describe('who the player is', () => {
  beforeAll(() => initI18n());

  it('names the lack of a job only to somebody who has no office either', () => {
    expect(as({ path: 'none', office: 'civilian' })).toBe('Sin trabajo · Sin cargo');
    expect(as({ path: 'none', office: 'presidente' })).toBe('Presidente');
    expect(as({ path: 'doctor', office: 'presidente' })).toMatch(/Médico.* · Presidente$/);
  });
});
