import type { ComponentType } from 'react';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import { en } from '@republica/game-engine/i18n/en';
import { es } from '@republica/game-engine/i18n/es';
import { FRONT_EN, FRONT_ES } from '@republica/game-engine/i18n/front';
import { i18n, initFrontTexts, initI18n, loadGameTexts } from '../../lib/i18n.js';
import { routeLoaders } from '../routes.js';
import { readableTexts, renderScreen } from './support/classicRun.js';

vi.mock('@gsap/react', () => ({ useGSAP: () => ({ contextSafe: (run: unknown) => run }) }));

const FRONT = ['home', 'presidentSelect', 'auth', 'register', 'login', 'passwordReset', 'terms'] as const;
const GAME_TEXT = 'event.geo_002.choice_c';

describe('texts of the screens outside a game', () => {
  beforeEach(async () => {
    localStorage.clear();
    await initFrontTexts();
  });
  afterAll(initI18n);

  it('are the same ones the whole game has', () => {
    expect(es).toMatchObject(FRONT_ES);
    expect(en).toMatchObject(FRONT_EN);
  });

  it.each(FRONT)('are enough for %s before the cards arrive', async (name) => {
    const Screen = (await routeLoaders[name]()).default as ComponentType;
    const { container } = renderScreen(<Screen />);
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    const texts = readableTexts(container);
    expect(texts.length).toBeGreaterThan(3);
    expect(texts.filter((text) => text in es)).toEqual([]);
  });

  it('come before the ones of a game that is opened at once', async () => {
    const front = initFrontTexts();
    await Promise.all([loadGameTexts(), front]);
    expect(i18n.t(GAME_TEXT)).toBe(es[GAME_TEXT]);
    expect(i18n.t('app.title')).toBe('República en Llamas');
  });

  it('let what is already on screen show a text that arrives later', async () => {
    const { Trans } = await import('react-i18next');
    renderScreen(<Trans i18nKey={GAME_TEXT} />);
    expect(i18n.exists(GAME_TEXT)).toBe(false);
    await act(loadGameTexts);
    expect(screen.getByText(es[GAME_TEXT]!)).toBeInTheDocument();
  });
});
