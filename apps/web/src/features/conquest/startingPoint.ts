import { CONQUEST_SCENARIOS, HISTORICAL_SCENARIOS, SITUATION_IDS } from '@republica/game-engine';
import type { ScenarioId, SituationId } from '@republica/game-engine';
import { scenarioImage } from '../../components/illustrations/event-scenes/scenarioImages.js';

/** Where a game begins: today as it is or as the real news tell it, today in trouble, or another era. */
export type StartingPoint = 'free' | 'news' | SituationId | ScenarioId;

export const eraOf = (start: StartingPoint): ScenarioId | null =>
  Object.hasOwn(CONQUEST_SCENARIOS, start) ? (start as ScenarioId) : null;

export const situationOf = (start: StartingPoint): SituationId | null =>
  SITUATION_IDS.find((id) => id === start) ?? null;

/** The picture of a start; today as it is has none. */
export function startImage(start: StartingPoint): string {
  const era = eraOf(start);
  if (era) return scenarioImage(era) ?? '';
  const situation = situationOf(start);
  return situation ? `start_${situation}` : '';
}

/** The text that tells what a start is like, except for an ordinary today. */
export function startHint(start: StartingPoint): string | null {
  const era = eraOf(start);
  if (era) return HISTORICAL_SCENARIOS[era].descriptionKey;
  const situation = situationOf(start);
  return situation && `conquest.situation.${situation}.hint`;
}
