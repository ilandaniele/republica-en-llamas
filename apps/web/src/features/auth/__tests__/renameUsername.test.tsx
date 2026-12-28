import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../../lib/i18n.js';

const mocks = vi.hoisted(() => ({ updateUsername: vi.fn(async () => ({ error: null })) }));
vi.mock('../../../lib/api.js', async (original) => ({
  ...(await original<object>()),
  apiGet: () => new Promise(() => {}),
}));
vi.mock('../../../hooks/useAuth.js', () => ({
  useAuth: () => ({
    user: { id: 'u1', email: 'ana@example.test', name: 'Ana' },
    loading: false,
    updateUsername: mocks.updateUsername,
  }),
}));

import ProfileScreen from '../ProfileScreen.js';

const RANKING = ['leaderboard', 'all'];

function rename(username: string) {
  const client = new QueryClient();
  client.setQueryData(RANKING, [{ username: 'Ana' }]);
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ProfileScreen />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Editar nombre de usuario' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Nombre de usuario' }), {
    target: { value: username },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  return client;
}

describe('changing the username', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('says which characters a name can have before asking the server', async () => {
    rename('bad name !!');
    expect(await screen.findByText(/letras/)).toBeTruthy();
    expect(mocks.updateUsername).not.toHaveBeenCalled();
  });

  it('forgets the ranking that still shows the old name', async () => {
    const client = rename('Ana_2');
    await vi.waitFor(() => expect(mocks.updateUsername).toHaveBeenCalledWith('Ana_2'));
    await vi.waitFor(() => expect(client.getQueryData(RANKING)).toBeUndefined());
  });
});
