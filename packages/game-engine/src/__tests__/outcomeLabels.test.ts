import { describe, expect, it } from 'vitest';
import { DIFFICULTY_PRESETS } from '../constants.js';
import { en } from '../i18n/en.js';
import { es } from '../i18n/es.js';
import type { GameOverReason } from '../types.js';

const REASONS: Record<GameOverReason, true> = {
  hyperinflation: true,
  popularityCollapse: true,
  socialCollapse: true,
  bankrupt: true,
  impeachment: true,
  term_complete: true,
  election_loss: true,
  deflation_spiral: true,
  nuclear_annihilation: true,
  military_defeat: true,
  assassinated: true,
};

describe.each([
  ['es', es],
  ['en', en],
])('outcome labels in %s', (_, texts) => {
  it.each(Object.keys(REASONS))('names the ending %s', (reason) => {
    expect(texts[`gameover.${reason}.label`]).toBeTruthy();
  });

  it.each(Object.keys(DIFFICULTY_PRESETS))('names the difficulty %s', (difficulty) => {
    expect(texts[`difficulty.${difficulty}.label`]).toBeTruthy();
  });

  it('has the headline the Conquest log shows for a lost election', () => {
    expect(texts['gameover.election_loss.headline']).toBeTruthy();
  });
});
