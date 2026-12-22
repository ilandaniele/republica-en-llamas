import { describe, expect, it } from 'vitest';
import { ACCOUNT_EN, ACCOUNT_ES } from '../i18n/account.js';
import { CONQUEST_POLITICS_EN, CONQUEST_POLITICS_ES } from '../i18n/conquestPolitics.js';
import { SHELL_EN, SHELL_ES } from '../i18n/shell.js';

const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort();

describe.each([
  ['shell', SHELL_ES, SHELL_EN],
  ['account', ACCOUNT_ES, ACCOUNT_EN],
  ['conquest politics', CONQUEST_POLITICS_ES, CONQUEST_POLITICS_EN],
])('%s interface text', (_name, es, en) => {
  it('has the same keys in both languages', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
  });

  it('has text and the same placeholders in both languages', () => {
    for (const key of Object.keys(es)) {
      expect(es[key]?.trim(), key).toBeTruthy();
      expect(en[key]?.trim(), key).toBeTruthy();
      expect(placeholders(en[key]!), key).toEqual(placeholders(es[key]!));
    }
  });
});
