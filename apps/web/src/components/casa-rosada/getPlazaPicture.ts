import type { CasaRosadaMood } from './getCasaRosadaMood.js';

type PlazaPicture = 'calma' | 'marcha' | 'cacerolazo' | 'fuego' | 'fiesta';

export function getPlazaPicture(mood: CasaRosadaMood): PlazaPicture {
  if (mood.fire || mood.helicopter || mood.jets) return 'fuego';
  if (mood.crowd === 2 || mood.sky === 'dusk') return 'cacerolazo';
  if (mood.celebration) return 'fiesta';
  if (mood.sky === 'night') return 'fuego';
  return mood.crowd === 1 ? 'marcha' : 'calma';
}

export const plazaImage = (mood: CasaRosadaMood) => `/scenes/plaza-${getPlazaPicture(mood)}.webp`;
