import { atomOf } from '@republica/game-engine';
import type { AtomShift, ConquestLogEntry, ConquestState } from '@republica/game-engine';
import { signed } from '../../labels.js';
import type { Translate } from '../../labels.js';

const LEVELS = [
  { level: 'edge', from: 75 },
  { level: 'tense', from: 55 },
  { level: 'uneasy', from: 30 },
  { level: 'calm', from: 0 },
] as const;
export type AlarmLevel = (typeof LEVELS)[number]['level'];

export const alarmLevel = (alarm: number): AlarmLevel => LEVELS.find(({ from }) => alarm >= from)!.level;

/** From here on the alarm is worth a place over the map. */
export const isAlarming = (alarm: number): boolean => alarmLevel(alarm) !== 'calm';

/** The alarm with its level in words, never by colour alone. */
export const alarmText = (t: Translate, alarm: number): string =>
  t('conquest.atom.reading', {
    value: Math.round(alarm),
    level: t(`conquest.atom.level.${alarmLevel(alarm)}`),
  });

/** People are counted in thousands until they are millions. */
export function deadText(t: Translate, thousands: number, language: string): string {
  const isMillions = thousands >= 1000;
  const count = new Intl.NumberFormat(language, { maximumFractionDigits: isMillions ? 1 : 0 });
  return t(`conquest.atom.${isMillions ? 'millions' : 'thousands'}`, {
    count: count.format(isMillions ? thousands / 1000 : thousands),
  });
}

const SHIFTS = ['alarm', 'suspicion', 'progress', 'dose'] as const;

/** What an answer moves in the nuclear age, for whoever has something to move. */
export function atomChips(t: Translate, game: ConquestState, shift: AtomShift): string[] {
  const hasProgramme = atomOf(game).progress !== null;
  return SHIFTS.filter(
    (key) => shift[key] && (hasProgramme || (key !== 'progress' && key !== 'suspicion')),
  ).map((key) => t(`conquest.atom.outcome.${key}`, { change: signed(shift[key]!) }));
}

type WorldEntry = Extract<ConquestLogEntry, { kind: 'world' }>;
const FATES: readonly string[] = ['vaporized', 'irradiated', 'starved'];

/** The piece of news that ended the game, when it was the bomb or what came after. */
export const fateIn = ({ log }: ConquestState) =>
  log.find((entry): entry is WorldEntry => entry.kind === 'world' && FATES.includes(entry.news));
