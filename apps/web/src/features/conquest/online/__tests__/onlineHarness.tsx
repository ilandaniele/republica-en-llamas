import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import type { ConquestPublicRoom } from '@republica/game-engine';
import OnlineScreen from '../OnlineScreen.js';
import { CODE } from './roomFixtures.js';

/** The public list refreshes on its own, so it answers apart from the requests each test counts. */
export const publicList = vi.fn(async (): Promise<Response> => new Response('[]'));

export function listRooms(...rooms: Partial<ConquestPublicRoom>[]) {
  const room = { code: CODE, host: 'Ana', scenarioId: null, warMode: false, players: 1, maxPlayers: 4 };
  const body = JSON.stringify(rooms.map((entry) => ({ ...room, openedAgo: 0, ...entry })));
  publicList.mockImplementation(async () => new Response(body));
}

/** Sends every request but the public list to the test's own mock. */
export function stubFetch(fetchMock: typeof fetch) {
  listRooms();
  vi.stubGlobal('fetch', (url: string, init: RequestInit) =>
    url === '/api/conquest/rooms' && init.method === 'GET' ? publicList() : fetchMock(url, init),
  );
}

export function mountOnline(path = '/conquista/online') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <OnlineScreen />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
