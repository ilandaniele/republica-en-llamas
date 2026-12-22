import { useEffect } from 'react';
import { useAuth } from './useAuth.js';

/** Keeps a cloud save connected while there is a signed-in account; guests never connect. */
export function useCloudConnection(connect: (userId: string) => () => void): void {
  const { user } = useAuth();
  const userId = user?.id;
  useEffect(() => (userId ? connect(userId) : undefined), [connect, userId]);
}
