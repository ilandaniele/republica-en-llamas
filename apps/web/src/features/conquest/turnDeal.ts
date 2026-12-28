import { useEffect, useRef } from 'react';
import { isWorldCardId } from '@republica/game-engine';
import type { ConquestState, EventCard } from '@republica/game-engine';

export interface Deal {
  /** Changes with every card dealt. */
  key: string;
  /** Which of the turn's cards is on the table, from 1. */
  step: number;
  total: number;
}

/** How many of the turn's cards already have an answer. */
export function answeredCards({ log, turn, pendingEvent, presidency, world }: ConquestState): number {
  // A province's card enters the log when it is dealt, not when it is answered.
  const provincial = log.filter((entry) => entry.kind === 'event' && entry.turn === turn).length;
  const onTable = new Set(world?.cards.map(({ id }) => id));
  const worldly = Object.entries(world?.dealt ?? {}).filter(
    ([id, dealtOn]) => dealtOn === turn && isWorldCardId(id) && !onTable.has(id),
  ).length;
  const national = presidency && !presidency.cardId && presidency.game.history.length ? 1 : 0;
  return Math.max(0, provincial - (pendingEvent ? 1 : 0)) + worldly + national;
}

/** The card on the table and its place among the turn's cards; null when there is nothing left to answer. */
export function currentDeal(game: ConquestState, nationalCard: EventCard | null): Deal | null {
  const { turn, pendingEvent, isOver, world } = game;
  const worldCards = world?.cards.map(({ id, cell }) => `${id}-${cell}`) ?? [];
  const open = [...worldCards, pendingEvent?.cardId, nationalCard?.id].filter((id) => id !== undefined);
  if (isOver || !open.length) return null;
  const answered = answeredCards(game);
  return { key: `${turn}-${open[0]}`, step: answered + 1, total: answered + open.length };
}

/** A new turn starts at the top of the page: the figures, the map and then its card. */
export function useTopOnNewTurn(turn: number) {
  const seen = useRef(turn);
  useEffect(() => {
    if (seen.current === turn) return;
    seen.current = turn;
    window.scrollTo({ top: 0 });
  }, [turn]);
}
