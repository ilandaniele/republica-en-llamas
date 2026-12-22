import { describe, expect, it } from 'vitest';
import { UNIT_TYPES } from '@republica/game-engine';
import { COLUMNS, troopFigures } from '../../../components/country-map/map3d/garrison.js';
import { unitSegments } from '../../../components/country-map/orders/unitMarks.js';

const NONE = { army: 0, gendarmerie: 0, police: 0, rebels: 0 };
const models = (units: Partial<typeof NONE>) => troopFigures({ ...NONE, ...units }).map(({ model }) => model);

describe('troop models on the 3D map', () => {
  it('give each type its own model, with a tank only for a big army', () => {
    expect(models({ army: 1 })).toEqual(['soldier']);
    expect(models({ army: 4 })).toEqual(['tank', 'soldier', 'soldier']);
    expect(models({ gendarmerie: 1, police: 1, rebels: 1 })).toEqual(['gendarme', 'police_car', 'rebel']);
    expect(models({})).toEqual([]);
  });

  it('never crowd a province however big the garrison', () => {
    expect(models({ army: 99, gendarmerie: 99, police: 99, rebels: 99 }).length).toBeLessThanOrEqual(13);
    for (const unit of UNIT_TYPES) expect(COLUMNS[unit].length).toBeGreaterThan(1);
  });
});

describe('unit strip on the badges', () => {
  it('splits the garrison by type and stays empty without types', () => {
    expect(unitSegments({ troops: 4, units: { ...NONE, army: 3, police: 1 } })).toEqual([
      { unit: 'army', from: 0, to: 0.75 },
      { unit: 'police', from: 0.75, to: 1 },
    ]);
    expect(unitSegments({ troops: 4 })).toEqual([]);
  });
});
