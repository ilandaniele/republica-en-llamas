import { parseConquestSave, turnActions } from '../src/conquest/index.js';
import type { ConquestState } from '../src/conquest/index.js';

/** Freezes a state to the last field, so that a rule that changes it in place throws. */
export function deepFreeze<T>(value: T): T {
  if (typeof value !== 'object' || value === null || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
}

/** Path of the first number that is not a real one, or null. */
function brokenNumber(value: unknown, path = ''): string | null {
  if (typeof value === 'number') return Number.isFinite(value) ? null : path;
  if (typeof value !== 'object' || value === null) return null;
  for (const [key, inner] of Object.entries(value)) {
    const found = brokenNumber(inner, `${path}.${key}`);
    if (found) return found;
  }
  return null;
}

/** What is wrong with a state, or null when a player could go on from it and reload it. */
export function unsound(state: ConquestState): string | null {
  const broken = brokenNumber(state);
  if (broken) return `not a number at ${broken}`;
  if (state.actionPoints < 0 || state.actionPoints > turnActions(state))
    return `${state.actionPoints} actions left`;
  const ids = state.world!.units.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) return 'two units with the same id';
  if (!parseConquestSave(JSON.parse(JSON.stringify(state)))) return 'the save cannot be read back';
  return null;
}
