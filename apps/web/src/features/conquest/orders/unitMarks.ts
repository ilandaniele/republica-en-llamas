import { UNIT_TYPES } from '@republica/game-engine';
import type { ConquestProvince, UnitType } from '@republica/game-engine';

/** One colour per type of troops, the same on chips and on map badges. */
export const UNIT_COLORS: Record<UnitType, string> = {
  army: '#9bc25a',
  gendarmerie: '#e8a34a',
  police: '#5fb0ff',
  rebels: '#ff7070',
};

export interface UnitSegment {
  unit: UnitType;
  /** Where the type starts and ends along the strip, 0 to 1. */
  from: number;
  to: number;
}

/** How a garrison splits by type, for the strip under its badge; empty online, where troops have no type. */
export function unitSegments({ units, troops }: Pick<ConquestProvince, 'units' | 'troops'>): UnitSegment[] {
  if (!units || !troops) return [];
  let counted = 0;
  return UNIT_TYPES.filter((unit) => units[unit] > 0).map((unit) => {
    const from = counted / troops;
    counted += units[unit];
    return { unit, from, to: counted / troops };
  });
}
