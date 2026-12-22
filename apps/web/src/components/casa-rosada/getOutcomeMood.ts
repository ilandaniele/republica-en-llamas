import type { GameOverReason } from '@republica/game-engine';
import type { CasaRosadaMood } from './getCasaRosadaMood.js';

const EMPTY_PLAZA: Omit<CasaRosadaMood, 'labelKey'> = {
  sky: 'dusk',
  crowd: 0,
  fire: false,
  police: false,
  helicopter: false,
  escape: false,
  dollarRain: false,
  celebration: false,
  jets: false,
  ruins: false,
  mushroom: false,
  graves: false,
};

const HELICOPTER_ESCAPE = { sky: 'night', crowd: 3, police: true, helicopter: true, escape: true } as const;

const OUTCOME_MOODS: Record<GameOverReason, Partial<CasaRosadaMood>> = {
  impeachment: { ...HELICOPTER_ESCAPE },
  popularityCollapse: { ...HELICOPTER_ESCAPE },
  socialCollapse: { sky: 'night', crowd: 3, fire: true, police: true },
  hyperinflation: { sky: 'night', crowd: 2, fire: true, dollarRain: true },
  bankrupt: { crowd: 2, police: true, dollarRain: true },
  deflation_spiral: {},
  election_loss: { crowd: 1 },
  term_complete: { sky: 'night', celebration: true },
  nuclear_annihilation: {
    sky: 'night',
    ruins: true,
    mushroom: true,
    graves: true,
  },
  military_defeat: { sky: 'night', ruins: true, fire: true, jets: true },
  assassinated: { sky: 'night', crowd: 2, police: true, graves: true },
};

export function getOutcomeMood(reason: GameOverReason): CasaRosadaMood {
  return { ...EMPTY_PLAZA, ...OUTCOME_MOODS[reason], labelKey: `casaRosada.outcome.${reason}` };
}
