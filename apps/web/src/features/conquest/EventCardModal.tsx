import { useTranslation } from 'react-i18next';
import { canChooseEventOption, getConquestCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Modal } from '../../components/Modal.js';
import { useConquestStore } from './conquestStore.js';
import { effectChips, errorText, provinceName } from './labels.js';

const CHOICES = [0, 1] as const;

/** The turn's event: what happened, and two answers with their visible costs. */
export function EventCardModal({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const act = useConquestStore((s) => s.act);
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
      >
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
            {CHOICES.map((choice) => {
              const allowed = canChooseEventOption(game, choice);
              return (
                <button
                  key={choice}
                  type="button"
                  className="conquest-choice"
                  disabled={!allowed}
                  onClick={() => act({ type: 'resolve_event', choice })}
                >
                  <span className="conquest-choice-label">
                    {t(`${key}.${choice === 0 ? 'a' : 'b'}`, values)}
                  </span>
                  <span className="conquest-choice-effects">
                    {effectChips(t, card.choices[choice]).join(' · ')}
                    {!allowed && ` · ${errorText(t, 'needs_funds', game)}`}
                  </span>
                </button>
              );
            })}
          </fieldset>
        )}
      </Modal>
    </div>
  );
}
