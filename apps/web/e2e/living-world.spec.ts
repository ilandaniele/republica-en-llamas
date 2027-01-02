import { expect, type Page } from '@playwright/test';
import { fillRegisterForm, newAccount } from './support/accounts.js';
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

/** The actions are on the player's card or, on a phone, a tap away. */
async function openActions(page: Page, kind: string) {
  const deck = page.getByRole('region', { name: 'Acciones' });
  if (!(await deck.isVisible())) await page.getByRole('button', { name: /^Acciones/ }).click();
  await deck.getByRole('tab', { name: kind }).click();
  return deck;
}

test('a civilian answers cards, travels the map and keeps the game after a reload', async ({ page }) => {
  await page.goto('/jugar');
  await page.getByRole('button', { name: 'Un civil' }).click();
  await page.getByLabel('Tu nombre').fill('Vera');
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();

  await expect(page.locator('.conquest-event-choice').first()).toBeVisible();
  await clearTable(page);

  await openDrawer(page, /^Vos/);
  await expect(drawer(page).getByRole('heading', { name: 'Vera' })).toBeVisible();
  await page.keyboard.press('Escape');
  const deck = await openActions(page, 'Viajar');
  await deck.locator('.place-list button').last().click();
  await expect(drawer(page)).toBeHidden();
  await page.getByRole('button', { name: 'Ir', exact: true }).click();
  await clearTable(page);

  await expect(page.locator('.world-menu').getByRole('button')).toHaveText([/^Vos/, /^Diario/]);
  await openDrawer(page, /^Diario/);
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  await page.getByRole('button', { name: /^Inflación/ }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Inflación' })).toBeVisible();
  await page.keyboard.press('Escape');

  await endTurn(page).click();
  await expect(page.getByRole('heading', { name: 'Turno 2', exact: true })).toBeVisible();
  await clearTable(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Turno 2', exact: true })).toBeVisible();
});

test('a signed-in mayor retires and finds their story in the ranking', async ({ page }, testInfo) => {
  const account = newAccount();
  await page.goto('/register');
  await fillRegisterForm(page, account);
  await expect(page).not.toHaveURL(/\/register$/);

  await page.goto('/jugar');
  await page.getByRole('button', { name: 'Alguien importante' }).click();
  await page.getByRole('radio', { name: /Intendente/ }).check({ force: true });
  const ticket = page.waitForResponse((r) => r.url().endsWith('/api/conquest/start'));
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  expect((await ticket).status()).toBe(200);
  await clearTable(page);
  await endTurn(page).click();
  await clearTable(page);

  await page.getByRole('button', { name: 'Opciones' }).click();
  await page.getByRole('button', { name: 'Retirarme' }).click();
  await page.getByRole('button', { name: 'Retirarme' }).click();
  const verdict = page.waitForResponse((r) => r.url().endsWith('/api/conquest/stories'));
  await page.getByRole('button', { name: 'Mandar al ranking' }).click();
  expect((await verdict).status()).toBe(200);
  await page.getByRole('button', { name: 'Ver ranking' }).click();

  await expect(page.getByRole('button', { name: 'Alguien importante' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const mine = page.getByRole('listitem').filter({ hasText: 'Vos' });
  await expect(mine).toContainText('Intendente · 2 turnos');
  await page.screenshot({ path: testInfo.outputPath('ranking.png') });
});

test('the map keeps its tools in sight and explains its colours', async ({ page }) => {
  await page.goto('/jugar');
  await page.getByRole('button', { name: 'Un civil' }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await clearTable(page);

  const colours = page.getByRole('combobox', { name: 'Colores' });
  await colours.selectOption({ label: 'Inseguridad' });
  await expect(page.getByRole('region', { name: 'Inseguridad', exact: true })).toContainText('Extrema', {
    ignoreCase: true,
  });

  const boxOf = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
  const screen = page.viewportSize()!;
  await expect(page.locator('.conquest-map').first()).toBeVisible();
  const map = await boxOf('.conquest-map');
  if (screen.width >= 1024) expect(map.width).toBe(screen.width);
  const parts = ['.world-hud', '.world-menu', '.map-tools', '.conquest-map-controls', '.piece-bar'];
  const boxes = await Promise.all(parts.map(boxOf));
  for (const [index, a] of boxes.entries())
    for (const [other, b] of boxes.entries()) {
      if (index >= other || (screen.width < 1024 && parts[other] === '.piece-bar')) continue;
      const isApart =
        a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
      expect(isApart, `${parts[index]} and ${parts[other]}`).toBe(true);
    }
});
