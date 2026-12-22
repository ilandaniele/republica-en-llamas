import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signInAsGuest, signUp } from './client.js';

const SAVE_PATH = '/api/classic/save';

const save = {
  version: 1,
  config: { seed: 5, difficulty: 'normal', scenarioId: null, crisisExpress: false },
  ticketId: null,
  isCounterfactual: false,
  decisions: [{ kind: 'timeout', cardId: 'pol_001' }],
};

describe('classic cloud on real D1', () => {
  it('continues a run on another device and refuses stale writes', async () => {
    const client = await signUp();
    const put = (baseRevision: string | null) =>
      client.json<{ revision: string }>(SAVE_PATH, { method: 'PUT', body: { save, baseRevision } });
    const { status, body } = await put(null);
    expect(status).toBe(200);
    expect((await put(null)).status).toBe(409);
    const stored = await client.json<{ cloud: unknown }>(SAVE_PATH);
    expect(stored.body.cloud).toMatchObject({ save, revision: body.revision });

    const path = `${SAVE_PATH}?revision=${body.revision}`;
    expect((await client.request(path, { method: 'DELETE' })).status).toBe(200);
    expect((await put(body.revision)).status).toBe(409);
  });

  it('keeps a run of each mode', async () => {
    const client = await signUp();
    const career = { ...save, config: { ...save.config, careerStart: 'mayor' } };
    for (const run of [save, career]) {
      const written = await client.json(SAVE_PATH, {
        method: 'PUT',
        body: { save: run, baseRevision: null },
      });
      expect(written.status).toBe(200);
    }
    for (const [mode, run] of Object.entries({ classic: save, career })) {
      const stored = await client.json<{ cloud: unknown }>(`${SAVE_PATH}?mode=${mode}`);
      expect(stored.body.cloud).toMatchObject({ save: run });
    }
  });

  it('moves the save of the previous Worker to the slot of its mode', async () => {
    const client = await signUp();
    const { user } = (await client.json<{ user: { id: string } }>('/api/auth/get-session')).body;
    const career = { ...save, config: { ...save.config, careerStart: 'governor' } };
    await env.DB.prepare(
      `insert into classic_saves (user_id, revision, save, updated_at) values (?1, 'legacy', ?2, ?3)`,
    )
      .bind(user.id, JSON.stringify(career), new Date().toISOString())
      .run();
    const read = async (mode: string) =>
      (await client.json<{ cloud: unknown }>(`${SAVE_PATH}?mode=${mode}`)).body.cloud;
    expect(await read('classic')).toBeNull();
    expect(await read('career')).toMatchObject({ save: career, revision: 'legacy' });
  });

  it('keeps guests and other origins out', async () => {
    const guest = await signInAsGuest();
    expect((await guest.request(SAVE_PATH)).status).toBe(403);
    const client = await signUp();
    const foreign = {
      method: 'PUT',
      body: { save, baseRevision: null },
      headers: { origin: 'https://evil.test' },
    };
    expect((await client.request(SAVE_PATH, foreign)).status).toBe(403);
  });
});
