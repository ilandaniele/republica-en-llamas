import { expect } from '@playwright/test';
import { test } from './support/test.js';

const gameFile = /\/assets\/ConquestScreen-[\w-]+\.js$/;

test('a page opened before a release recovers on its own', async ({ page }) => {
  let missing = 0;
  await page.route(gameFile, async (route) => {
    missing += 1;
    if (missing === 1) await route.fulfill({ status: 404, body: 'Not found' });
    else await route.continue();
  });
  await page.goto('/jugar');
  await expect(page.getByRole('heading', { name: 'Tu historia' })).toBeVisible();
  expect(missing).toBeGreaterThan(1);
});

test('a file that stays missing ends in the recovery screen', async ({ page }) => {
  await page.route(gameFile, (route) => route.fulfill({ status: 404, body: 'Not found' }));
  await page.goto('/jugar');
  await expect(page.getByRole('heading', { name: 'No pudimos cargar el juego' })).toBeVisible();
});
