import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { ScreenHeader } from '../../components/ScreenHeader.js';
import { useAuth } from '../../hooks/useAuth.js';
import { prefetchOnIntent } from '../../app/routes.js';
import { RunList } from './RunList.js';
import { ScenarioAchievements } from './ScenarioAchievements.js';
import { useAchievements } from './useAchievements.js';
import { useRunHistory } from './useRunHistory.js';
import './history.css';

function SignedOutHistory() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div className="history-notice">
      <p>{t('history.signIn')}</p>
      <button className="play-button" onClick={() => navigate('/login')} {...prefetchOnIntent('login')}>
        {t('auth.login')}
      </button>
      <button className="play-button" data-tone="secondary" onClick={() => navigate('/register')}>
        {t('auth.register')}
      </button>
    </div>
  );
}

function SignedInHistory({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: runs, isLoading, isError, refetch } = useRunHistory(userId);
  const { data: achievements } = useAchievements(userId);

  return (
    <>
      {isLoading && <p role="status">{t('history.loading')}</p>}
      {isError && (
        <div className="history-notice">
          <p role="alert">{t('history.failed')}</p>
          <button className="play-button" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      )}
      {runs?.length === 0 && (
        <div className="history-notice">
          <p>{t('history.empty')}</p>
          <button className="play-button" onClick={() => navigate('/')}>
            {t('history.start')}
          </button>
        </div>
      )}
      {!!runs?.length && <RunList runs={runs} />}
      {achievements && <ScenarioAchievements achievements={achievements} />}
    </>
  );
}

export default function HistoryScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  return (
    <div className="history">
      <SceneBackdrop scene="balcon" quiet />
      <ScreenHeader title={t('history.title')} {...(user && { subtitle: t('history.subtitle') })} />
      {user ? <SignedInHistory userId={user.id} /> : <SignedOutHistory />}
    </div>
  );
}
