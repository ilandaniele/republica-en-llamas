import type { MapPiece } from '../../world/mapWorld.js';
import type { MapModelName } from '../models.js';

interface Figure {
  at: readonly [x: number, z: number];
  turn: number;
}

export interface PieceLook {
  model: MapModelName;
  scale: number;
  /** One place per figure: a unit loses them with its strength. */
  figures: readonly Figure[];
  /** How far over the surface it flies. */
  altitude?: number;
  /** Rides the swell. */
  floats?: boolean;
}

const alone: readonly Figure[] = [{ at: [0, 0], turn: 0 }];
const squad: readonly Figure[] = [
  { at: [0, 0.026], turn: 0 },
  { at: [-0.036, -0.024], turn: 0.12 },
  { at: [0.036, -0.024], turn: -0.12 },
];
const pair: readonly Figure[] = [
  { at: [-0.03, 0.012], turn: 0.05 },
  { at: [0.03, -0.022], turn: -0.05 },
];

/** The player stands out from everybody else at any distance. */
const HERO_SCALE = 1.45;

export const PIECE_LOOKS: Record<MapPiece['look'], PieceLook> = {
  hero: { model: 'hero', scale: HERO_SCALE, figures: alone },
  hero_president: { model: 'hero_president', scale: HERO_SCALE, figures: alone },
  hero_rebel: { model: 'hero_rebel', scale: HERO_SCALE, figures: alone },
  infantry: { model: 'soldier', scale: 0.72, figures: squad },
  armor: { model: 'tank', scale: 0.72, figures: pair },
  artillery: { model: 'artillery', scale: 0.78, figures: alone },
  police: { model: 'police_car', scale: 0.8, figures: pair },
  gendarmerie: { model: 'apc', scale: 0.8, figures: pair },
  rebels: { model: 'rebel', scale: 0.78, figures: squad },
  warship: { model: 'destroyer', scale: 0.85, figures: alone, floats: true },
  submarine: { model: 'submarine', scale: 0.85, figures: alone, floats: true },
  drone: { model: 'drone', scale: 0.85, figures: alone, altitude: 0.11 },
  swarm: { model: 'swarm', scale: 1, figures: alone, altitude: 0.09 },
};

/** Figures left standing for a strength from 1 to 10. */
export function standing({ figures }: PieceLook, strength = 10): readonly Figure[] {
  return figures.slice(0, Math.max(1, Math.ceil((figures.length * strength) / 10)));
}
