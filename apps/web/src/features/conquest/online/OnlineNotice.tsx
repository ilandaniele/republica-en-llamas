import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { useOnlineStore } from './onlineStore.js';
import { roomErrorText } from './onlineLabels.js';

/** Last server refusal, in words, plus the connection state while the socket is down. */
export function OnlineNotice({ game = null }: { game?: ConquestState | null }) {
  const { t } = useTranslation();
  const error = useOnlineStore((s) => s.error);
  const connection = useOnlineStore((s) => s.connection);
  const clearError = useOnlineStore((s) => s.clearError);
  const offline = connection === 'connecting' || connection === 'reconnecting';
  return (
    <>
      {offline && (
        <p className="online-connection" role="status" data-state={connection}>
          {t(`conquest.online.connection.${connection}`)}
        </p>
      )}
      {error && (
        <div className="online-error" role="alert">
          <p>{roomErrorText(t, error, game)}</p>
          <button
            type="button"
            className="conquest-icon-button"
            onClick={clearError}
            aria-label={t('conquest.panel.close')}
          >
            <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
