import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ConquestEventChoice, ConquestState } from '@republica/game-engine';
import { MAP_PROVINCES } from '../palette.js';

/** How long the map shows what a card changed once it is answered. */
export const EFFECT_MS = 2800;
/** How long the marks take to fade out; the same as in eventHighlight.css. */
export const EXIT_MS = 150;
/** Room around the province so its neighbours, and the capital's callout, stay in view (map units). */
const FRAME_MARGIN = 40;

export type SpotlightTone = 'pending' | 'good' | 'bad';

/** The province the current card is about, and what changed there once the card is resolved. */
export interface EventSpotlight {
  province: string;
  tone: SpotlightTone;
  changes: Pick<ConquestEventChoice, 'unrest' | 'support'>;
  /** It is over and its marks are fading out. */
  leaving?: boolean;
}

export const SPOTLIGHT_COLORS: Record<SpotlightTone, string> = {
  pending: '#ff9a3d',
  good: '#8be0a8',
  bad: '#ff8a73',
};

/** The spotlight's colour for `eventHighlight.css`. */
export function spotlightStyle(tone: SpotlightTone): CSSProperties {
  return { '--cq-event': SPOTLIGHT_COLORS[tone] } as CSSProperties;
}

/** What a card did to its province between two states; null while it is pending or when nothing changed. */
export function resolvedSpotlight(before: ConquestState, after: ConquestState): EventSpotlight | null {
  const event = before.pendingEvent;
  const stillPending = after.pendingEvent?.cardId === event?.cardId && after.turn === before.turn;
  if (!event || stillPending || after.seed !== before.seed) return null;
  const was = before.provinces[event.province]!;
  const now = after.provinces[event.province]!;
  const party = after.player.party;
  const unrest = Math.round(now.unrest - was.unrest);
  const support = party ? Math.round(now.support[party] - was.support[party]) : 0;
  if (!unrest && !support) return null;
  return {
    province: event.province,
    tone: support - unrest >= 0 ? 'good' : 'bad',
    changes: { unrest, support },
  };
}

/** The spotlight, and for `EXIT_MS` after it ends the last one, leaving. */
function useExit(current: EventSpotlight | null): EventSpotlight | null {
  const [last, setLast] = useState(current);
  if (current && current !== last) setLast(current);

  useEffect(() => {
    if (current || !last) return;
    const timer = setTimeout(() => setLast(null), EXIT_MS);
    return () => clearTimeout(timer);
  }, [current, last]);

  return useMemo(() => current ?? (last && { ...last, leaving: true }), [current, last]);
}

/** The pending card's province, then for a moment what its answer changed there, then null. */
export function useEventSpotlight(game: ConquestState): EventSpotlight | null {
  const [seen, setSeen] = useState(game);
  const [effect, setEffect] = useState<EventSpotlight | null>(null);
  if (seen !== game) {
    setSeen(game);
    const resolved = resolvedSpotlight(seen, game);
    if (resolved) setEffect(resolved);
  }

  useEffect(() => {
    if (!effect) return;
    const timer = setTimeout(() => setEffect(null), EFFECT_MS);
    return () => clearTimeout(timer);
  }, [effect]);

  const pending = game.isOver ? undefined : game.pendingEvent?.province;
  return useExit(
    useMemo(
      () => (pending ? { province: pending, tone: 'pending', changes: {} } : effect),
      [pending, effect],
    ),
  );
}

/** Bounding box that frames a province with its surroundings. */
export function spotlightBox(id: string): [number, number, number, number] {
  const [x, y, width, height] = MAP_PROVINCES.get(id)!.bbox;
  return [x - FRAME_MARGIN, y - FRAME_MARGIN, width + 2 * FRAME_MARGIN, height + 2 * FRAME_MARGIN];
}
