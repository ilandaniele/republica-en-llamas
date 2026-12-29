import type { Language } from '@republica/game-engine';
import { isRecord, RequestError } from '../http.js';

const MAX_AMOUNT = 9999;
const WORD = /^[a-z_]{1,30}$/;
const NUMBERS = ['turn', 'funds', 'renown', 'security', 'heat'] as const;
const WORDS = ['office', 'trade', 'party'] as const;

/** Plain facts about the game, as `name: value` lines. */
export type Situation = string;

const invalid = (field: string) => new RequestError(400, `Invalid ${field}`);

/** One line of the player's, without the marks that fence it in the prompt. */
export function readText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string' || value.length > maxLength) throw invalid(field);
  const text = value
    .replace(/[<>\p{Cc}\p{Cf}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) throw invalid(field);
  return text;
}

export function readLanguage(value: unknown): Language {
  if (value !== 'es' && value !== 'en') throw invalid('language');
  return value;
}

export function readSituation(value: unknown): Situation {
  if (!isRecord(value)) throw invalid('state');
  const numbers = NUMBERS.map((key) => {
    const amount = value[key];
    if (typeof amount !== 'number' || !Number.isFinite(amount)) throw invalid('state');
    return `${key}: ${Math.round(Math.min(MAX_AMOUNT, Math.max(-MAX_AMOUNT, amount)))}`;
  });
  const words = WORDS.map((key) => {
    const word = value[key];
    if (typeof word !== 'string' || !WORD.test(word)) throw invalid('state');
    return `${key}: ${word}`;
  });
  return [...numbers, ...words].join('\n');
}
