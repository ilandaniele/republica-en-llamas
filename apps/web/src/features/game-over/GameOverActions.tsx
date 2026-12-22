import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '../../stores/gameStore.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSaveRun } from './useSaveRun.js';
import { prefetchOnIntent } from '../../app/routes.js';
import { ApiError } from '../../lib/api.js';
import './gameOver.css';

function saveButtonKey(isSaving: boolean, isSaved: boolean) {
  if (isSaving) return 'gameOverAction.saving';
  return isSaved ? 'gameOverAction.saved' : 'gameOverAction.save';
}

function saveErrorKey(error: Error) {
  return error instanceof ApiError && error.status === 429 ? 'runSave.saveRateLimited' : 'runSave.saveFailed';
}

export function GameOverActions() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const resetGame = useGameStore((s) => s.resetGame);
  const runConfig = useGameStore((s) => s.runConfig);
  const runTicketId = useGameStore((s) => s.runTicketId);
  const runTicketError = useGameStore((s) => s.runTicketError);
  const decisions = useGameStore((s) => s.decisions);
  const rewindLastDecision = useGameStore((s) => s.rewindLastDecision);
  const isCounterfactual = useGameStore((s) => s.isCounterfactual);
  const { user } = useAuth();
  const { mutate: saveRun, isPending: isSaving, isSuccess: isSaved, error: saveError } = useSaveRun();

  const handleSaveScore = () => {
    if (!runTicketId || !runConfig || isSaving || isSaved) return;
    saveRun({ ticketId: runTicketId, config: runConfig, decisions });
  };

  const handleSignInToSave = () => navigate('/login', { state: { keepRun: true } });

  const handlePlayAgain = () => {
    resetGame();
    navigate('/');
  };

  return (
    <>
      <div className="result-actions">
        <button onClick={handlePlayAgain} className="play-button">
          {t('gameOverAction.playAgain')}
        </button>
        {runTicketId && (
          <button
            onClick={user ? handleSaveScore : handleSignInToSave}
            {...(user ? {} : prefetchOnIntent('login'))}
            disabled={isSaving || isSaved}
            className="play-button"
            data-tone="secondary"
          >
            {t(user ? saveButtonKey(isSaving, isSaved) : 'gameOverAction.signIn')}
          </button>
        )}
        {runConfig && decisions.length > 0 && (
          <button onClick={rewindLastDecision} className="quiet-button">
            {t('gameOverAction.rewind')}
          </button>
        )}
        <button
          onClick={() => navigate('/history')}
          {...prefetchOnIntent('history')}
          className="quiet-button"
        >
          {t('gameOverAction.history')}
        </button>
      </div>
      {isCounterfactual && (
        <p role="status" className="mt-3 text-smoke-300">
          {t('gameOverAction.alternative')}
        </p>
      )}
      {!runTicketId && runTicketError && (
        <p role="status" className="mt-3 text-gold-400">
          {t(`runSave.unsaved.${runTicketError}`)}
        </p>
      )}
      {saveError && (
        <p role="alert" className="mt-3 text-gold-400">
          {t(saveErrorKey(saveError))}
        </p>
      )}
    </>
  );
}
