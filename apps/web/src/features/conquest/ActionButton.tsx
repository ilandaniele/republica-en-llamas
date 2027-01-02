import { useId } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../components/Icon.js';
import type { IconName } from '../../components/Icon.js';
import { effortOf } from '@republica/game-engine';
import type { ConquestAction, ConquestMatchError, ConquestState } from '@republica/game-engine';
import { EffectChips } from './EffectChips.js';
import { effectMarks, errorText } from './labels.js';
import { useConquestPlay } from './conquestPlay.js';

const QUIET_ERRORS: ReadonlySet<string> = new Set<ConquestMatchError>([
  'no_action_points',
  'too_many_actions',
  'event_pending',
  'game_over',
]);

interface ActionButtonProps {
  game: ConquestState;
  action: ConquestAction;
  children: ReactNode;
  cost?: number;
  tone?: 'default' | 'war';
  icon?: IconName | undefined;
  onDone?: () => void;
}

/** Applies one engine action; when the engine refuses it, the button is disabled and says why. */
export function ActionButton({
  game,
  action,
  children,
  cost,
  tone = 'default',
  icon,
  onDone,
}: ActionButtonProps) {
  const { t } = useTranslation();
  const { act, errorOf } = useConquestPlay();
  const reasonId = useId();
  const error = errorOf(game, action);
  const showReason = error && !QUIET_ERRORS.has(error);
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
        {icon && <Icon name={icon} />}
        <span>
          {children}
          <EffectChips marks={effectMarks(t, { energy: -effortOf(game, action) })} />
        </span>
        {cost !== undefined && (
          <span className="conquest-button-cost">{t('conquest.action.cost', { cost })}</span>
        )}
      </button>
      {showReason && error && (
        <p id={reasonId} className="conquest-action-reason">
          {errorText(t, error, game, action.type === 'run_for_office' ? action.office : undefined)}
        </p>
      )}
    </div>
  );
}
