import { beforeAll, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { initGame } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { renderScreen } from '../../../../app/__tests__/support/classicRun.js';
import { initI18n } from '../../../../lib/i18n.js';
import { GameHeader } from '../GameHeader.js';

vi.mock('@gsap/react', () => ({ useGSAP: Object.assign(vi.fn(), { headless: true }) }));

beforeAll(() => initI18n());

const renderHeader = (state: Partial<GameState>, isCrisisExpress = false) =>
  renderScreen(
    <GameHeader
      gameState={{ ...initGame('normal', 1, 'es', undefined, 'milei'), ...state }}
      presidentId="milei"
      presidentMood="neutral"
      isCrisisExpress={isCrisisExpress}
      crisisTimeLeft={null}
      onOpenDiary={vi.fn()}
    />,
  );

it.each([
  ['the election', { turn: 4 }, false, '4/40'],
  ['the handover after losing it', { turn: 42, lameDuckMode: true }, false, '42/47'],
  ['the end of a Crisis Express run', { turn: 4 }, true, '4/15'],
])('counts the turns to %s', (_goal, state, isCrisisExpress, shown) => {
  renderHeader(state, isCrisisExpress);
  expect(screen.getByText(shown)).toBeTruthy();
});
