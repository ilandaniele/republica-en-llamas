import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { ENTITLEMENT_PRODUCTS } from '@republica/game-engine';
import { STORE_URL } from '../../lib/store.js';

const auth = vi.hoisted(() => ({ user: null as { id: string } | null }));
const analytics = vi.hoisted(() => ({
  getFeatureFlag: vi.fn(),
  trackExperimentStarted: vi.fn(),
  trackPaywallShown: vi.fn(),
  trackPurchaseStarted: vi.fn(),
}));
vi.mock('../../hooks/useAuth.js', () => ({ useAuth: () => auth }));
vi.mock('../../lib/analytics.js', () => analytics);

const { PaywallModal } = await import('../PaywallModal.js');

type Entitlement = Parameters<typeof PaywallModal>[0]['entitlement'];
const LOCKS: Entitlement[] = ['presidents_pack', 'mode_crisis_express', 'mode_historical', 'full_access'];

function mount(entitlement: Entitlement = 'presidents_pack') {
  render(
    <MemoryRouter>
      <PaywallModal entitlement={entitlement} triggerPoint="test" onClose={vi.fn()} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  auth.user = null;
});

describe('in-game purchase', () => {
  it.each(LOCKS)('sells only Full Access in the external store from the %s lock', (entitlement) => {
    mount(entitlement);
    const link = screen.getByRole('link', { name: /Acceso Total/ });
    expect(link).toHaveAttribute('href', STORE_URL);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveTextContent('US$ 5,99');
    expect(screen.getByText(/código de un solo uso.*en tu perfil/)).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('does not advertise products without effect on the web', () => {
    mount('full_access');
    expect(document.body).not.toHaveTextContent(/publicidad|anuncio|\bads\b|oposici[oó]n|no_ads|kirchner/i);
  });

  it('keeps the entitlement ids of the products that are no longer offered', () => {
    expect(Object.keys(ENTITLEMENT_PRODUCTS)).toEqual(
      expect.arrayContaining(['opposition_pack', 'remove_ads']),
    );
  });

  it('tracks the start of a Full Access purchase', () => {
    mount();
    fireEvent.click(screen.getByRole('link', { name: /Acceso Total/ }));
    expect(analytics.trackPurchaseStarted).toHaveBeenCalledWith({ entitlement: 'full_access', price: 5.99 });
  });

  it('sends players with an account to redeem their code', () => {
    auth.user = { id: 'u1' };
    mount();
    expect(screen.getByRole('link', { name: 'Ya tengo un código' })).toHaveAttribute('href', '/profile');
  });
});
