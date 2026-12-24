import { expect, type Page } from '@playwright/test';
import { test } from './support/test.js';

const endTurn = (page: Page) => page.getByRole('button', { name: /^Terminar turno/ });
const drawer = (page: Page) => page.getByRole('dialog');

/** Answers whatever is on the table until orders can be given again. */
async function clearTable(page: Page) {
  const answer = page.locator('.conquest-event-choice:enabled').first();
  await expect(async () => {
    if (await answer.isVisible()) await answer.click();
    await expect(endTurn(page)).toBeEnabled({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
}

async function openDrawer(page: Page, name: RegExp) {
  await page.locator('.world-menu').getByRole('button', { name }).click();
  await expect(drawer(page)).toBeVisible();
}

test('a civilian answers cards, travels the map and keeps the game after a reload', async ({ page }) => {
  await page.goto('/conquista');
  await expect(page.getByRole('radio', { name: 'Mundo vivo' })).toBeChecked();
  await page.getByLabel('Tu nombre').fill('Vera');
  await page.getByRole('button', { name: 'Empezar la carrera' }).click();

  await expect(page.locator('.conquest-event-choice').first()).toBeVisible();
  await clearTable(page);

  await openDrawer(page, /^Vos/);
  await expect(drawer(page).getByRole('heading', { name: 'Vera' })).toBeVisible();
  await drawer(page).locator('.self-places button').last().click();
  await expect(drawer(page)).toBeHidden();
  await page.getByRole('button', { name: 'Ir', exact: true }).click();
  await clearTable(page);

  for (const name of [/^Unidades/, /^Ciencia/, /^Mundo/, /^Gobierno/]) {
    await openDrawer(page, name);
    await page.keyboard.press('Escape');
    await expect(drawer(page)).toBeHidden();
  }

  await endTurn(page).click();
  await expect(page.getByRole('heading', { name: 'Turno 2 de 60' })).toBeVisible();
  await clearTable(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Turno 2 de 60' })).toBeVisible();
});
