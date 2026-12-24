import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { ConquestState, EventCard } from '@republica/game-engine';

export interface Deal {
  /** Changes with every card dealt. */
  key: string;
  /** Which of the turn's cards is on the table, from 1. */
  step: number;
  total: number;
}

/** The card on the table and its place among the turn's cards; null when there is nothing left to answer. */
export function currentDeal(game: ConquestState, nationalCard: EventCard | null): Deal | null {
  const { log, turn, pendingEvent, isOver, world } = game;
  const worldCards = world?.cards.map(({ id, cell }) => `${id}-${cell}`) ?? [];
  const open = [...worldCards, pendingEvent?.cardId, nationalCard?.id].filter((id) => id !== undefined);
  if (isOver || !open.length) return null;
  // A province's card enters the log when it is dealt, not when it is answered.
  const dealt = log.filter((entry) => entry.kind === 'event' && entry.turn === turn).length;
  const answered = pendingEvent ? Math.max(0, dealt - 1) : dealt;
  return { key: `${turn}-${open[0]}`, step: answered + 1, total: answered + open.length };
}

/** Brings the map and the card into view when one is dealt: the button that ends a turn is further down. */
export function useDealInView(deal: Deal | null): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const key = deal?.key;
  useEffect(() => {
    if (!key) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView?.({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  }, [key]);
  return ref;
}
