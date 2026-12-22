import { describe, expect, it } from 'vitest';
import { parseClassicSave } from '../classicSave.js';
import { MAX_RUN_DECISIONS } from '../runValidation.js';

const timeout = { kind: 'timeout', cardId: 'pol_001' } as const;
const save = {
  version: 1,
  config: { seed: 7, difficulty: 'normal', language: 'es', presidentId: 'massa' },
  ticketId: 'ticket-1',
  isCounterfactual: false,
  decisions: [timeout],
};

describe('parseClassicSave', () => {
  it('writes equal runs as equal JSON, whatever the order and extras', () => {
    const { seed, ...rest } = save.config;
    const shuffled = {
      ...save,
      cheat: true,
      config: { ...rest, crisisExpress: false, scenarioId: null, score: 999, seed },
      decisions: [{ cardId: 'pol_001', kind: 'timeout', extra: 1 }],
    };
    const parsed = parseClassicSave(shuffled);
    expect(JSON.stringify(parsed)).toBe(JSON.stringify(parseClassicSave(save)));
    expect(parsed).toEqual({ ...save, config: { ...save.config, scenarioId: null, crisisExpress: false } });
    expect(parseClassicSave(JSON.parse(JSON.stringify(parsed)))).toEqual(parsed);
  });

  it('accepts careers and runs without a ticket', () => {
    const career = { ...save, ticketId: null, config: { seed: 1, difficulty: 'easy', careerStart: 'mayor' } };
    expect(parseClassicSave(career)?.config.careerStart).toBe('mayor');
  });

  it.each([
    null,
    [],
    { ...save, version: 2 },
    { ...save, config: { ...save.config, seed: -1 } },
    { ...save, ticketId: undefined },
    { ...save, ticketId: 'x'.repeat(65) },
    { ...save, isCounterfactual: 'no' },
    { ...save, decisions: 'all' },
    { ...save, decisions: [{ kind: 'win' }] },
    { ...save, decisions: Array(MAX_RUN_DECISIONS + 1).fill(timeout) },
  ])('refuses malformed save %#', (value) => {
    expect(parseClassicSave(value)).toBeNull();
  });
});
