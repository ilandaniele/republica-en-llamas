import { expect, type Browser, type Page } from '@playwright/test';
import { test } from './support/test.js';

const TURNS = 12;
const LEAVES_AT = 3;
const leave = 'Salir de la sala';

async function enterLobby(browser: Browser, name: string): Promise<Page> {
  const page = await (await browser.newContext({ locale: 'es-AR' })).newPage();
  await page.goto('/jugar/online');
  await page.getByLabel('Tu nombre').fill(name);
  return page;
}

/** The turn opens with a card that covers the board until it is answered. */
async function answerCard(page: Page) {
  const card = page.getByRole('dialog').locator('.conquest-event-choice:not(:disabled)').first();
  if (await card.isVisible()) await card.click({ timeout: 1000 });
}

async function vote(page: Page) {
  const booth = page.getByRole('dialog', { name: 'Cuarto oscuro' });
  if (!(await booth.isVisible())) return;
  await booth.getByRole('radio').first().check({ force: true });
  await booth.getByRole('button', { name: /Meter el sobre/ }).click({ timeout: 1000 });
}

/** The turn on screen, or one past the last when the match is over. */
async function shownTurn(page: Page): Promise<number> {
  if (await page.getByText('Posiciones finales').isVisible()) return TURNS + 1;
  const title = await page.getByText(new RegExp(`^Turno \\d+ de ${TURNS}$`)).allInnerTexts();
  return Number(title[0]?.match(/\d+/)?.[0] ?? 0);
}

/** The card and the ballot box arrive when the server says so: each step is tried until the turn is sent. */
async function playTurn(page: Page, turn: number) {
  const end = page.getByRole('button', { name: /terminar (el )?turno/i }).first();
  const isSent = async () =>
    (await page.getByText('Turno enviado').isVisible()) || (await shownTurn(page)) > turn;
  await expect.poll(() => shownTurn(page)).toBeGreaterThanOrEqual(turn);
  await expect(async () => {
    if (await isSent()) return;
    await answerCard(page);
    await vote(page);
    if (!(await isSent()) && (await end.isVisible())) await end.click({ timeout: 1000 });
    expect(await isSent()).toBe(true);
  }).toPass({ timeout: 30_000 });
}

test('two friends play a room, one leaves and the other reaches the end', async ({ browser }) => {
  test.slow();
  const host = await enterLobby(browser, 'Ana');
  const guest = await enterLobby(browser, 'Beto');
  await host.getByRole('combobox', { name: /^Turnos/ }).selectOption(String(TURNS));
  await host.getByRole('button', { name: 'Crear sala' }).click();
  const title = await host.getByRole('heading', { name: /^Sala / }).innerText();
  await guest.getByLabel('Código de sala').fill(title.replace('Sala ', ''));
  await guest.getByRole('button', { name: 'Entrar', exact: true }).click();
  await guest.getByLabel('Estoy listo').click();
  await host.getByRole('button', { name: 'Empezar partida' }).click();

  for (let turn = 1; turn <= TURNS; turn++) {
    if (turn === LEAVES_AT) {
      await expect.poll(() => shownTurn(guest)).toBe(turn);
      await expect(async () => {
        await answerCard(guest);
        await guest.getByRole('button', { name: leave }).click({ timeout: 1000 });
      }).toPass();
      await guest.getByRole('group', { name: leave }).getByRole('button', { name: leave }).click();
      await expect(guest.getByRole('button', { name: 'Crear sala' })).toBeVisible();
    }
    await playTurn(host, turn);
    if (turn < LEAVES_AT) await playTurn(guest, turn);
  }
  await expect(host.getByText('Posiciones finales')).toBeVisible();
});
