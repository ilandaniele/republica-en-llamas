import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { EventCard, GameState, PresidentialDecision } from '@republica/game-engine';
import { EventCardComponent } from '../../../components/event-card/EventCardComponent.js';
import { EventIllustration } from '../../../components/illustrations/EventIllustration.js';
import { Modal } from '../../../components/Modal.js';
import { IllustratedCard } from '../IllustratedCard.js';
import { LawSession } from './LawSession.js';

/** Conquest presidents have no classic portrait, so the card shows its own scene and no president strip. */
const NO_PORTRAIT_PRESIDENT = 'conquest';

interface Props {
  card: EventCard;
  game: GameState;
  onDecide: (decision: PresidentialDecision) => void;
  /** Solo: a bill gets a session with its count and a concession, not only a vote. */
  session?: boolean;
  /** Online: the round timer above the card and a way to put it off below. */
  header?: ReactNode;
  footer?: ReactNode;
  onEscape?: () => void;
}

function LawDecision({
  card,
  game,
  onDecide,
}: {
  card: EventCard;
  game: GameState;
  onDecide: (decision: PresidentialDecision) => void;
}) {
  const { t } = useTranslation();
  const canWithdraw = card.law?.initiative !== 'opposition';
  return (
    <div className="event-card">
      <IllustratedCard
        category={card.category}
        titleId="conquest-presidential-title"
        title={t(card.titleKey)}
        illustration={
          <EventIllustration
            eventCategory={card.category}
            eventId={card.id}
            presidentId={NO_PORTRAIT_PRESIDENT}
            gameState={game}
          />
        }
      >
        <p className="event-description">{t(card.bodyKey)}</p>
        <p>{t('conquest.presidency.lawHint')}</p>
        <div className="conquest-dialog-actions">
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => onDecide({ congress: 'vote' })}
          >
            {t('conquest.presidency.sendToCongress')}
          </button>
          {canWithdraw && (
            <button
              type="button"
              className="conquest-button"
              onClick={() => onDecide({ congress: 'withdraw' })}
            >
              {t('conquest.presidency.withdraw')}
            </button>
          )}
        </div>
      </IllustratedCard>
    </div>
  );
}

/** The classic presidential card of this conquest turn. */
export function PresidentialCardModal({
  card,
  game,
  onDecide: decide,
  session = false,
  header,
  footer,
  onEscape,
}: Props) {
  const Law = session ? LawSession : LawDecision;
  const { t } = useTranslation();
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="conquest-backdrop conquest-backdrop-scroll">
      <Modal
        {...(onEscape && { onEscape })}
        className="conquest-presidential"
        {...(card.isLaw
          ? { 'aria-labelledby': 'conquest-presidential-title' }
          : { 'aria-label': t('conquest.presidency.cardLabel') })}
      >
        {header}
        <p className="conquest-presidential-label">{t('conquest.presidency.cardLabel')}</p>
        {card.isLaw ? (
          <Law card={card} game={game} onDecide={decide} />
        ) : (
          <EventCardComponent
            card={card}
            selectedIndex={selected}
            onSelect={(_, index) => setSelected(index)}
            onConfirm={() => selected !== null && decide({ choice: selected })}
            presidentId={NO_PORTRAIT_PRESIDENT}
            gameState={game}
          />
        )}
        {footer}
      </Modal>
    </div>
  );
}
