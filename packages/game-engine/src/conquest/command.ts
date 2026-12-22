import { PATH_COMMAND_RANK, TROOP_COMMAND } from './constants.js';
import { UNIT_TYPES } from './forces.js';
import { canArmRebels, leadsRebels, pathCommandLimit, pathCommandedProvinces } from './paths.js';
import type { ConquestActionError } from './rules.js';
import type { ConquestPath, ConquestState, UnitType } from './types.js';

const PATH_UNIT: Partial<Record<ConquestPath, UnitType>> = { military: 'army', police: 'police' };
/** The provinces keep their own police: the president leads only the national forces. */
const NATIONAL_UNITS: readonly UnitType[] = ['army', 'gendarmerie'];

function officeLimit(state: ConquestState, id: string, unit: UnitType): number {
  const { office, home } = state.player;
  if (office === 'presidente') return NATIONAL_UNITS.includes(unit) ? TROOP_COMMAND.presidente : 0;
  if (id !== home || (office !== 'gobernador' && !state.warMode)) return 0;
  return TROOP_COMMAND[office];
}

function rankLimit(state: ConquestState, id: string, unit: UnitType): number {
  const inArea = PATH_UNIT[state.player.path] === unit && pathCommandedProvinces(state).includes(id);
  return inArea ? pathCommandLimit(state.player) : 0;
}

/**
 * Most troops of one type a single order may move out of a province, 0 when the player does not
 * command them. The president leads army and gendarmerie everywhere, a governor every force at home,
 * local officials a few troops at home in wartime, and officers their own force around home. Office
 * and rank do not add up: the larger one counts.
 */
export function commandLimit(state: ConquestState, id: string, unit: UnitType): number {
  const { force } = state.provinces[id]!;
  const { status } = state.player;
  const held = state.held?.[id];
  if (held !== undefined)
    return held && (unit !== 'rebels' || force === 'resistance') ? Number.POSITIVE_INFINITY : 0;
  if (status === 'resistance') return force === 'resistance' ? Number.POSITIVE_INFINITY : 0;
  if (status !== 'active' || force !== 'state' || unit === 'rebels') return 0;
  return Math.max(officeLimit(state, id, unit), rankLimit(state, id, unit));
}

export function commandedUnits(state: ConquestState, id: string): UnitType[] {
  return UNIT_TYPES.filter((unit) => commandLimit(state, id, unit) > 0);
}

/** Troops of a type the player can send out right now; one troop always stays behind. */
export function movableTroops(state: ConquestState, id: string, unit: UnitType): number {
  const { troops, units } = state.provinces[id]!;
  return Math.max(0, Math.min(units?.[unit] ?? 0, troops - 1, commandLimit(state, id, unit)));
}

/** Provinces with troops the player can order out, in peace or war. */
export function orderableProvinces(state: ConquestState): string[] {
  return Object.keys(state.provinces).filter((id) =>
    UNIT_TYPES.some((unit) => movableTroops(state, id, unit) > 0),
  );
}

export interface TroopDestination {
  id: string;
  kind: 'move' | 'attack';
}

/** True when troops of a province can walk into another; in an online war every army is its own side. */
export function isFriendlyGround(state: ConquestState, from: string, to: string): boolean {
  const sameSide = state.provinces[from]!.force === state.provinces[to]!.force;
  return state.held ? (state.held[to] ?? (sameSide && commandedUnits(state, to).length > 0)) : sameSide;
}

/** Where troops can go from a province: neighbours, as reinforcements or as an attack. */
export function troopDestinations(state: ConquestState, from: string): TroopDestination[] {
  return state.provinces[from]!.adjacent.map((id) => ({
    id,
    kind: isFriendlyGround(state, from, id) ? 'move' : 'attack',
  }));
}

/** Why the player cannot raise rebels in a province, or null. */
export function armRebelsError(state: ConquestState, id: string): ConquestActionError | null {
  if (canArmRebels(state, id) || commandLimit(state, id, 'rebels') > 0) return null;
  return leadsRebels(state.player) ? 'rebels_need_base' : 'rebels_need_leader';
}

/** Why a type of troops in a province does not follow the player, or null when it does. */
export function commandError(state: ConquestState, id: string, unit: UnitType): ConquestActionError | null {
  if (commandLimit(state, id, unit) > 0) return null;
  const { force } = state.provinces[id]!;
  const { path, rank, office, status } = state.player;
  if (status === 'resistance' || force !== 'state') return 'enemy_troops';
  if (PATH_UNIT[path] === unit) return rank < PATH_COMMAND_RANK ? 'needs_command_rank' : 'outside_command';
  if (office === 'gobernador') return 'outside_command';
  return unit === 'rebels' ? 'rebels_need_leader' : `${unit}_command`;
}

/** Why the player cannot train a type in a province: the resistance only has militias to train. */
export function recruitError(state: ConquestState, id: string, unit: UnitType): ConquestActionError | null {
  if (unit === 'rebels') return armRebelsError(state, id);
  return state.player.status === 'resistance' ? 'rebels_only' : commandError(state, id, unit);
}

/** The type trained when the order names none. */
export function defaultRecruit(state: ConquestState, id: string): UnitType | undefined {
  if (!armRebelsError(state, id)) return 'rebels';
  return commandedUnits(state, id)[0];
}

/** The type moved when the order names none: the strongest one there that obeys. */
export function defaultMarch(state: ConquestState, id: string): UnitType | undefined {
  const commanded = commandedUnits(state, id);
  return commanded.find((unit) => movableTroops(state, id, unit) > 0) ?? commanded[0];
}
