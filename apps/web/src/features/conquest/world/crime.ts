import { crimeLevel } from '@republica/game-engine';
import type { ConquestLogEntry, ConquestState } from '@republica/game-engine';
import type { Translate } from '../labels.js';

/** A crime figure with its level in words, never by colour alone. */
export const crimeText = (t: Translate, value: number): string =>
  t('conquest.crime.reading', { value, level: t(`conquest.crime.level.${crimeLevel(value)}`) });

export const isDangerous = (value: number): boolean => ['high', 'extreme'].includes(crimeLevel(value));

type WorldEntry = Extract<ConquestLogEntry, { kind: 'world' }>;

/** The piece of news that ended the game in a robbery, if that is how it ended. */
export const murderIn = ({ log }: ConquestState) =>
  log.find((entry): entry is WorldEntry => entry.kind === 'world' && entry.news === 'murdered');
