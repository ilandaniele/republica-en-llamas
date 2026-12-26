import { useState } from 'react';
import { useGameStore } from '../stores/gameStore.js';
import { useAuth } from './useAuth.js';

/** Signs out; `logout` answers whether it worked, and `hasFailed` stays on until the next try. */
export function useLogout() {
  const { signOut } = useAuth();
  const setUserId = useGameStore((s) => s.setUserId);
  const [hasFailed, setHasFailed] = useState(false);
  const logout = async (): Promise<boolean> => {
    setHasFailed(false);
    const isOut = await signOut().then(
      ({ error }) => !error,
      () => false,
    );
    setHasFailed(!isOut);
    if (isOut) setUserId(null);
    return isOut;
  };
  return { logout, hasFailed };
}
