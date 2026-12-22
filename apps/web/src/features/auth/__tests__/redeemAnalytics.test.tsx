import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../../lib/i18n.js';

const mocks = vi.hoisted(() => ({ apiSend: vi.fn(), trackPurchaseCompleted: vi.fn() }));
vi.mock('../../../lib/api.js', async (original) => ({
  ...(await original<object>()),
  apiSend: mocks.apiSend,
  apiGet: () => new Promise(() => {}),
}));
vi.mock('../../../lib/analytics.js', async (original) => ({
  ...(await original<object>()),
  trackPurchaseCompleted: mocks.trackPurchaseCompleted,
}));
vi.mock('../../../hooks/useAuth.js', () => ({
  useAuth: () => ({ user: { id: 'u1', email: 'ana@example.test', name: 'Ana' }, loading: false }),
}));

import { ApiError } from '../../../lib/api.js';
import ProfileScreen from '../ProfileScreen.js';

const CODE = 'RLL-ABCD-EFGH-JKLM';

function redeem() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ProfileScreen />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByRole('textbox', { name: 'Código de canje' }), { target: { value: CODE } });
  fireEvent.click(screen.getByRole('button', { name: 'Canjear' }));
}

describe('redeeming a code', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('counts a completed purchase without the code or the person', async () => {
    mocks.apiSend.mockResolvedValue({ entitlement: 'mode_historical' });
    redeem();
    await screen.findByText(/Ya tenés el contenido/);
    expect(mocks.trackPurchaseCompleted.mock.calls).toEqual([
      [{ entitlement: 'mode_historical', platform: 'code' }],
    ]);
  });

  it('counts nothing when the code is refused', async () => {
    mocks.apiSend.mockRejectedValue(new ApiError(404, 'Unknown code'));
    redeem();
    await vi.waitFor(() => expect(mocks.apiSend).toHaveBeenCalled());
    await screen.findByRole('button', { name: 'Canjear' });
    expect(mocks.trackPurchaseCompleted).not.toHaveBeenCalled();
  });
});
