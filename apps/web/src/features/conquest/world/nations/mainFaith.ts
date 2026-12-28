import { nationOf } from '@republica/game-engine';
import type { Faith } from '@republica/game-engine';

/** The rules count them with the other Christians who are not Catholic. */
const ORTHODOX = new Set([
  'ru',
  'ua',
  'by',
  'gr',
  'ro',
  'bg',
  'rs',
  'ge',
  'am',
  'et',
  'er',
  'md',
  'cy',
  'me',
  'mk',
]);

export const mainFaith = (nation: string): Faith | 'orthodox' =>
  ORTHODOX.has(nation) ? 'orthodox' : nationOf(nation).faith;
