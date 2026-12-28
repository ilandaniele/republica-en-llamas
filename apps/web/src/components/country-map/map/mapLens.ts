import { crimeLevel, provinceCrime, supportLeader, unrestLevel } from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';

/** What the colours of the provinces tell: who governs them, or how one figure is doing in each. */
export const MAP_LENSES = ['party', 'support', 'unrest', 'crime'] as const;
export type MapLens = (typeof MAP_LENSES)[number];
export type FigureLens = Exclude<MapLens, 'party'>;

export interface LensStep {
  /** The key of the text that names it. */
  name: string;
  color: string;
}

const HEAT = ['#2f8f83', '#ecc94b', '#f0813a', '#c4252b'] as const;

const steps = (prefix: string, names: readonly string[], colors: readonly string[]) =>
  names.map((name, index): LensStep => ({ name: `${prefix}.${name}`, color: colors[index]! }));

/** Every step of a figure, from the least to the most. */
export const LENS_STEPS: Record<FigureLens, readonly LensStep[]> = {
  support: steps(
    'conquest.map.lens.supportStep',
    ['low', 'growing', 'close', 'lead'],
    ['#4a6488', '#4f93d0', '#a9d6f7', '#f5d020'],
  ),
  unrest: steps('conquest.unrest', ['calm', 'protest', 'riot', 'revolt'], HEAT),
  crime: steps('conquest.crime.level', ['low', 'medium', 'high', 'extreme'], HEAT),
};

/** Points of support behind whoever leads that still count as close. */
const CLOSE = 8;
const GROWING_FROM = 15;

function supportStep({ support }: ConquestProvince, party: keyof ConquestProvince['support'] | null): string {
  if (!party) return 'low';
  const leader = supportLeader(support);
  if (leader === party) return 'lead';
  if (support[leader] - support[party] <= CLOSE) return 'close';
  return support[party] >= GROWING_FROM ? 'growing' : 'low';
}

const READINGS: Record<FigureLens, (game: ConquestState, province: ConquestProvince) => string> = {
  support: ({ player }, province) => supportStep(province, player.party),
  unrest: (_, province) => unrestLevel(province),
  crime: (game, { id }) => crimeLevel(provinceCrime(game, id)),
};

/** The step a province is on. */
export function lensStep(lens: FigureLens, game: ConquestState, province: ConquestProvince): LensStep {
  const reading = READINGS[lens](game, province);
  return LENS_STEPS[lens].find(({ name }) => name.endsWith(`.${reading}`))!;
}
