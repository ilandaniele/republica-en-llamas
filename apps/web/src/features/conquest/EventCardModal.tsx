import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { canChooseEventOption, canPassEvent, eventCost, getConquestCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { EventIllustration } from '../../components/illustrations/EventIllustration.js';
import { AnswerBudget } from './AnswerBudget.js';
import { CardFrame } from './CardFrame.js';
import { cardScene } from './cardScenes.js';
import { useConquestStore } from './conquestStore.js';
import { IllustratedCard } from './IllustratedCard.js';
import { EffectChips } from './EffectChips.js';
import { cardPlaces, effectMarks, errorText, eventChoiceLabel, costMark } from './labels.js';

const EVENT_CHOICES = [0, 1] as const;
const CHOICE_COLORS = ['choice-orange', 'choice-blue'] as const;
type EventChoice = (typeof EVENT_CHOICES)[number];

interface EventCardDialogProps {
  /** A state whose `pendingEvent` is the card to show. */
  game: ConquestState;
  onChoose: (choice: EventChoice) => void;
  /** Leaves the card unanswered, where the rules allow it. */
  onPass?: () => void;
  chosen?: EventChoice | null;
  onEscape?: () => void;
  /** Shown above the title, e.g. which turn it opens. */
  header?: ReactNode;
  footer?: ReactNode;
}

/** An illustrated event card: what happened, and two answers with their visible costs. */
export function EventCardDialog({
  game,
  onChoose,
  onPass,
  chosen = null,
  onEscape,
  header,
  footer,
}: EventCardDialogProps) {
  const { t } = useTranslation();
  const pending = game.pendingEvent!;
  const card = getConquestCard(pending.cardId);
  const values = cardPlaces(t, pending.province);
  const key = `conquest.card.${pending.cardId}`;
  const { scene, category } = cardScene(pending.cardId);
  const cost = eventCost(game, pending.cardId);
  const isSpent = game.actionPoints < cost;
  return (
    <CardFrame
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
        body={
          <p id="conquest-event-body" className="event-description">
            {t(`${key}.body`, values)}
          </p>
        }
      >
        {game.world && !game.isOver && <AnswerBudget game={game} isForced={!cost} />}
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
                  <EffectChips
                    marks={[...(cost ? [costMark(t, cost)] : []), ...effectMarks(t, card.choices[choice])]}
                  />
                  {!allowed && (
                    <span className="conquest-event-effects">
                      {errorText(t, isSpent ? 'no_action_points' : 'needs_funds', game)}
                    </span>
                  )}
                </button>
              );
            })}
            {onPass && canPassEvent(game) && (
              <button
                type="button"
                className="pixel-choice-card conquest-event-choice choice-pass"
                onClick={onPass}
              >
                <span className="choice-description">{t('conquest.play.answer.pass')}</span>
                <EffectChips marks={[costMark(t, 0)]} />
              </button>
            )}
          </fieldset>
        )}
        {footer}
      </IllustratedCard>
    </CardFrame>
  );
}

/** The solo turn's event, answered through the local game store. */
export function EventCardModal({ game, header }: Pick<EventCardDialogProps, 'game' | 'header'>) {
  const act = useConquestStore((s) => s.act);
  return (
    <EventCardDialog
      game={game}
      header={header}
      onChoose={(choice) => act({ type: 'resolve_event', choice })}
      onPass={() => act({ type: 'pass_event' })}
    />
  );
}
