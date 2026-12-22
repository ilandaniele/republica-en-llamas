import { createContext, useContext } from 'react';
import { conquestActionError } from '@republica/game-engine';
import type { ConquestAction, ConquestMatchError, ConquestState } from '@republica/game-engine';
import { useConquestStore } from './conquestStore.js';
import type { TroopOrderControls } from './orders/troopOrder.js';

/** How the action buttons and the map give orders: at once in solo, through the turn's plan online. */
export interface ConquestPlay extends TroopOrderControls {
  act: (action: ConquestAction) => void;
  /** Why an action cannot be taken now, or null. */
  errorOf: (game: ConquestState, action: ConquestAction) => ConquestMatchError | null;
}

const { act, startOrder, updateOrder, giveOrder, cancelOrder } = useConquestStore.getState();

const SOLO_PLAY: ConquestPlay = {
  act,
  startOrder,
  updateOrder,
  giveOrder,
  cancelOrder,
  errorOf: conquestActionError,
};

export const ConquestPlayContext = createContext(SOLO_PLAY);

export const useConquestPlay = () => useContext(ConquestPlayContext);
