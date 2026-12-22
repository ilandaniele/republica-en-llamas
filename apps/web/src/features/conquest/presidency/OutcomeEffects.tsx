import { mergeEffects } from '@republica/game-engine';
import type { CongressOutcome, EventCard } from '@republica/game-engine';
import { EffectsList } from '../../../components/congress/EffectsList.js';

/** Everything a session changes: what the law does plus the price paid along the way. */
export function OutcomeEffects({ card, outcome }: { card: EventCard; outcome: CongressOutcome }) {
  const law = card.choices[outcome.choiceIndex]?.effects ?? {};
  return <EffectsList effects={mergeEffects(law, outcome.effects)} />;
}
