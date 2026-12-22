import { useTranslation } from 'react-i18next';
import { CARD_REGISTRY } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { EventIllustration } from '../../components/illustrations/EventIllustration.js';
import { cardScene } from './cardScenes.js';
import { cardPlaces, provinceName } from './labels.js';
import type { Translate } from './labels.js';

interface SettledCard {
  id: string;
  title: string;
  place: string;
  category: string;
  scene?: string;
}

function provinceCards(t: Translate, { log, turn }: ConquestState): SettledCard[] {
  return log.flatMap((entry) => {
    if (entry.kind !== 'event' || entry.turn !== turn) return [];
    const { cardId, province } = entry;
    return {
      id: cardId,
      title: t(`conquest.card.${cardId}.title`, cardPlaces(t, province)),
      place: provinceName(province),
      ...cardScene(cardId),
    };
  });
}

function nationalCards(t: Translate, { presidency }: ConquestState): SettledCard[] {
  const decided = presidency && !presidency.cardId ? presidency.game.history.at(-1) : undefined;
  const card = decided && CARD_REGISTRY.get(decided.cardId);
  if (!card) return [];
  return [
    { id: card.id, title: t(card.titleKey), place: t('conquest.settled.nation'), category: card.category },
  ];
}

/** The turn's cards once answered, so they stay in sight, and when the next one comes. */
export function SettledCards({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const cards = [...provinceCards(t, game), ...nationalCards(t, game)];
  return (
    <section className="conquest-panel" aria-labelledby="conquest-settled-title">
      <h2 id="conquest-settled-title" className="conquest-panel-heading">
        {t('conquest.settled.title')}
      </h2>
      {cards.length > 0 && (
        <ul className="conquest-settled">
          {cards.map(({ id, title, place, category, scene }) => (
            <li key={id}>
              <div className="conquest-settled-art">
                <EventIllustration eventCategory={category} eventId={id} {...(scene && { scene })} />
              </div>
              <p>
                <strong>{title}</strong>
                {place}
              </p>
            </li>
          ))}
        </ul>
      )}
      {!game.isOver && <p className="conquest-muted">{t('conquest.settled.next')}</p>}
    </section>
  );
}
