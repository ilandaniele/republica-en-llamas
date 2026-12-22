import { CONQUEST_SCENARIOS, SCENARIO_CALENDARS } from '@republica/game-engine';
import type { ScenarioId } from '@republica/game-engine';

/** Historical scenarios from the oldest to today. */
export const SCENARIOS_BY_YEAR = (Object.keys(CONQUEST_SCENARIOS) as ScenarioId[]).sort(
  (a, b) => SCENARIO_CALENDARS[a].startYear - SCENARIO_CALENDARS[b].startYear,
);
