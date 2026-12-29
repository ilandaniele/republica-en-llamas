import { useId } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { worldActionError } from '@republica/game-engine';
import type { ConquestState, WorldAction, WorldError } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import type { IconName } from '../../../components/Icon.js';
import { useConquestStore } from '../conquestStore.js';
import { worldErrorText } from './worldLabels.js';

/** Obvious from the rest of the screen: the button is just off. */
const QUIET_ERRORS: ReadonlySet<WorldError> = new Set(['card_pending', 'game_over']);

/** Gives one order in the living world; when it cannot be given, the button is off and says why. */
export function OrderButton({
  game,
  action,
  children,
  cost,
  tone = 'default',
  icon,
  onDone,
}: {
  game: ConquestState;
  action: WorldAction;
  children: ReactNode;
  /** Price in funds, shown at the end of the button. */
  cost?: number | undefined;
  tone?: 'default' | 'primary' | 'war';
  icon?: IconName | undefined;
  onDone?: () => void;
}) {
  const { t } = useTranslation();
  const command = useConquestStore((s) => s.command);
  const reasonId = useId();
  const error = worldActionError(game, action);
  const reason = error && !QUIET_ERRORS.has(error) ? worldErrorText(t, error) : null;
  return (
    <div className="conquest-action">
      <button
        type="button"
        className="conquest-button"
        data-tone={tone}
        disabled={!!error}
        aria-describedby={reason ? reasonId : undefined}
        onClick={() => {
          command(action);
          onDone?.();
        }}
      >
        {icon && <Icon name={icon} />}
        <span>{children}</span>
        {!!cost && <span className="conquest-button-cost">{t('conquest.action.cost', { cost })}</span>}
      </button>
      {reason && (
        <p id={reasonId} className="conquest-action-reason">
          {reason}
        </p>
      )}
    </div>
  );
}
