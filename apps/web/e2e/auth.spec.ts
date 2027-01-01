import { expect } from '@playwright/test';
import { test } from './support/test.js';
import { fillRegisterForm, logIn, newAccount } from './support/accounts.js';

test('registers, logs out, logs back in and renames the profile', async ({ page }) => {
  const account = newAccount();
  const renamed = `${account.username}_x`.slice(0, 20);

  await page.goto('/register');
  await expect(page).toHaveTitle(/Registro/);
  await fillRegisterForm(page, account);
  await expect(page).toHaveURL(/\/president$/);

  await page.goto('/');
  const accountMenu = page.locator('.account-menu');
  await accountMenu.getByRole('button', { name: new RegExp(account.username) }).click();
  await accountMenu.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar sesión' }).first()).toBeVisible();

  await logIn(page, account);
  await page.goto('/');
  await accountMenu.getByRole('button', { name: new RegExp(account.username) }).click();
  await accountMenu.getByRole('button', { name: /Mi Perfil/ }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole('heading', { name: account.username })).toBeVisible();

  await page.getByRole('button', { name: 'Editar nombre de usuario' }).click();
  await page.getByRole('textbox', { name: 'Nombre de usuario' }).fill(renamed);
  const update = page.waitForResponse(
    (r) => r.request().method() !== 'GET' && /profile|username/.test(r.url()),
  );
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  expect((await update).ok()).toBe(true);
  await expect(page.getByRole('heading', { name: renamed })).toBeVisible();
});

test('rejects a wrong password', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(newAccount().email);
  await page.getByLabel('Contraseña').fill('wrong-password-123');
  await page.getByRole('button', { name: 'Entrar y jugar' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test('gives a recovery code only to whoever knows the password', async ({ page }, testInfo) => {
  const account = newAccount();
  await page.goto('/register');
  await fillRegisterForm(page, account);
  await expect(page).toHaveURL(/\/president$/);

  await page.goto('/profile');
  const panel = page.locator('section', { has: page.locator('#recovery-title') });
  const proof = panel.getByLabel('Escribí tu contraseña para generar el código');
  const ask = panel.getByRole('button', { name: /código/ });
  await expect(ask).toBeDisabled();
  await proof.fill('no-es-esta-clave');
  await ask.click();
  await expect(panel.getByText('La contraseña no es correcta.')).toBeVisible();
  await expect(panel.locator('code')).toHaveCount(0);
  await panel.screenshot({ path: testInfo.outputPath('recovery-code.png') });

  await proof.fill(account.password);
  await ask.click();
  await expect(panel.locator('code')).toBeVisible();
});

test('deletes the account for good, only with the right password', async ({ page }, testInfo) => {
  const account = newAccount();
  await page.goto('/register');
  await fillRegisterForm(page, account);
  await expect(page).toHaveURL(/\/president$/);

  await page.goto('/profile');
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Quiero borrar mi cuenta' }).click();
  const proof = page.getByLabel('Escribí tu contraseña para confirmar');
  await expect(proof).toBeFocused();
  await proof.fill('no-es-esta-clave');
  await page.getByRole('button', { name: 'Borrar para siempre' }).click();
  await expect(page.getByText('La contraseña no es correcta.')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('delete-account.png'), fullPage: true });

  await proof.fill(account.password);
  await page.getByRole('button', { name: 'Borrar para siempre' }).click();
  await expect(page).not.toHaveURL(/\/profile$/);
  await expect(page.getByRole('button', { name: 'Iniciar sesión' }).first()).toBeVisible();

  await page.goto('/login');
  await page.getByLabel('Email').fill(account.email);
  await page.getByLabel('Contraseña').fill(account.password);
  await page.getByRole('button', { name: 'Entrar y jugar' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
});
