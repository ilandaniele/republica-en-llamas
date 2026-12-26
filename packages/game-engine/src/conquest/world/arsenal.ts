import { ARGENTINE_UNITS, ARSENAL_ROWS } from './arsenalData.js';
import type { FieldUnit, FieldUnitType } from './types.js';

/** What a country's armed forces are called and what they carry; null where it has none. */
export interface Arsenal {
  army: string;
  rifle: string | null;
  tank: string | null;
  howitzer: string | null;
  warship: string | null;
  submarine: string | null;
  drone: string | null;
}

export type Gear = Exclude<keyof Arsenal, 'army'>;
export const GEAR: readonly Gear[] = ['rifle', 'tank', 'howitzer', 'warship', 'submarine', 'drone'];

/** What stands for each kind of unit in a country's arsenal. */
const GEAR_OF: Partial<Record<FieldUnitType, Gear>> = {
  infantry: 'rifle',
  gendarmerie: 'rifle',
  armor: 'tank',
  artillery: 'howitzer',
  warship: 'warship',
  submarine: 'submarine',
  drone: 'drone',
  swarm: 'drone',
};

const ARSENALS: ReadonlyMap<string, Arsenal> = new Map(
  ARSENAL_ROWS.trim()
    .split('\n')
    .map((row) => {
      const [id, army, ...cells] = row.split('|');
      const gear = Object.fromEntries(
        GEAR.map((kind, index) => [kind, cells[index] === '-' ? null : cells[index]!]),
      );
      return [id!, { army: army!, ...gear } as Arsenal];
    }),
);

export const arsenalOf = (nation: string): Arsenal | undefined => ARSENALS.get(nation);

/** The weapon a foreign unit carries, when its country is known to have one. */
export const foreignGear = (nation: string, type: FieldUnitType): string | null => {
  const kind = GEAR_OF[type];
  return (kind && arsenalOf(nation)?.[kind]) ?? null;
};

export interface NamedUnit {
  name: string;
  gear: string;
}

const NAMED: ReadonlyMap<string, readonly NamedUnit[]> = new Map(
  Object.entries(ARGENTINE_UNITS).map(([type, rows]) => [
    type,
    rows
      .trim()
      .split('\n')
      .map((row) => {
        const [name, gear] = row.trim().split('|');
        return { name: name!, gear: gear! };
      }),
  ]),
);

export const argentineUnits = (type: FieldUnitType): readonly NamedUnit[] => NAMED.get(type) ?? [];

/** The regiment, squadron or ship an Argentine unit is, while there are names left for its kind. */
export const argentineUnit = ({ type, badge }: Pick<FieldUnit, 'type' | 'badge'>): NamedUnit | undefined =>
  badge === undefined ? undefined : argentineUnits(type)[badge];
