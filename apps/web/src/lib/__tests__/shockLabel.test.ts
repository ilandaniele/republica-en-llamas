import { describe, expect, it } from 'vitest';
import { initI18n } from '../i18n.js';
import { shockLabel } from '../shockLabel.js';

describe('shockLabel', () => {
  it('translates historical scenario shocks', async () => {
    localStorage.setItem('language', 'es');
    await initI18n();
    expect(shockLabel('shock.rodrigazo.huelga')).toBe('Huelga General');
    expect(shockLabel('shock.campo.paro')).toBe('Paro Agropecuario');
  });

  it('keeps global shock names and falls back for unknown keys', () => {
    expect(shockLabel('shock.pandemic')).toBe('Pandemia');
    expect(shockLabel('shock.unknown.key')).toBe('unknown.key');
  });
});
