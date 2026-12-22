import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { isDecreeAllowed, lawSession } from '@republica/game-engine';
import type { EventCard, GameState, LawDecision } from '@republica/game-engine';
import { useConfirmStep } from '../useConfirmStep.js';
import { OutcomeEffects } from './OutcomeEffects.js';

const DECREE: LawDecision = { congress: 'decree' };

interface Props {
  card: EventCard;
  game: GameState;
  onSign: (decision: LawDecision) => void;
}

/** Signs the bill as a decree. The first press only opens a step that says what it changes and costs. */
export function DecreeAction({ card, game, onSign }: Props) {
  const { t } = useTranslation();
  const { confirming, trigger, cancel, toggle, close } = useConfirmStep();
  const titleId = useId();
  const reasonId = useId();
  const isAllowed = isDecreeAllowed(card);
  return (
    <div className="conquest-action">
      <button
        ref={trigger}
        type="button"
        className="conquest-button"
        data-tone="war"
        disabled={!isAllowed}
        {...(isAllowed ? { 'aria-expanded': confirming } : { 'aria-describedby': reasonId })}
        onClick={toggle}
      >
        {t('conquest.law.decree.open')}
      </button>
      {!isAllowed && (
        <p id={reasonId} className="conquest-action-reason">
          {t('congress.dnu.forbidden')}
        </p>
      )}
      {confirming && (
        <div className="conquest-confirm" role="group" aria-labelledby={titleId}>
          <h3 id={titleId} className="conquest-panel-heading">
            {t('conquest.law.decree.title')}
          </h3>
          <p>{t('conquest.law.decree.hint')}</p>
          <OutcomeEffects card={card} outcome={lawSession(game, card, DECREE)!} />
          <p className="conquest-muted">
            {t('conquest.law.decree.signed', { signed: game.political.emergencyDecreesUsed })}
          </p>
          <button ref={cancel} type="button" className="conquest-button" onClick={close}>
            {t('conquest.law.decree.cancel')}
          </button>
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => onSign(DECREE)}
          >
            {t('conquest.law.decree.confirm')}
          </button>
        </div>
      )}
    </div>
  );
}
