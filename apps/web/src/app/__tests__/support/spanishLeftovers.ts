import { getElectionNight, initGame } from '@republica/game-engine';
import { en } from '@republica/game-engine/i18n/en';
import { es } from '@republica/game-engine/i18n/es';
import { SWING_POOL } from '../../../features/game/congress/congressData.js';

const PROPER_NAMES = [
  ...getElectionNight(initGame('normal', 1)).frames[0]!.districts.map(({ name }) => name),
  ...SWING_POOL.flatMap(({ name, bloc, province }) => [name, bloc, province]),
];

function wordsOf(text: string): string[] {
  return (
    text
      .replace(/\{\{\w+\}\}/g, ' ')
      .toLowerCase()
      .match(/\p{L}{2,}/gu) ?? []
  );
}

const ENGLISH_WORDS = new Set([...Object.values(en), ...PROPER_NAMES].flatMap(wordsOf));
const SPANISH_ONLY_WORDS = new Set(
  Object.values(es)
    .flatMap(wordsOf)
    .filter((word) => !ENGLISH_WORDS.has(word)),
);

/** Texts with a word that the game uses in Spanish and never in English. */
export function spanishLeftovers(texts: string[]): string[] {
  return [...new Set(texts)].filter((text) => wordsOf(text).some((word) => SPANISH_ONLY_WORDS.has(word)));
}
