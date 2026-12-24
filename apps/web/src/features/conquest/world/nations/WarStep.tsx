import { useId } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState, WorldAction } from '@republica/game-engine';
import { useConfirmStep } from '../../useConfirmStep.js';
import { OrderButton } from '../OrderButton.js';

/** A move that starts a war: the first press asks, in place, and the second one does it. */
export function WarStep({
  game,
  action,
  name,
  children,
}: {
  game: ConquestState;
  action: WorldAction;
  name: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const { confirming, trigger, cancel, toggle, close } = useConfirmStep();
  const questionId = useId();
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="conquest-button"
        data-tone="war"
        aria-expanded={confirming}
        onClick={toggle}
      >
        <span>{children}</span>
      </button>
      {confirming && (
        <div className="conquest-confirm" role="group" aria-labelledby={questionId}>
          <p id={questionId}>{t('conquest.world.nations.warQuestion', { nation: name })}</p>
          <OrderButton game={game} action={action} tone="primary">
            {t('conquest.world.nations.warConfirm')}
          </OrderButton>
          <button ref={cancel} type="button" className="conquest-button" onClick={close}>
            {t('conquest.world.nations.warCancel')}
          </button>
        </div>
      )}
    </>
  );
}
