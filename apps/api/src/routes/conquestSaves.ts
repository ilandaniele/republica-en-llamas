import { MAX_EMBLEM_SRC_LENGTH, parseConquestSave, parseEmblem } from '@republica/game-engine';
import { cloudSaveRoutes } from '../cloudSave.js';
import { isRecord } from '../http.js';
import { conquestSaveStore } from '../saveStores.js';

export const CONQUEST_SAVE_MAX_BYTES = 65_536;

/** The save as stored. The emblem is decoration: a bad one, or one that does not fit, never costs the save. */
function parseDecoratedSave(value: unknown): object | null {
  const save = parseConquestSave(value);
  if (!save || !isRecord(value)) return null;
  const emblem = parseEmblem(value.emblem);
  if (!emblem && value.emblem !== null) return save;
  const decorated = { ...save, emblem };
  return JSON.stringify(decorated).length <= CONQUEST_SAVE_MAX_BYTES ? decorated : save;
}

export const {
  get: getConquestSave,
  put: putConquestSave,
  remove: deleteConquestSave,
  bodyBytes: CONQUEST_SAVE_BODY_BYTES,
} = cloudSaveRoutes({
  store: conquestSaveStore,
  action: 'conquest-save',
  maxBytes: CONQUEST_SAVE_MAX_BYTES,
  discardableBytes: MAX_EMBLEM_SRC_LENGTH,
  parse: parseDecoratedSave,
});
