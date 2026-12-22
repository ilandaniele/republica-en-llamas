import { parseClassicSave } from '@republica/game-engine';
import { cloudSaveRoutes } from '../cloudSave.js';

export const {
  get: getClassicSave,
  put: putClassicSave,
  remove: deleteClassicSave,
  bodyBytes: CLASSIC_SAVE_BODY_BYTES,
} = cloudSaveRoutes({
  table: 'classic_saves',
  action: 'classic-save',
  maxBytes: 32_768,
  parse: parseClassicSave,
});
