import { ACCOUNT_EN, ACCOUNT_ES } from './account.js';
import { CAREER_EN, CAREER_ES } from './career.js';
import { CLASSIC_GAME_EN, CLASSIC_GAME_ES } from './classicGame.js';
import { CONGRESS_EN, CONGRESS_ES } from './congress.js';
import { CONQUEST_CHARACTERS_EN, CONQUEST_CHARACTERS_ES } from './conquestCharacters.js';
import { CONQUEST_CLOUD_EN, CONQUEST_CLOUD_ES } from './conquestCloud.js';
import { HISTORY_EN, HISTORY_ES } from './history.js';
import { PRESIDENTS_EN, PRESIDENTS_ES } from './presidents.js';
import { RUN_SAVE_EN, RUN_SAVE_ES } from './runSave.js';
import { SHELL_EN, SHELL_ES } from './shell.js';

/** What the screens outside a game say, small enough to load before anything shows. `es` and `en` have it all. */
export const FRONT_ES: Record<string, string> = {
  ...ACCOUNT_ES,
  ...CAREER_ES,
  ...CLASSIC_GAME_ES,
  ...CONGRESS_ES,
  ...CONQUEST_CHARACTERS_ES,
  ...CONQUEST_CLOUD_ES,
  ...HISTORY_ES,
  ...PRESIDENTS_ES,
  ...RUN_SAVE_ES,
  ...SHELL_ES,
};

export const FRONT_EN: Record<string, string> = {
  ...ACCOUNT_EN,
  ...CAREER_EN,
  ...CLASSIC_GAME_EN,
  ...CONGRESS_EN,
  ...CONQUEST_CHARACTERS_EN,
  ...CONQUEST_CLOUD_EN,
  ...HISTORY_EN,
  ...PRESIDENTS_EN,
  ...RUN_SAVE_EN,
  ...SHELL_EN,
};
