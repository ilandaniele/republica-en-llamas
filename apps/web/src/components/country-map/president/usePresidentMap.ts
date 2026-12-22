import { useEffect, useMemo, useState } from 'react';
import { presidentMap } from '@republica/game-engine';
import type { ConquestState, GameState } from '@republica/game-engine';
import { EFFECT_MS, resolvedSpotlight } from '../map/eventSpotlight.js';
import type { EventSpotlight } from '../map/eventSpotlight.js';

export interface PresidentMapProps {
  state: GameState;
  /** The card on the table; its province is marked on the map. */
  cardId?: string;
  /** Something covers the map, so whatever changed waits until it can be seen. */
  covered?: boolean;
}

interface PresidentMapView {
  map: ConquestState;
  /** What the last decision changed, for as long as the map shows it. */
  answer: EventSpotlight | null;
}

const withoutCard = (map: ConquestState): ConquestState => ({ ...map, pendingEvent: null });

/**
 * The classic game deals the next card at once, so the map waits: it holds still while the turn report covers
 * it, then shows for a moment what the decision changed, and only then points at the next card.
 */
export function usePresidentMap({ state, cardId, covered = false }: PresidentMapProps): PresidentMapView {
  const next = useMemo(() => presidentMap(state, cardId), [state, cardId]);
  const [shown, setShown] = useState(next);
  const [answer, setAnswer] = useState<EventSpotlight | null>(null);

  if (!covered && shown !== next) {
    setShown(next);
    setAnswer(resolvedSpotlight(shown, withoutCard(next)));
  }

  useEffect(() => {
    if (!answer) return;
    const timer = setTimeout(() => setAnswer(null), EFFECT_MS);
    return () => clearTimeout(timer);
  }, [answer]);

  const map = useMemo(() => (answer ? withoutCard(shown) : shown), [answer, shown]);
  return { map, answer };
}
