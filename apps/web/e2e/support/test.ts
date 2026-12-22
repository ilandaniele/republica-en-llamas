import { randomInt } from 'node:crypto';
import { test as base } from '@playwright/test';

/** Every test is a visitor from its own address: the suite would hit the per-IP limits as one person. */
export const test = base.extend({
  // eslint-disable-next-line no-empty-pattern -- Playwright needs the destructuring to read the fixtures
  extraHTTPHeaders: async ({}, use) => {
    await use({ 'cf-connecting-ip': `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}` });
  },
});
