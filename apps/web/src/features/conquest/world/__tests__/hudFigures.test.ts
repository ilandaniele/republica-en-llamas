import { beforeAll, expect, it } from 'vitest';
import i18n from 'i18next';
import { createConquestGame } from '@republica/game-engine';
import { initI18n } from '../../../../lib/i18n.js';
import { countryFigures } from '../hudFigures.js';

beforeAll(async () => void (await initI18n()));

it('says every figure of the country in words, never as a text key', () => {
  const game = createConquestGame(7, { playerName: 'Vera', home: '14', world: true });
  const texts = countryFigures(i18n.t, game, null).flatMap(({ value, note }) => [value, note ?? '']);
  expect(texts.join(' ')).toContain('Elecciones en');
  expect(texts.filter((text) => String(text).includes('conquest.'))).toEqual([]);
});
