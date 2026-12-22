/** Political regions, only used to spread the effect of a party line. */
export type PartyRegion = 'metro' | 'centre' | 'north' | 'cuyo' | 'patagonia';

export const REGIONS: readonly PartyRegion[] = ['metro', 'centre', 'north', 'cuyo', 'patagonia'];

const REGION_PROVINCES: Record<Exclude<PartyRegion, 'north'>, readonly string[]> = {
  metro: ['02', '06'],
  centre: ['14', '30', '42', '82'],
  cuyo: ['46', '50', '70', '74'],
  patagonia: ['26', '58', '62', '78', '94'],
};

export function regionOf(province: string): PartyRegion {
  const found = Object.entries(REGION_PROVINCES).find(([, ids]) => ids.includes(province));
  return (found?.[0] as PartyRegion | undefined) ?? 'north';
}
