import type { GameOverReason, GameState } from '@republica/game-engine';
import { getCasaRosadaMood, type CasaRosadaMood } from './getCasaRosadaMood.js';
import { getDioramaSituation } from './getDioramaSituation.js';
import { getOutcomeMood } from './getOutcomeMood.js';

/** The mood of the plaza once an inauguration, a fleet or a battle has its say. */
export function getSceneMood(state: GameState, outcome?: GameOverReason): CasaRosadaMood {
  const situation = getDioramaSituation(state, outcome);
  const mood = outcome ? getOutcomeMood(outcome) : getCasaRosadaMood(state);
  if (situation.inauguration) {
    return {
      ...mood,
      sky: 'day',
      crowd: 0,
      celebration: true,
      fire: false,
      police: false,
      helicopter: false,
      labelKey: 'casaRosada.situation.inauguration',
    };
  }
  if (situation.landing) return { ...mood, labelKey: 'casaRosada.situation.landing', sky: 'dusk' };
  if (situation.britishFleet) return { ...mood, labelKey: 'casaRosada.situation.fleet' };
  if (situation.combat)
    return { ...mood, labelKey: 'casaRosada.situation.combat', sky: 'night', celebration: false };
  return mood;
}
