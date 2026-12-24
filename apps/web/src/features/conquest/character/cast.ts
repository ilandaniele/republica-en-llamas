import { CONQUEST_CHARACTERS, CONQUEST_SCENARIOS, SCENARIO_CALENDARS } from '@republica/game-engine';
import type { AiPartyId, CharacterGroup, ScenarioId } from '@republica/game-engine';
import { SCENARIOS_BY_YEAR } from '../scenarioOrder.js';

/** Somebody the player can be, as the picker shows them. */
export interface CastMember {
  id: string;
  group: CharacterGroup;
  /** Name of a president; the rest are named after what they do. */
  name?: string;
  party?: AiPartyId;
  /** The president of a historical era, and when it starts. */
  era?: { id: ScenarioId; year: number };
}

const TODAY: readonly CastMember[] = CONQUEST_CHARACTERS.map(({ id, group, president }) => ({
  id,
  group,
  ...president,
}));

const OF_THE_PAST: readonly CastMember[] = SCENARIOS_BY_YEAR.map((id) => ({
  id,
  group: 'president',
  ...CONQUEST_SCENARIOS[id].president,
  era: { id, year: SCENARIO_CALENDARS[id].startYear },
}));

export const CAST: readonly CastMember[] = [...TODAY, ...OF_THE_PAST];

export const CAST_GROUPS: readonly CharacterGroup[] = ['president', 'figure', 'civilian'];

export const castOf = (group: CharacterGroup): readonly CastMember[] =>
  CAST.filter((member) => member.group === group);
