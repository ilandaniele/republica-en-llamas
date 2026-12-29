import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { prefetchOnIntent, prefetchRoutesWhenIdle } from '../../app/routes.js';
import { AccessibilitySettings } from '../../components/AccessibilitySettings.js';
import { LanguageSelector } from '../../components/LanguageSelector.js';
import { OfflineBanner } from '../../components/OfflineBanner.js';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { SiteFooter } from '../../components/SiteFooter.js';
import { UserMenu } from '../../components/UserMenu.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePrefetchLeaderboard } from '../../hooks/useLeaderboard.js';
import { useResumableRuns } from '../../hooks/useResumableRuns.js';
import { isOfflineMode } from '../../lib/api.js';
import { useGameStore } from '../../stores/gameStore.js';
import { savedStoryTurn } from '../../lib/savedStory.js';
import { sceneOf } from './homeModes.js';
import type { HomeMode } from './homeModes.js';
import { ModeMenu } from './ModeMenu.js';
import { ModePanel } from './ModePanel.js';
import './home.css';

export default function HomeScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const prefetchLeaderboard = usePrefetchLeaderboard();
  useEffect(() => prefetchRoutesWhenIdle(['presidentSelect', 'game']), []);
  const saveRecoveryKey = useGameStore((s) => s.saveRecoveryKey);
  const [mode, setMode] = useState<HomeMode>(() =>
    useGameStore.getState().careerStart ? 'career' : 'story.president',
  );
  const { user } = useAuth();
  const runs = useResumableRuns();
  const [storyTurn] = useState(savedStoryTurn);

  return (
    <div className="home">
      <SceneBackdrop scene={sceneOf(mode)} />
      <OfflineBanner />
      <header className="home-header">
        <div className="home-account">
          <LanguageSelector />
          <UserMenu />
        </div>
      </header>
      <h1 className="home-title">
        <span>República</span> <span>en Llamas</span>
      </h1>
      {saveRecoveryKey && (
        <p role="status" className="home-notice">
          {t(saveRecoveryKey)}
        </p>
      )}
      <div className="home-board" data-mode={mode}>
        <ModeMenu mode={mode} onChange={setMode} runs={runs} storyTurn={storyTurn} />
        <ModePanel mode={mode} runs={runs} hasStory={storyTurn !== null} />
      </div>
      {!user && !isOfflineMode && (
        <p className="home-note home-guest">
          {t('home.guestNote')}{' '}
          <button type="button" onClick={() => navigate('/register')} {...prefetchOnIntent('register')}>
            {t('auth.createAccount')}
          </button>
        </p>
      )}
      <div className="home-foot">
        <button
          type="button"
          onClick={() => navigate('/leaderboard')}
          onMouseEnter={prefetchLeaderboard}
          onFocus={prefetchLeaderboard}
        >
          {t('leaderboard.title')}
        </button>
        <AccessibilitySettings />
        <SiteFooter />
      </div>
    </div>
  );
}
