import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { canChooseEventOption, getConquestCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Modal } from '../../components/Modal.js';
import { useConquestStore } from './conquestStore.js';
import { effectChips, errorText, eventChoiceLabel, provinceName } from './labels.js';

const EVENT_CHOICES = [0, 1] as const;
type EventChoice = (typeof EVENT_CHOICES)[number];

interface EventCardDialogProps {
  /** A state whose `pendingEvent` is the card to show. */
  game: ConquestState;
  onChoose: (choice: EventChoice) => void;
  chosen?: EventChoice | null;
  onEscape?: () => void;
  /** Shown above the title, e.g. the online turn timer. */
  header?: ReactNode;
  footer?: ReactNode;
}

/** An event card: what happened, and two answers with their visible costs. */
export function EventCardDialog({
  game,
  onChoose,
  chosen = null,
  onEscape,
  header,
  footer,
}: EventCardDialogProps) {
  const { t } = useTranslation();
  const pending = game.pendingEvent!;
  const card = getConquestCard(pending.cardId);
  const values = { province: provinceName(pending.province) };
  const key = `conquest.card.${pending.cardId}`;
  return (
    <div className="conquest-backdrop">
      <Modal
        className="conquest-dialog conquest-event"
        aria-labelledby="conquest-event-title"
        aria-describedby="conquest-event-body"
        {...(onEscape && { onEscape })}
      >
        {header}
        <h2 id="conquest-event-title" className="conquest-dialog-title">
          {t(`${key}.title`, values)}
        </h2>
        <p id="conquest-event-body" className="conquest-event-body">
          {t(`${key}.body`, values)}
        </p>
        {pending.outcome && (
          <p className="conquest-event-outcome" data-outcome={pending.outcome} role="status">
            {t(`conquest.event.${pending.outcome}`)}
          </p>
        )}
        {!game.isOver && (
          <fieldset className="conquest-event-choices">
            <legend className="sr-only">{t('conquest.event.choose')}</legend>
            {EVENT_CHOICES.map((choice) => {
              const allowed = canChooseEventOption(game, choice);
              return (
                <button
                  key={choice}
                  type="button"
                  className="conquest-choice"
                  disabled={!allowed}
                  aria-pressed={chosen === null ? undefined : chosen === choice}
                  onClick={() => onChoose(choice)}
                >
                  <span className="conquest-choice-label">{eventChoiceLabel(t, game, choice)}</span>
                  <span className="conquest-choice-effects">
                    {effectChips(t, card.choices[choice]).join(' · ')}
                    {!allowed && ` · ${errorText(t, 'needs_funds', game)}`}
                  </span>
                </button>
              );
            })}
          </fieldset>
        )}
        {footer}
      </Modal>
    </div>
  );
}

/** The solo turn's event, answered through the local game store. */
export function EventCardModal({ game }: { game: ConquestState }) {
  const act = useConquestStore((s) => s.act);
  return <EventCardDialog game={game} onChoose={(choice) => act({ type: 'resolve_event', choice })} />;
}
