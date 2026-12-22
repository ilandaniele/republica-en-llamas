import type { PressStat } from '@republica/game-engine';

const CAREER_STATS: PressStat[] = ['support', 'alliances', 'budget', 'integrity'];

export function pressStatKey(stat: PressStat): string {
  return CAREER_STATS.includes(stat) ? `career.stat.${stat}` : `meter.${stat}`;
}
