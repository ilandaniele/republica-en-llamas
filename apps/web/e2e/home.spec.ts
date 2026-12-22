import { expect, type Page } from '@playwright/test';
import { test } from './support/test.js';

const ROUTES = [
  { path: '/', title: /Inicio/ },
  { path: '/leaderboard', title: /Ranking/ },
  { path: '/login', title: /Iniciar sesión/ },
  { path: '/register', title: /Registro/ },
  { path: '/terminos', title: /Términos de uso/ },
];

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function unnamedButtons(page: Page): Promise<string[]> {
  const buttons = await page.getByRole('button').all();
  const unnamed: string[] = [];
  for (const button of buttons) {
    if (!(await button.isVisible())) continue;
    const name = (await button.getAttribute('aria-label')) ?? (await button.textContent()) ?? '';
    if (!/[\p{L}\p{N}]/u.test(name)) unnamed.push(await button.evaluate((el) => el.outerHTML.slice(0, 120)));
  }
  return unnamed;
}

test('home loads without console errors', async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Jugar', exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  expect(errors).toEqual([]);
});

test('changes the language and remembers it after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

test('serves the manifest and a styled privacy page under the production headers', async ({ page }) => {
  const manifest = await page.request.get('/manifest.webmanifest');
  expect(manifest.headers()['content-type']).toContain('json');
  expect((await manifest.json()).start_url).toBe('/');

  const errors = collectConsoleErrors(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Privacidad' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidad');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(15, 22, 38)');
  expect(errors).toEqual([]);
});

test('the sound button never covers the language selector on the terms page', async ({ page }) => {
  await page.goto('/terminos');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of use');
});

for (const route of ROUTES) {
  test(`a11y smoke ${route.path}: title, heading and named buttons`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page).toHaveTitle(route.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    expect(await unnamedButtons(page)).toEqual([]);
  });

  test(`a11y smoke ${route.path}: main landmark`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.getByRole('main').count()).toBe(1);
  });
}
