import { parseConquestSave } from '@republica/game-engine';
import { cloudSaveRoutes } from '../cloudSave.js';

export const {
  get: getConquestSave,
  put: putConquestSave,
  remove: deleteConquestSave,
  bodyBytes: CONQUEST_SAVE_BODY_BYTES,
} = cloudSaveRoutes({
  table: 'conquest_saves',
  action: 'conquest-save',
  maxBytes: 65_536,
  parse: parseConquestSave,
});
