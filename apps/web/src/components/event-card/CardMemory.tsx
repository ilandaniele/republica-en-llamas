import { useTranslation } from 'react-i18next';
import { recollect } from '@republica/game-engine';
import type { EventCard, GameState } from '@republica/game-engine';

/** On a continuation, what the player answered before and how it weighs now. */
export function CardMemory({ card, game }: { card: EventCard; game: GameState }) {
  const { t } = useTranslation();
  const memory = recollect(game, card);
  if (!memory) return null;
  return (
    <div className="event-memory">
      <p>{t('card.memory.answer', { choice: t(memory.choiceKey) })}</p>
      {memory.mood && <p>{t(`card.memory.${memory.mood}`)}</p>}
      {memory.isHeavier && <p>{t('card.memory.heavier')}</p>}
    </div>
  );
}
