import { create } from 'zustand';

interface OfferedGames {
  /** The player came in without a game of this account at hand: the ones it keeps are offered. */
  isOffered: boolean;
}

export const useOfferedGames = create<OfferedGames>(() => ({ isOffered: false }));

export const offerGames = (isOffered: boolean) => useOfferedGames.setState({ isOffered });
