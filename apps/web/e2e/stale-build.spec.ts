import { expect, type Page } from '@playwright/test';
import { test } from './support/test.js';

const gameFile = /\/assets\/ConquestScreen-[\w-]+\.js$/;
const entryFile = /\/assets\/index-[\w-]+\.js$/;
const sharedFile = /\/assets\/gameStore-[\w-]+\.js$/;

/** The server lacks the file the first times it is asked for, as while a release spreads. */
async function lackFile(page: Page, file: RegExp, times: number) {
  let asked = 0;
  await page.route(file, async (route) => {
    asked += 1;
    if (asked <= times) await route.fulfill({ status: 404, body: 'Not found' });
    else await route.continue();
  });
}

for (const [name, file] of [
  ['the game screen', gameFile],
  ['the first file', entryFile],
  ['a file the first one needs', sharedFile],
] as const)
  test(`the page recovers when ${name} takes a while to arrive`, async ({ page }) => {
    await lackFile(page, file, 3);
    await page.goto('/jugar', { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { name: 'Tu historia' })).toBeVisible({ timeout: 20_000 });
  });

test('a file that never arrives ends in the recovery screen', async ({ page }) => {
  test.slow();
  await lackFile(page, gameFile, Infinity);
  await page.goto('/jugar', { waitUntil: 'commit' });
  await expect(page.getByRole('heading', { name: 'Llegó una versión nueva' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Volver a intentar' })).toBeVisible({ timeout: 60_000 });
});
