import type { ConquestState } from '@republica/game-engine';
import { browserStorage } from '../../../lib/browserStorage.js';

const MEDALS = 'republica-campaign-medals';

/** Who the player finished a campaign with, in this browser. */
export function campaignMedals(): readonly string[] {
  try {
    const saved: unknown = JSON.parse(browserStorage.getItem(MEDALS) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** An era's own president has no character, only the era. */
export function awardMedal({ character, scenarioId }: ConquestState) {
  const id = character ?? scenarioId;
  if (id) browserStorage.setItem(MEDALS, JSON.stringify([...new Set([...campaignMedals(), id])]));
}
