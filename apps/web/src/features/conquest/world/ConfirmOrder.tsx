import { useId } from 'react';
import type { ReactNode } from 'react';
import { worldActionError } from '@republica/game-engine';
import type { ConquestState, WorldAction } from '@republica/game-engine';
import { useConfirmStep } from '../useConfirmStep.js';
import { OrderButton } from './OrderButton.js';

/** An order with no way back: the first press asks, in place, and the second one gives it. */
export function ConfirmOrder({
  game,
  action,
  question,
  confirm,
  cancel: cancelText,
  children,
}: {
  game: ConquestState;
  action: WorldAction;
  question: string;
  confirm: string;
  cancel: string;
  children: ReactNode;
}) {
  const { confirming, trigger, cancel, toggle, close } = useConfirmStep();
  const questionId = useId();
  if (worldActionError(game, action))
    return (
      <OrderButton game={game} action={action} tone="war">
        {children}
      </OrderButton>
    );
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
          <p id={questionId}>{question}</p>
          <OrderButton game={game} action={action} tone="primary">
            {confirm}
          </OrderButton>
          <button ref={cancel} type="button" className="conquest-button" onClick={close}>
            {cancelText}
          </button>
        </div>
      )}
    </>
  );
}
