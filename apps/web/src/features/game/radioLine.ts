import { getAnibalLineKey } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { i18n } from '../../lib/i18n.js';

interface NewsRule {
  id: string;
  lineCount: number;
  condition: (state: GameState) => boolean;
}

/** Breaking news by priority. When nothing matches, Aníbal comments on the state of the country. */
export const NEWS_RULES: NewsRule[] = [
  { id: 'countryAblaze', lineCount: 3, condition: (s) => s.activeCrises.length >= 2 },
  { id: 'pricesOutOfControl', lineCount: 4, condition: (s) => s.economic.inflation >= 80 },
  { id: 'pricesRising', lineCount: 3, condition: (s) => s.economic.inflation >= 40 },
  { id: 'potsAndPans', lineCount: 4, condition: (s) => s.political.popularity <= 15 },
  { id: 'roadblocks', lineCount: 3, condition: (s) => s.political.socialStability <= 20 },
  { id: 'emptyVault', lineCount: 3, condition: (s) => s.economic.foreignReserves <= 15 },
  { id: 'marketPanic', lineCount: 3, condition: (s) => s.economic.marketConfidence <= 20 },
  { id: 'election', lineCount: 3, condition: (s) => s.turn >= 38 },
  {
    id: 'goodStreak',
    lineCount: 3,
    condition: ({ political, economic }) =>
      political.popularity >= 65 && political.socialStability >= 60 && economic.inflation <= 20,
  },
];

export function radioLine(state: GameState): string {
  const news = NEWS_RULES.find(({ condition }) => condition(state));
  if (!news) return i18n.t(getAnibalLineKey(state));
  const popularity = Math.round(state.political.popularity);
  return i18n.t(`radio.${news.id}.${state.turn % news.lineCount}`, {
    inflation: Math.round(state.economic.inflation),
    popularity,
    rest: 100 - popularity,
  });
}
