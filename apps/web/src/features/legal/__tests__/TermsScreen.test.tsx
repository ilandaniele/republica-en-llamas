import { act, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { changeLanguage } from '../../../lib/i18n.js';
import { TERMS } from '../termsContent.js';

vi.mock('../../../hooks/useEntitlements.js', () => ({ useEntitlements: () => ({ refetch: vi.fn() }) }));
const { default: App } = await import('../../../App.js');

afterEach(async () => {
  await changeLanguage('es');
  window.history.replaceState(null, '', '/');
});

async function openTerms() {
  window.history.replaceState(null, '', '/terminos');
  render(<App />);
  await screen.findByRole('heading', { level: 1, name: 'Términos de uso' }, { timeout: 10_000 });
}

describe('/terminos', () => {
  it('shows the terms in Spanish and links the privacy page', async () => {
    await openTerms();
    expect(document.title).toBe('Términos de uso · República en Llamas');
    for (const { title } of TERMS.es.sections)
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    const legal = within(screen.getByRole('navigation', { name: 'Información legal' }));
    expect(legal.getByRole('link', { name: 'Privacidad' })).toHaveAttribute('href', '/privacidad.html');
    expect(legal.getByRole('link', { name: 'Términos de uso' })).toHaveAttribute('href', '/terminos');
  });

  it('leads buyers who change their mind to the withdrawal page', async () => {
    await openTerms();
    expect(screen.getByRole('link', { name: 'Botón de arrepentimiento' })).toHaveAttribute(
      'href',
      '/api/store/withdraw',
    );
  });

  it('follows the chosen language', async () => {
    await openTerms();
    await act(() => changeLanguage('en'));
    expect(screen.getByRole('heading', { level: 1, name: 'Terms of use' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No gambling' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy.html');
  });

  it('covers the same sections in both languages', () => {
    expect(TERMS.en.sections.map((section) => section.paragraphs.length)).toEqual(
      TERMS.es.sections.map((section) => section.paragraphs.length),
    );
  });
});
