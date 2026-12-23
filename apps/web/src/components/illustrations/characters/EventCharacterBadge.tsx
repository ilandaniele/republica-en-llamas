import { useTranslation } from 'react-i18next';
import type { EventCard } from '@republica/game-engine';
import { useGameImage } from '../../../hooks/useGameImage.js';
import { CharacterPortrait } from './CharacterPortrait.js';
import { getEventCharacter } from './eventCharacters.js';

export function EventCharacterBadge({
  card,
  panic = false,
}: {
  card: Pick<EventCard, 'id' | 'characterId'>;
  panic?: boolean;
}) {
  const { t } = useTranslation();
  const characterId = getEventCharacter(card);
  const imageUrl = useGameImage(characterId ? `char_${characterId}_${panic ? 'panic' : 'normal'}` : '');
  if (!characterId || !imageUrl) return null;
  return (
    <div className="pointer-events-none absolute bottom-2 left-2 z-10 flex items-end gap-2">
      <div className="overflow-hidden rounded-lg bg-navy-900 shadow-lg">
        <CharacterPortrait characterId={characterId} size={64} panic={panic} />
      </div>
      <span className="rounded-md bg-navy-900/90 px-3 py-1 text-sm font-semibold text-white">
        {t(`character.${characterId}`)}
      </span>
    </div>
  );
}
