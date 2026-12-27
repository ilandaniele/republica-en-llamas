import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

const NEWS = 'Hoy, con las noticias reales';

function mount(user: typeof USER | null) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext.Provider value={{ user, loading: false }}>
        <MemoryRouter>
          <ConquestScreen />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

const origin = () => screen.getByLabelText('Punto de partida');
const pick = (value: string) => fireEvent.change(origin(), { target: { value } });

async function pickNews() {
  await waitFor(() => expect(screen.getByRole('option', { name: NEWS })).toBeEnabled());
  pick('news');
}

async function begin() {
  fireEvent.click(await screen.findByRole('button', { name: 'Empezar' }));
  await waitFor(() => expect(useConquestStore.getState().game).not.toBeNull());
  return useConquestStore.getState().game!;
}

const answerWith = (news: unknown) =>
  api.apiGet.mockImplementation((path: string) =>
    Promise.resolve(path === 'conquest/news' ? news : { cloud: null }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  document.documentElement.classList.add('reduce-motion');
  useConquestStore.setState({ game: null, record: null });
});

describe('beginning with the real news', () => {
  it('gives a guest who picks them the news everybody can read', async () => {
    answerWith(TODAY);
    mount(null);
    await pickNews();
    expect(flashpointsOf(await begin())).toMatchObject([{ ...TODAY.topics[0], real: true }]);
    expect(api.apiSend).not.toHaveBeenCalled();
  });

  it('gives an account the news of its ticket, which the server judges it with', async () => {
    answerWith(TODAY);
    api.apiSend.mockResolvedValue({ ticketId: 'ticket', seed: 5, today: TODAY });
    mount(USER);
    await pickNews();
    const game = await begin();
    expect(api.apiSend).toHaveBeenCalledWith('conquest/start', { news: true });
    expect(game.seed).toBe(5);
    expect(flashpointsOf(game)).toMatchObject([{ ...TODAY.topics[0], real: true }]);
  });

  it('invents the world unless the player picks the news', async () => {
    answerWith(TODAY);
    api.apiSend.mockResolvedValue({ ticketId: 'ticket', seed: 5, today: null });
    mount(USER);
    await waitFor(() => expect(screen.getByRole('option', { name: NEWS })).toBeEnabled());
    expect(origin()).toHaveDisplayValue('Hoy, con un mundo inventado');
    const game = await begin();
    expect(api.apiSend).toHaveBeenCalledWith('conquest/start', { news: false });
    expect(game.world).not.toHaveProperty('today');
  });

  it('lets the player go back to an invented world', async () => {
    answerWith(TODAY);
    mount(null);
    await pickNews();
    pick('free');
    expect((await begin()).world).not.toHaveProperty('today');
  });

  it('offers the news next to the eras to whoever is not a president', async () => {
    answerWith(TODAY);
    mount(null);
    expect(screen.queryByRole('option', { name: /1989/ })).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: 'Un civil' }));
    expect(screen.getByRole('option', { name: /1989/ })).toBeInTheDocument();
    await pickNews();
    expect(origin()).toHaveDisplayValue(NEWS);
  });

  it.each([
    ['the server fails', () => api.apiGet.mockRejectedValue(new TypeError('Failed to fetch'))],
    ['there are none', () => answerWith(null)],
    ['they make no sense', () => answerWith({ day: 'x', topics: [{ kind: 'party' }] })],
  ])('keeps them out of reach when %s, and starts all the same', async (_name, prepare) => {
    prepare();
    mount(null);
    expect(screen.getByRole('option', { name: /todavía no hay/ })).toBeDisabled();
    expect((await begin()).world).not.toHaveProperty('today');
  });
});
