import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { i18n, initI18n } from '../../lib/i18n.js';
import { useGameStore } from '../../stores/gameStore.js';
import { LanguageSelector } from '../LanguageSelector.js';
import { RouteFocus } from '../RouteFocus.js';

afterEach(async () => {
  vi.restoreAllMocks();
  localStorage.clear();
  useGameStore.setState({ language: 'es' });
  await initI18n();
});

function mount() {
  render(
    <MemoryRouter initialEntries={['/leaderboard']}>
      <RouteFocus />
      <LanguageSelector />
    </MemoryRouter>,
  );
}

describe('LanguageSelector', () => {
  it('starts in Spanish', () => {
    mount();
    expect(screen.getByRole('group', { name: 'Idioma' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Español' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.lang).toBe('es');
  });

  it('switches the interface, the page language and new runs to English and remembers it', async () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(await screen.findByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Leaderboard · Republic in Flames');
    await waitFor(() => expect(useGameStore.getState().language).toBe('en'));
    expect(localStorage.getItem('language')).toBe('en');

    await initI18n();
    expect(i18n.language).toBe('en');
  });

  it('goes back to Spanish', async () => {
    localStorage.setItem('language', 'en');
    await initI18n();
    expect(document.documentElement.lang).toBe('en');
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(await screen.findByRole('group', { name: 'Idioma' })).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem('language')).toBe('es'));
  });

  it('keeps the last choice when two are made quickly', async () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    await waitFor(() => expect(localStorage.getItem('language')).toBe('es'));
    expect(i18n.language).toBe('es');
    expect(document.documentElement.lang).toBe('es');
  });

  it('keeps the current language and says so when the texts cannot be loaded', async () => {
    vi.spyOn(i18n, 'changeLanguage').mockRejectedValue(new Error('network unavailable'));
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cambiar el idioma');
    expect(localStorage.getItem('language')).toBeNull();
  });
});
