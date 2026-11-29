import type { GameState } from '../types.js';
import { clamp } from '../utils.js';
import { HIGH_CRIME } from './constants.js';
import { nudge, withWorld } from './nudge.js';
import { pandemicCrimePressure } from './pandemic.js';

function crimeTarget({ economic, political }: GameState): number {
  return (
    30 +
    Math.max(0, -economic.gdpGrowth) * 4 +
    Math.max(0, 50 - political.socialStability) * 0.5 +
    (economic.inflation > 50 ? 10 : 0)
  );
}

function unrestInjuries(stability: number): number {
  return stability < 30 ? Math.round((30 - stability) * 20) : 0;
}

export function tickCrime(state: GameState): GameState {
  const world = state.world!;
  const drift = (crimeTarget(state) - world.crime) * 0.15;
  const crime = clamp(world.crime + drift + pandemicCrimePressure(world.pandemic), 0, 100);
  const casualties = {
    ...world.casualties,
    crimeDead: world.casualties.crimeDead + Math.round(crime * 2),
    injured:
      world.casualties.injured + Math.round(crime * 15) + unrestInjuries(state.political.socialStability),
  };
  const s = withWorld(state, { crime, casualties });
  if (crime > 80) return nudge(s, { popularity: -1, stability: -1 });
  if (crime > HIGH_CRIME) return nudge(s, { popularity: -0.5, stability: -0.5 });
  return s;
}
