import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { canChooseEventOption, getConquestCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { EventIllustration } from '../../components/illustrations/EventIllustration.js';
import { CardFrame } from './CardFrame.js';
import { cardScene } from './cardScenes.js';
import { useConquestStore } from './conquestStore.js';
import { IllustratedCard } from './IllustratedCard.js';
import { cardPlaces, effectChips, errorText, eventChoiceLabel } from './labels.js';

const EVENT_CHOICES = [0, 1] as const;
const CHOICE_COLORS = ['choice-orange', 'choice-blue'] as const;
type EventChoice = (typeof EVENT_CHOICES)[number];

interface EventCardDialogProps {
  /** A state whose `pendingEvent` is the card to show. */
  game: ConquestState;
  onChoose: (choice: EventChoice) => void;
  chosen?: EventChoice | null;
  onEscape?: () => void;
  docked?: boolean;
  /** Shown above the title, e.g. which turn it opens. */
  header?: ReactNode;
  footer?: ReactNode;
}

/** An illustrated event card: what happened, and two answers with their visible costs. */
export function EventCardDialog({
  game,
  onChoose,
  chosen = null,
  onEscape,
  docked = false,
  header,
  footer,
}: EventCardDialogProps) {
  const { t } = useTranslation();
  const pending = game.pendingEvent!;
  const card = getConquestCard(pending.cardId);
  const values = cardPlaces(t, pending.province);
  const key = `conquest.card.${pending.cardId}`;
  const { scene, category } = cardScene(pending.cardId);
  return (
    <CardFrame
      docked={docked}
      className="event-card conquest-event"
      aria-labelledby="conquest-event-title"
      aria-describedby="conquest-event-body"
      {...(onEscape && { onEscape })}
    >
      {header}
      <IllustratedCard
        category={category}
        titleId="conquest-event-title"
        title={t(`${key}.title`, values)}
        illustration={<EventIllustration eventCategory={category} scene={scene} />}
      >
        <p id="conquest-event-body" className="event-description">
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
                  className={`pixel-choice-card conquest-event-choice ${CHOICE_COLORS[choice]}`}
                  disabled={!allowed}
                  aria-pressed={chosen === null ? undefined : chosen === choice}
                  onClick={() => onChoose(choice)}
                >
                  <span className="choice-description">{eventChoiceLabel(t, game, choice)}</span>
                  <span className="conquest-event-effects">
                    {effectChips(t, card.choices[choice]).join(' · ')}
                    {!allowed && ` · ${errorText(t, 'needs_funds', game)}`}
                  </span>
                </button>
              );
            })}
          </fieldset>
        )}
        {footer}
      </IllustratedCard>
    </CardFrame>
  );
}

/** The solo turn's event, answered through the local game store. */
export function EventCardModal({
  game,
  docked,
  header,
}: Pick<EventCardDialogProps, 'game' | 'header'> & { docked: boolean }) {
  const act = useConquestStore((s) => s.act);
  return (
    <EventCardDialog
      game={game}
      docked={docked}
      header={header}
      onChoose={(choice) => act({ type: 'resolve_event', choice })}
    />
  );
}
