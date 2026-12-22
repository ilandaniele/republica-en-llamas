import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';

interface SessionResult {
  data: { user: { id: string; email: string; name: string; isAnonymous?: boolean } } | null;
  isPending: boolean;
  error?: Error | null;
  refetch?: () => Promise<void>;
}

const signedIn: SessionResult = {
  data: { user: { id: 'u1', email: 'u1@example.test', name: 'u1', isAnonymous: false } },
  isPending: false,
};
const useSession = vi.hoisted(() => vi.fn<() => SessionResult>());

vi.mock('../../lib/api.js', () => ({ isOfflineMode: false }));
vi.mock('../../lib/auth.js', () => ({
  authClient: { useSession },
  saveUsername: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}));

const { AuthProvider } = await import('../AuthProvider.js');
const { useAuth } = await import('../../hooks/useAuth.js');

function UserId() {
  const { user, loading } = useAuth();
  return <span>{loading ? 'loading' : (user?.id ?? 'signed out')}</span>;
}

function Entitlements() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ['entitlements', user?.id],
    queryFn: () => Promise.resolve(['full_access']),
    enabled: !!user,
  });
  return <span>{data?.join() ?? 'locked'}</span>;
}

function tree(client: QueryClient) {
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <UserId />
        <UserId />
        <UserId />
      </AuthProvider>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useSession.mockReturnValue(signedIn);
});
afterEach(cleanup);

describe('AuthProvider', () => {
  it('shares one session subscription across all useAuth consumers', () => {
    render(tree(new QueryClient()));
    expect(screen.getAllByText('u1')).toHaveLength(3);
    expect(useSession).toHaveBeenCalledTimes(1);
  });

  it('checks the session again after a failed check', () => {
    vi.useFakeTimers();
    const refetch = vi.fn(() => Promise.resolve());
    useSession.mockReturnValue({ data: null, isPending: false, error: new Error('429'), refetch });
    const view = render(tree(new QueryClient()));
    expect(refetch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(11_000);
    expect(refetch).toHaveBeenCalledTimes(1);
    view.unmount();
    vi.advanceTimersByTime(60_000);
    expect(refetch).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('treats anonymous guest sessions as signed out', () => {
    useSession.mockReturnValue({
      data: { user: { id: 'guest', email: 'guest@example.test', name: '', isAnonymous: true } },
      isPending: false,
    });
    render(tree(new QueryClient()));
    expect(screen.getAllByText('signed out')).toHaveLength(3);
  });

  it('removes private cached data on logout while keeping the public ranking', () => {
    const client = new QueryClient();
    const view = render(tree(client));
    for (const root of ['entitlements', 'profile-username', 'recent-runs', 'run-history', 'leaderboard'])
      client.setQueryData([root, 'u1'], ['private']);
    useSession.mockReturnValue({ data: null, isPending: false });
    view.rerender(tree(client));
    for (const root of ['entitlements', 'profile-username', 'recent-runs', 'run-history'])
      expect(client.getQueryData([root, 'u1'])).toBeUndefined();
    expect(client.getQueryData(['leaderboard', 'u1'])).toEqual(['private']);
    client.clear();
  });

  it('delivers what the first screen asked for when the session arrives', async () => {
    const client = new QueryClient();
    const screenTree = () => (
      <QueryClientProvider client={client}>
        <AuthProvider>
          <Entitlements />
        </AuthProvider>
      </QueryClientProvider>
    );
    useSession.mockReturnValue({ data: null, isPending: true });
    const view = render(screenTree());
    useSession.mockReturnValue(signedIn);
    view.rerender(screenTree());
    expect(await screen.findByText('full_access')).toBeTruthy();
    client.clear();
  });

  it('removes the private data of the previous account when another one signs in', () => {
    const client = new QueryClient();
    const view = render(tree(client));
    client.setQueryData(['entitlements', 'u1'], ['full_access']);
    useSession.mockReturnValue({
      data: { user: { id: 'u2', email: 'u2@example.test', name: 'u2', isAnonymous: false } },
      isPending: false,
    });
    view.rerender(tree(client));
    expect(client.getQueryData(['entitlements', 'u1'])).toBeUndefined();
    client.clear();
  });

  it('keeps the signed-in user and private data when a session check fails', () => {
    const client = new QueryClient();
    const view = render(tree(client));
    client.setQueryData(['entitlements', 'u1'], ['full_access']);
    useSession.mockReturnValue({ data: null, isPending: false, error: new Error('Too Many Requests') });
    view.rerender(tree(client));
    expect(screen.getAllByText('u1')).toHaveLength(3);
    expect(client.getQueryData(['entitlements', 'u1'])).toEqual(['full_access']);
    client.clear();
  });
});
