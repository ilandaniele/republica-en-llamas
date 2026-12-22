import { BORDER_COUNTRIES } from './constants.js';
import type { ConquestForce, ConquestProvince, ConquestState, ForceUnits, UnitType } from './types.js';

/** Every type, strongest in battle first: that is also the order in which survivors are kept. */
export const UNIT_TYPES: readonly UnitType[] = ['army', 'gendarmerie', 'rebels', 'police'];

/** Troops with their types; online provinces have no `units` and only count. */
export type Garrison = Pick<ConquestProvince, 'troops' | 'units'>;

const NO_UNITS: ForceUnits = { army: 0, gendarmerie: 0, police: 0, rebels: 0 };

/** Edge in battle over a plain militia. */
const BATTLE_STRENGTH: ForceUnits = { army: 1, gendarmerie: 0, rebels: 0, police: -1 };
/** Extra edge of the gendarmerie when the battle is in a border province. */
const BORDER_EDGE = 1;

const POLICE_SHARE = 0.3;
const BORDER_GENDARMERIE_SHARE = 0.35;
/** Garrisons this big keep a gendarmerie post even away from the border. */
const INLAND_POST_TROOPS = 4;

const isBorder = (id: string) => id in BORDER_COUNTRIES;

const mapUnits = (value: (unit: UnitType) => number): ForceUnits => ({
  army: value('army'),
  gendarmerie: value('gendarmerie'),
  police: value('police'),
  rebels: value('rebels'),
});

function garrisonOf(units: ForceUnits): Garrison {
  return { troops: UNIT_TYPES.reduce((sum, unit) => sum + units[unit], 0), units };
}

/** Who a force recruits when nobody chooses. */
export const FORCE_RECRUITS: Record<ConquestForce, UnitType> = {
  state: 'army',
  foreign: 'army',
  rebels: 'rebels',
  resistance: 'rebels',
};

/** Sorts a plain troop count into types: how new games open and how old saves convert. */
export function splitForces({ id, force, troops }: Pick<ConquestProvince, 'id' | 'force' | 'troops'>) {
  if (force !== 'state') return { ...NO_UNITS, [FORCE_RECRUITS[force]]: troops };
  const police = Math.min(troops, Math.max(1, Math.round(troops * POLICE_SHARE)));
  const post = isBorder(id)
    ? Math.round(troops * BORDER_GENDARMERIE_SHARE)
    : Number(troops >= INLAND_POST_TROOPS);
  const gendarmerie = Math.min(troops - police, post);
  return { ...NO_UNITS, police, gendarmerie, army: troops - police - gendarmerie };
}

/** Gives a type to the troops of saves from before force types. */
export function withForceDefaults(state: ConquestState): ConquestState {
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => [id, { ...p, units: p.units ?? splitForces(p) }]),
  );
  return { ...state, provinces };
}

/** The same provinces with plain troop counts, as online matches play them. */
export function withoutUnits(provinces: ConquestState['provinces']): ConquestState['provinces'] {
  return Object.fromEntries(
    Object.entries(provinces).map(([id, { units: _units, ...province }]) => [id, province]),
  );
}

export function joinForces(garrison: Garrison, arriving: Garrison): Garrison {
  if (!garrison.units || !arriving.units) return { troops: garrison.troops + arriving.troops };
  const { units } = garrison;
  return garrisonOf(mapUnits((unit) => units[unit] + arriving.units![unit]));
}

/** A garrison of one type, sorted only where the province it is for sorts its troops. */
export function muster({ units }: Garrison, troops: number, unit: UnitType): Garrison {
  return units ? { troops, units: { ...NO_UNITS, [unit]: troops } } : { troops };
}

export function recruit(garrison: Garrison, amount: number, unit: UnitType): Garrison {
  return joinForces(garrison, muster(garrison, amount, unit));
}

/** What is left of a garrison after losses: the weakest fall first. */
export function keepStrongest({ units }: Garrison, survivors: number): Garrison {
  if (!units) return { troops: survivors };
  let left = survivors;
  const kept = { ...NO_UNITS };
  for (const unit of UNIT_TYPES) {
    kept[unit] = Math.min(units[unit], left);
    left -= kept[unit];
  }
  return garrisonOf(kept);
}

/** Splits a marching column, of one type or the strongest troops at hand, from those who stay. */
export function detach(garrison: Garrison, amount: number, unit?: UnitType): [Garrison, Garrison] {
  const marching = unit ? muster(garrison, amount, unit) : keepStrongest(garrison, amount);
  const { units } = garrison;
  if (!units || !marching.units) return [marching, { troops: garrison.troops - amount }];
  return [marching, garrisonOf(mapUnits((type) => units[type] - marching.units![type]))];
}

/** Rebels who laid down their arms or won: the new state takes them into the army. */
export function enlistRebels(garrison: Garrison): Garrison {
  const { units } = garrison;
  if (!units) return garrison;
  return garrisonOf({ ...units, army: units.army + units.rebels, rebels: 0 });
}

/** The most numerous type of a garrison, the strongest one on a tie. */
export function mainUnit({ units }: Garrison): UnitType | undefined {
  return units && UNIT_TYPES.reduce((main, unit) => (units[unit] > units[main] ? unit : main));
}

/** Average battle edge of a garrison fighting over a province, in whole points. */
export function combatModifier({ troops, units }: Garrison, battlefield: string): number {
  if (!units || !troops) return 0;
  const edge = UNIT_TYPES.reduce((sum, unit) => sum + units[unit] * BATTLE_STRENGTH[unit], 0);
  const atHome = isBorder(battlefield) ? units.gendarmerie * BORDER_EDGE : 0;
  return Math.round((edge + atHome) / troops);
}
