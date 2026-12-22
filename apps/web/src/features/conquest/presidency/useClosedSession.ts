import { useState } from 'react';
import type { EventCard, GameState, LawDecision } from '@republica/game-engine';
import { browserStorage } from '../../../lib/browserStorage.js';

const STORAGE_NAME = 'conquest.closed-session.v1';

function readDecision(session: string): LawDecision | null {
  try {
    const saved = JSON.parse(browserStorage.getItem(STORAGE_NAME) ?? 'null');
    return saved?.session === session ? saved.decision : null;
  } catch {
    return null;
  }
}

/** What was decided in this session of Congress; kept across reloads, so a lost vote cannot be repeated. */
export function useClosedSession({ seed, turn }: GameState, { id }: EventCard) {
  const session = `${seed}:${turn}:${id}`;
  const [decision, setDecision] = useState(() => readDecision(session));
  const close = (next: LawDecision) => {
    browserStorage.setItem(STORAGE_NAME, JSON.stringify({ session, decision: next }));
    setDecision(next);
  };
  return { decision, close, forget: () => browserStorage.removeItem(STORAGE_NAME) };
}
