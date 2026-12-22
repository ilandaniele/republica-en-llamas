import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cardProvince, initGame } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { initI18n } from '../../../../lib/i18n.js';
import { EFFECT_MS } from '../../map/eventSpotlight.js';
import { provinceName } from '../../labels.js';
import CountryBrief from '../CountryBrief.js';
import PresidentCountry from '../PresidentCountry.js';
import { COUNTRY_MAP_ID } from '../countryMapId.js';

const CARD = 'event_soc_006';
const NEXT_CARD = 'event_eco_002';
const game: GameState = { ...initGame('normal', 42), presidentId: 'milei' };
const popular: GameState = {
  ...game,
  political: { ...game.political, popularity: game.political.popularity + 25 },
};
const place = provinceName(cardProvince(CARD));
const nextPlace = provinceName(cardProvince(NEXT_CARD));

const news = () => document.querySelector('.country-news');

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('country map of the classic president', () => {
  it('draws every province and says where the card happens', () => {
    const { container } = render(<PresidentCountry state={game} cardId={CARD} />);
    expect(screen.getByRole('heading', { name: 'El país hoy' })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-province]')).toHaveLength(24);
    expect(news()).toHaveTextContent(`Esta carta pasa en ${place}.`);
  });

  it('explains the picked province', () => {
    const { container } = render(<PresidentCountry state={game} cardId={CARD} />);
    fireEvent.click(container.querySelector('[data-province="50"]')!);
    expect(screen.getByRole('heading', { name: 'Mendoza' })).toBeInTheDocument();
    expect(screen.getByText('Hoy ganaría')).toBeInTheDocument();
  });

  it('waits for the turn report, shows what changed and then the next card', () => {
    vi.useFakeTimers();
    const { rerender } = render(<PresidentCountry state={game} cardId={CARD} />);
    rerender(<PresidentCountry state={popular} cardId={NEXT_CARD} covered />);
    expect(news()).toHaveTextContent(`Esta carta pasa en ${place}.`);

    rerender(<PresidentCountry state={popular} cardId={NEXT_CARD} />);
    expect(news()).toHaveTextContent(`Tu decisión cambió ${place}`);

    act(() => void vi.advanceTimersByTime(EFFECT_MS));
    expect(news()).toHaveTextContent(`Esta carta pasa en ${nextPlace}.`);
  });

  it('can be folded away and stays folded', () => {
    const { container, unmount } = render(<PresidentCountry state={game} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar mapa' }));
    expect(container.querySelector('[data-province]')).not.toBeInTheDocument();
    unmount();
    render(<PresidentCountry state={game} />);
    expect(screen.getByRole('button', { name: 'Ver mapa' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('tells how the country was left once the game is over', () => {
    render(<PresidentCountry state={{ ...game, isGameOver: true }} />);
    expect(screen.getByRole('heading', { name: 'Así quedó el país' })).toBeInTheDocument();
    expect(news()).not.toBeInTheDocument();
  });

  it('leads from the line over the card down to the map', () => {
    render(<CountryBrief state={game} cardId={CARD} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', `#${COUNTRY_MAP_ID}`);
    expect(screen.getByRole('link')).toHaveTextContent(place);
  });
});
