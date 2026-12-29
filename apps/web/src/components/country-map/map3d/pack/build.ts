import { packBox } from './box.js';
import { packLand } from './land.js';
import { MODEL_FOLDER } from './models.js';

/** Runs in Node while the site is built. */
export function buildMapPack(models: ReadonlyMap<string, Uint8Array>): Uint8Array {
  const named = [...models].map(([name, file]) => [MODEL_FOLDER + name, file] as const);
  return packBox(new Map([...packLand(), ...named]));
}
