import { useId } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { conquestActionError } from '@republica/game-engine';
import type { ConquestAction, ConquestState } from '@republica/game-engine';
import { useConquestStore } from './conquestStore.js';
import { errorText } from './labels.js';

interface ActionButtonProps {
  game: ConquestState;
  action: ConquestAction;
  children: ReactNode;
  cost?: number;
  tone?: 'default' | 'war';
  onDone?: () => void;
}

/** Applies one engine action; when the engine refuses it, the button is disabled and says why. */
export function ActionButton({ game, action, children, cost, tone = 'default', onDone }: ActionButtonProps) {
  const { t } = useTranslation();
  const act = useConquestStore((s) => s.act);
  const reasonId = useId();
  const error = conquestActionError(game, action);
  const showReason = error && !['no_action_points', 'event_pending', 'game_over'].includes(error);
  return (
    <div className="conquest-action">
      <button
        type="button"
        className="conquest-button"
        data-tone={tone}
        disabled={!!error}
        aria-describedby={showReason ? reasonId : undefined}
        onClick={() => {
          act(action);
          onDone?.();
        }}
      >
        <span>{children}</span>
        {cost !== undefined && (
          <span className="conquest-button-cost">{t('conquest.action.cost', { cost })}</span>
        )}
      </button>
      {showReason && error && (
        <p id={reasonId} className="conquest-action-reason">
          {errorText(t, error, game)}
        </p>
      )}
    </div>
  );
}
