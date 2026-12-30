import { expect, type Browser, type Page } from '@playwright/test';
import { test } from './support/test.js';
import { fillRegisterForm, logIn, newAccount, type TestAccount } from './support/accounts.js';
import { choosePresident, decisionsPlayed, playTurns, startGuestRun } from './support/game.js';

const SAVED = 'Guardada en tu cuenta';

async function registerAndPlay(page: Page, account: TestAccount, turns: number) {
  await page.goto('/register');
  await fillRegisterForm(page, account);
  await choosePresident(page);
  await playTurns(page, turns);
}

async function openHome(page: Page) {
  await page.goto('/');
  await expect(page.getByText(SAVED)).toBeVisible();
}

async function newDevice(browser: Browser): Promise<Page> {
  return (await browser.newContext()).newPage();
}

test('continues a classic run on another device and clears it on sign-out', async ({ page, browser }) => {
  const account = newAccount();
  await registerAndPlay(page, account, 2);
  await openHome(page);

  const other = await newDevice(browser);
  await logIn(other, account);
  await expect(other).toHaveURL(/\/$/);
  expect(await decisionsPlayed(other)).toBe(2);
  await other.getByRole('button', { name: /^Seguir la presidencia/ }).click();
  await playTurns(other, 1);
  await openHome(other);

  await page.reload();
  await expect.poll(() => decisionsPlayed(page)).toBe(3);

  const accountMenu = page.locator('.account-menu');
  await accountMenu.getByRole('button', { name: new RegExp(account.username) }).click();
  await accountMenu.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar sesión' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Seguir la presidencia/ })).toBeHidden();
  expect(await decisionsPlayed(page)).toBe(0);

  await registerAndPlay(page, newAccount(), 1);
  expect(await decisionsPlayed(page)).toBe(1);
  await other.reload();
  await expect(other.getByText(SAVED)).toBeVisible();
  expect(await decisionsPlayed(other)).toBe(3);
  await other.context().close();
});

test('asks which run to keep when two devices hold different ones', async ({ page, browser }) => {
  const account = newAccount();
  await registerAndPlay(page, account, 2);
  await openHome(page);

  const other = await newDevice(browser);
  await startGuestRun(other);
  await playTurns(other, 1);
  await logIn(other, account);
  const dialog = other.getByRole('dialog', { name: '¿Con qué partida seguís?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /^La de tu cuenta/ }).click();
  await expect(other).toHaveURL(/\/game$/);
  expect(await decisionsPlayed(other)).toBe(2);

  await other.goto('/profile');
  await other.getByRole('button', { name: 'Quiero borrar mi cuenta' }).click();
  await other.getByLabel('Escribí tu contraseña para confirmar').fill(account.password);
  await other.getByRole('button', { name: 'Borrar para siempre' }).click();
  await expect(other).toHaveURL(/\/$/);
  expect(await decisionsPlayed(other)).toBe(0);
  await other.context().close();
});

test('keeps two games in one account and goes back to the first by its face', async ({ page }, testInfo) => {
  const startAs = async (name: string) => {
    await page.getByRole('button', { name: 'Un civil' }).click();
    await page.getByLabel('Tu nombre').fill(name);
    const saved = page.waitForResponse(
      (r) => r.url().endsWith('/api/conquest/save') && r.request().method() === 'PUT' && r.ok(),
    );
    await page.getByRole('button', { name: 'Empezar', exact: true }).click();
    await saved;
  };
  const games = page.getByRole('dialog', { name: 'Tus partidas' });
  await page.goto('/register');
  await fillRegisterForm(page, newAccount());
  await expect(page).not.toHaveURL(/\/register$/);
  await page.goto('/jugar');
  await startAs('Vera');

  await page.goto('/');
  await page.getByRole('button', { name: 'Partida nueva' }).click();
  await startAs('Bruno');

  await page.goto('/');
  await page.getByRole('button', { name: /^Tus partidas/ }).click();
  await expect(games.getByRole('listitem')).toHaveCount(3);
  await page.screenshot({ path: testInfo.outputPath('games.png') });
  await games.getByRole('button', { name: /^Vera/ }).click();
  await expect(games).toBeHidden();
  await expect(page.locator('.piece-bar')).toContainText('Vera');
});
