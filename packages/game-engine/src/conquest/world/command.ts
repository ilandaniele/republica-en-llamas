import { holdsPresidency } from '../presidency.js';
import { detach, recruit } from '../forces.js';
import { pathCommandLimit, pathCommandedProvinces } from '../paths.js';
import { withProvince } from '../support.js';
import type { ConquestPath, ConquestState } from '../types.js';
import { inForce } from './decrees.js';
import { PLACES, capitalAt, capitalCell, provinceOf } from './grid.js';
import { groupForces, musterCell, zonesOf } from './group.js';
import { isBesieged, placeUnit, removeUnit, roomError } from './state.js';
import { leadsResistance } from './sides.js';
import { hasTech } from './tech.js';
import { FIELD_UNITS, MAX_STRENGTH, UNIT_PROFILES } from './units.js';
import type { FieldUnit, FieldUnitType } from './types.js';
import type { WorldError } from './errors.js';

const LOCAL_FORCES: readonly FieldUnitType[] = ['infantry', 'police', 'gendarmerie'];
const OFFICER_FORCES: Partial<Record<ConquestPath, readonly FieldUnitType[]>> = {
  military: ['infantry', 'armor', 'artillery', 'drone'],
  police: ['police'],
};
const STATE_FORCES = FIELD_UNITS.filter((type) => type !== 'rebels');
/** Troops that leave a garrison to form a column, and that it gives back. */
export const COLUMN_TROOPS = 2;
const MOBILIZED_COST = 0.7;

/** The kinds of state forces that follow the player in a province. */
export function stateForcesUnder(state: ConquestState, province: string | null): readonly FieldUnitType[] {
  const { player } = state;
  if (player.status !== 'active' || leadsResistance(state)) return [];
  if (holdsPresidency(state)) return STATE_FORCES;
  if (!province) return [];
  const local = player.office === 'gobernador' && province === player.home ? LOCAL_FORCES : [];
  const isOfficer = pathCommandLimit(player) > 0 && pathCommandedProvinces(state).includes(province);
  return [...local, ...(isOfficer ? (OFFICER_FORCES[player.path] ?? []) : [])];
}

/** Whether a unit takes orders from the player. */
export function commandsUnit(state: ConquestState, unit: FieldUnit): boolean {
  if (state.isOver) return false;
  if (unit.side === 'resistance') return leadsResistance(state);
  return unit.side === 'state' && stateForcesUnder(state, provinceOf(unit.cell)).includes(unit.type);
}

/** The quay ships are launched from in a province, if it has one. */
const quayOf = (province: string): number | undefined =>
  PLACES.find(({ kind, province: at }) => at === province && (kind === 'naval' || kind === 'port'))?.cell;

/** Types the player could raise in a province, able to pay or not. */
export function raisableTypes(state: ConquestState, province: string): FieldUnitType[] {
  const { force } = state.provinces[province]!;
  if (leadsResistance(state)) return musterCell(state, province) === undefined ? [] : [...groupForces(state)];
  if (force !== 'state') return [];
  return stateForcesUnder(state, province).filter(
    (type) => UNIT_PROFILES[type].domain !== 'sea' || quayOf(province) !== undefined,
  );
}

export function raiseCost(state: ConquestState, type: FieldUnitType): number {
  const discount = inForce(state, 'mobilization') ? MOBILIZED_COST : 1;
  return Math.round(UNIT_PROFILES[type].cost * discount);
}

/** The state has to invent what whoever is outside the law buys. */
export function lacksTech(state: ConquestState, type: FieldUnitType): boolean {
  const { tech } = UNIT_PROFILES[type];
  return !!tech && !leadsResistance(state) && !hasTech(state, tech);
}

export function raiseError(state: ConquestState, type: FieldUnitType, province: string): WorldError | null {
  if (!raisableTypes(state, province).includes(type)) return 'no_command';
  if (lacksTech(state, type)) return 'needs_tech';
  const side = leadsResistance(state) ? 'resistance' : 'state';
  return roomError(state, side) ?? (state.player.funds < raiseCost(state, type) ? 'needs_funds' : null);
}

/** A new unit musters beside the provincial capital, or off its quay, and marches from the next turn on. */
export function raiseUnit(state: ConquestState, type: FieldUnitType, province: string): ConquestState {
  const side = leadsResistance(state) ? 'resistance' : 'state';
  const quarters = side === 'resistance' ? musterCell(state, province)! : capitalCell(province);
  const at = UNIT_PROFILES[type].domain === 'sea' ? quayOf(province)! : quarters;
  const paid = {
    ...state,
    player: { ...state.player, funds: state.player.funds - raiseCost(state, type) },
  };
  return placeUnit(paid, at, { type, side, hasFought: true });
}

export const COLUMN_TYPES = ['infantry', 'police', 'gendarmerie', 'rebels'] as const;
export type ColumnType = (typeof COLUMN_TYPES)[number];
export const isColumnType = (type: FieldUnitType): type is ColumnType =>
  (COLUMN_TYPES as readonly string[]).includes(type);

export function columnError(state: ConquestState, type: ColumnType, province: string): WorldError | null {
  const { force, troops, units } = state.provinces[province]!;
  const isMine = leadsResistance(state)
    ? force === 'resistance' && type === 'rebels'
    : force === 'state' && stateForcesUnder(state, province).includes(type);
  if (!isMine) return 'no_command';
  const available = units?.[UNIT_PROFILES[type].garrison!] ?? 0;
  if (available < COLUMN_TROOPS || troops <= COLUMN_TROOPS) return 'thin_garrison';
  return roomError(state, force);
}

/** Part of a garrison takes the field as a column, which marches from the next turn on. */
export function formColumn(state: ConquestState, type: ColumnType, province: string): ConquestState {
  const garrison = UNIT_PROFILES[type].garrison!;
  const [, staying] = detach(state.provinces[province]!, COLUMN_TROOPS, garrison);
  const { force } = state.provinces[province]!;
  return placeUnit(
    withProvince(state, province, () => staying),
    capitalCell(province),
    { type, side: force, hasFought: true },
  );
}

/** The friendly city a unit could join the garrison of, or null. */
export function garrisonable(state: ConquestState, unit: FieldUnit): string | null {
  const province = capitalAt(unit.cell);
  if (!province || !UNIT_PROFILES[unit.type].garrison) return null;
  return state.provinces[province]!.force === unit.side ? province : null;
}

export function joinGarrison(state: ConquestState, unit: FieldUnit): ConquestState {
  const province = garrisonable(state, unit)!;
  const troops = Math.max(1, Math.floor((COLUMN_TROOPS * unit.strength) / MAX_STRENGTH));
  return withProvince(removeUnit(state, unit.id), province, (p) =>
    recruit(p, troops, UNIT_PROFILES[unit.type].garrison!),
  );
}

const isGroupUnit = (unit: FieldUnit): unit is FieldUnit & { side: 'resistance' | 'rebels' } =>
  unit.side === 'resistance' || unit.side === 'rebels';

/** Resting in a friendly city nobody besieges, a unit fills its ranks again. */
export function canRefit(state: ConquestState, unit: FieldUnit): boolean {
  const province = provinceOf(unit.cell);
  if (isGroupUnit(unit) && zonesOf(state, unit.side).includes(unit.cell)) return true;
  if (UNIT_PROFILES[unit.type].domain === 'land' && province === null) return false;
  if (province && state.provinces[province]!.force !== unit.side) return false;
  return !isBesieged(state, unit.cell, unit.side);
}
