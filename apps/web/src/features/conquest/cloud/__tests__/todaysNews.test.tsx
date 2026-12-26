import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flashpointsOf } from '@republica/game-engine';
import { AuthContext } from '../../../../app/authContext.js';
import ConquestScreen from '../../ConquestScreen.js';
import { useConquestStore } from '../../conquestStore.js';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
vi.mock('../../../../hooks/useEntitlements.js', () => ({
  useEntitlements: () => ({ hasEntitlement: () => false }),
}));

const api = vi.hoisted(() => ({ apiGet: vi.fn(), apiSend: vi.fn(), apiDelete: vi.fn() }));
vi.mock('../../../../lib/api.js', async (original) => ({ ...(await original<object>()), ...api }));

const TODAY = { day: '2026-12-26', topics: [{ kind: 'border_clash', nation: 'ru', rival: 'ua' }] };
const USER = { id: 'ana', email: 'ana@example.test', name: 'Ana' };

async function begin(user: typeof USER | null) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext.Provider value={{ user, loading: false }}>
        <MemoryRouter>
          <ConquestScreen />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
  const button = await screen.findByRole('button', { name: 'Empezar' });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  fireEvent.click(button);
  await waitFor(() => expect(useConquestStore.getState().game).not.toBeNull());
  return useConquestStore.getState().game!;
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  document.documentElement.classList.add('reduce-motion');
  useConquestStore.setState({ game: null, record: null });
});

describe('beginning with the real news', () => {
  it('gives a guest the news everybody can read', async () => {
    api.apiGet.mockResolvedValue(TODAY);
    const game = await begin(null);
    expect(flashpointsOf(game)).toMatchObject([{ ...TODAY.topics[0], real: true }]);
    expect(api.apiSend).not.toHaveBeenCalled();
  });

  it('gives an account the news of its ticket, which the server judges it with', async () => {
    api.apiGet.mockResolvedValue({ cloud: null });
    api.apiSend.mockResolvedValue({ ticketId: 'ticket', seed: 5, today: TODAY });
    const game = await begin(USER);
    expect(api.apiSend).toHaveBeenCalledWith('conquest/start', { news: true });
    expect(game.seed).toBe(5);
    expect(flashpointsOf(game)).toMatchObject([{ ...TODAY.topics[0], real: true }]);
  });

  it.each([
    ['the server fails', () => api.apiGet.mockRejectedValue(new TypeError('Failed to fetch'))],
    ['there are none', () => api.apiGet.mockResolvedValue(null)],
    ['they make no sense', () => api.apiGet.mockResolvedValue({ day: 'x', topics: [{ kind: 'party' }] })],
  ])('starts all the same when %s', async (_name, prepare) => {
    prepare();
    const game = await begin(null);
    expect(game.world).not.toHaveProperty('today');
  });
});
