import { describe, expect, it } from 'vitest';
import { mainFaith } from '../mainFaith.js';

describe('mainFaith', () => {
  it('tells the Orthodox countries from the evangelical ones', () => {
    expect(mainFaith('ru')).toBe('orthodox');
    expect(mainFaith('gr')).toBe('orthodox');
    expect(mainFaith('us')).toBe('evangelical');
    expect(mainFaith('it')).toBe('catholic');
  });
});
