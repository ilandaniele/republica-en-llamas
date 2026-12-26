import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { initGame } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import { PlazaView } from '../PlazaView.js';

/** The model loads its own chunk, which takes a while on a busy machine. */
const LAZY_MODEL = { timeout: 10_000 };
const button = (name: string) => screen.getByRole('button', { name });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
});

afterEach(cleanup);

describe('PlazaView', { timeout: 25_000 }, () => {
  it('opens on the picture, switches to the moving model and remembers the choice', async () => {
    const state = initGame('normal', 42);
    const { container, unmount } = render(<PlazaView state={state} />);
    expect(container.querySelector('img')).toHaveAttribute('src', expect.stringContaining('plaza'));

    fireEvent.click(button('Ver maqueta'));
    expect(await screen.findByRole('img', { name: /^Casa Rosada/ })).toBeInTheDocument();
    await expect.poll(() => container.querySelector('.casa-rosada-scene svg'), LAZY_MODEL).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();

    unmount();
    const again = render(<PlazaView state={state} />);
    await expect.poll(() => again.container.querySelector('.casa-rosada-scene svg'), LAZY_MODEL).toBeTruthy();
    fireEvent.click(button('Ver foto'));
    expect(again.container.querySelector('img')).toBeInTheDocument();
  });
});
