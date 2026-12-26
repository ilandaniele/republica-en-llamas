import { argentineUnit, foreignGear } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import type { Translate } from '../labels.js';
import { nationName } from './worldLabels.js';

type Known = Pick<FieldUnit, 'type' | 'side' | 'nation' | 'badge'>;

const typeName = (t: Translate, { type }: Known) => t(`conquest.world.unit.${type}`);

const ownName = (unit: Known) => (unit.side === 'state' && !unit.nation ? argentineUnit(unit) : undefined);

/** Who a unit is: a regiment or ship by its name, a foreign force by its country, a band by its group. */
export function unitName(t: Translate, { world }: ConquestState, unit: Known): string {
  const { nation, side } = unit;
  if (nation) return t('conquest.world.ui.unitOf', { unit: typeName(t, unit), nation: nationName(nation) });
  const group = side === 'resistance' ? world!.group : side === 'rebels' ? world!.rival : undefined;
  if (group) return t('conquest.world.ui.unitOfGroup', { unit: typeName(t, unit), group: group.name });
  return ownName(unit)?.name ?? typeName(t, unit);
}

/** What it is and what it carries, when that is known. */
export function unitKit(t: Translate, unit: Known): string {
  const gear = unit.nation ? foreignGear(unit.nation, unit.type) : ownName(unit)?.gear;
  if (!gear) return '';
  return unit.nation ? gear : `${typeName(t, unit)}, ${gear}`;
}
