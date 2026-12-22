import { describe, expect, it } from 'vitest';
import { ANIBAL_RULES } from '../anibal.js';
import { ELECTION_PARTIES } from '../electionNight.js';
import { ACCOUNT_EN, ACCOUNT_ES } from '../i18n/account.js';
import { CASA_ROSADA_EN, CASA_ROSADA_ES } from '../i18n/casaRosada.js';
import { CLASSIC_GAME_EN, CLASSIC_GAME_ES } from '../i18n/classicGame.js';
import { CONQUEST_POLITICS_EN, CONQUEST_POLITICS_ES } from '../i18n/conquestPolitics.js';
import { COUNTERFACTUALS_EN, COUNTERFACTUALS_ES } from '../i18n/counterfactuals.js';
import { en } from '../i18n/en.js';
import { es } from '../i18n/es.js';
import { GAME_OVER_SCREEN_EN, GAME_OVER_SCREEN_ES } from '../i18n/gameOver.js';
import { HISTORY_EN, HISTORY_ES } from '../i18n/history.js';
import { NATIONAL_INDICATORS_EN, NATIONAL_INDICATORS_ES } from '../i18n/nationalIndicators.js';
import { PRESS_EN, PRESS_ES } from '../i18n/press.js';
import { PRESIDENTS_EN, PRESIDENTS_ES } from '../i18n/presidents.js';
import { RADIO_EN, RADIO_ES } from '../i18n/radio.js';
import { SHELL_EN, SHELL_ES } from '../i18n/shell.js';
import { TURN_TRANSITION_EN, TURN_TRANSITION_ES } from '../i18n/turnTransition.js';

const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort();

describe.each([
  ['shell', SHELL_ES, SHELL_EN],
  ['account', ACCOUNT_ES, ACCOUNT_EN],
  ['conquest politics', CONQUEST_POLITICS_ES, CONQUEST_POLITICS_EN],
  ['presidents', PRESIDENTS_ES, PRESIDENTS_EN],
  ['press', PRESS_ES, PRESS_EN],
  ['classic game', CLASSIC_GAME_ES, CLASSIC_GAME_EN],
  ['national indicators', NATIONAL_INDICATORS_ES, NATIONAL_INDICATORS_EN],
  ['turn transition', TURN_TRANSITION_ES, TURN_TRANSITION_EN],
  ['Casa Rosada', CASA_ROSADA_ES, CASA_ROSADA_EN],
  ['radio', RADIO_ES, RADIO_EN],
  ['game over', GAME_OVER_SCREEN_ES, GAME_OVER_SCREEN_EN],
  ['counterfactuals', COUNTERFACTUALS_ES, COUNTERFACTUALS_EN],
  ['history', HISTORY_ES, HISTORY_EN],
])('%s interface text', (_name, spanish, english) => {
  it('has the same keys in both languages', () => {
    expect(Object.keys(english).sort()).toEqual(Object.keys(spanish).sort());
  });

  it('has text and the same placeholders in both languages', () => {
    for (const key of Object.keys(spanish)) {
      expect(spanish[key]?.trim(), key).toBeTruthy();
      expect(english[key]?.trim(), key).toBeTruthy();
      expect(placeholders(english[key]!), key).toEqual(placeholders(spanish[key]!));
    }
  });

  it('is not hidden by another text with the same key', () => {
    expect(es).toMatchObject(spanish);
    expect(en).toMatchObject(english);
  });
});

describe('texts the engine refers to by key', () => {
  const radioLines = ANIBAL_RULES.flatMap(({ id, lineCount }) =>
    Array.from({ length: lineCount }, (_, line) => `radio.${id}.${line}`),
  );
  const parties = ELECTION_PARTIES.flatMap((party) => [`party.${party}.label`, `party.${party}.agenda`]);

  it.each([...radioLines, ...parties])('has %s in both languages', (key) => {
    expect(es[key]).toBeTruthy();
    expect(en[key]).toBeTruthy();
  });
});

describe('language bundles', () => {
  it('translate the same keys', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
  });
});
