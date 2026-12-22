import { parseClassicSave } from '@republica/game-engine';
import { cloudSaveRoutes } from '../cloudSave.js';
import { runSaveStore } from '../saveStores.js';

export const {
  get: getClassicSave,
  put: putClassicSave,
  remove: deleteClassicSave,
  bodyBytes: CLASSIC_SAVE_BODY_BYTES,
} = cloudSaveRoutes({
  store: runSaveStore,
  action: 'classic-save',
  maxBytes: 32_768,
  parse: parseClassicSave,
});
