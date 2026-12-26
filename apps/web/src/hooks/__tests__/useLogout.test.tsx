import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useGameStore } from '../../stores/gameStore.js';
import { useLogout } from '../useLogout.js';

const signOut = vi.hoisted(() => vi.fn());
vi.mock('../useAuth.js', () => ({ useAuth: () => ({ signOut }) }));

beforeEach(() => useGameStore.setState({ userId: 'ana' }));

it('forgets the player once the session is closed', async () => {
  signOut.mockResolvedValueOnce({ error: null });
  const { result } = renderHook(useLogout);
  await act(async () => expect(await result.current.logout()).toBe(true));
  expect(result.current.hasFailed).toBe(false);
  expect(useGameStore.getState().userId).toBeNull();
});

it.each([
  ['the server refuses', () => signOut.mockResolvedValueOnce({ error: { message: 'Too many requests' } })],
  ['there is no connection', () => signOut.mockRejectedValueOnce(new TypeError('Failed to fetch'))],
])('says so and keeps the player when %s', async (_reason, fail) => {
  fail();
  const { result } = renderHook(useLogout);
  await act(async () => expect(await result.current.logout()).toBe(false));
  expect(result.current.hasFailed).toBe(true);
  expect(useGameStore.getState().userId).toBe('ana');
});
