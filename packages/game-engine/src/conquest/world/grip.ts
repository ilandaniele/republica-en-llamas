import type { ArmedGroup } from './types.js';

/** 1, some corners; 2, whole neighbourhoods; 3, nobody opens a shop without paying. */
export const MAX_GRIP = 3;

/** How present a group is in a province without ruling it: people still live there, and pay. */
export const gripIn = (group: ArmedGroup | undefined, province: string): number =>
  group?.grip?.[province] ?? 0;

export const grippedBy = (group: ArmedGroup | undefined): string[] => Object.keys(group?.grip ?? {}).sort();

export function withGrip(group: ArmedGroup, province: string, level: number): ArmedGroup {
  const { [province]: _before, ...others } = group.grip ?? {};
  const kept = Math.max(0, Math.min(MAX_GRIP, level));
  return { ...group, grip: kept ? { ...others, [province]: kept } : others };
}

/** What the shops of the neighbourhoods pay a turn. */
export const protectionIncome = (group: ArmedGroup): number =>
  Object.values(group.grip ?? {}).reduce((sum, level) => sum + level, 0);
