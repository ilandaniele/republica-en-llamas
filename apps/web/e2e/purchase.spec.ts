import { expect, type Page } from '@playwright/test';
import { test } from './support/test.js';
import { fillRegisterForm, newAccount } from './support/accounts.js';
import { newOrder, sendStoreEvent } from './support/store.js';

const lockedScenarios = (page: Page) => page.getByRole('option', { name: /bloqueado/ });

async function openConquestSetup(page: Page) {
  await page.goto('/conquista');
  await page.getByRole('button', { name: 'Un civil' }).click();
  await expect(page.getByRole('option', { name: /1983/ }).first()).toBeAttached();
}

test('a paid order unlocks the premium content and a refund locks it again', async ({ page, request }) => {
  const account = newAccount();
  await page.goto('/register');
  await fillRegisterForm(page, account);
  await expect(page).toHaveURL(/\/president$/);
  await openConquestSetup(page);
  await expect(lockedScenarios(page)).not.toHaveCount(0);

  const order = newOrder(account.email);
  await sendStoreEvent(request, 'order.approved', order);

  await page.goto('/api/store/claim');
  await page.getByLabel('Email de la compra').fill(order.email);
  await page.getByLabel('Número de orden').fill(`#${order.number}`);
  await page.getByRole('button', { name: 'Ver mi código' }).click();
  const code = await page.locator('.code').innerText();

  await page.goto('/profile');
  await page.getByLabel('Código de canje').fill(code);
  await page.getByRole('button', { name: 'Canjear', exact: true }).click();
  await expect(page.getByText('¡Listo! Ya tenés el contenido desbloqueado.')).toBeVisible();
  await openConquestSetup(page);
  await expect(lockedScenarios(page)).toHaveCount(0);

  await sendStoreEvent(request, 'order.refunded', order);
  await openConquestSetup(page);
  await expect(lockedScenarios(page)).not.toHaveCount(0);
});
