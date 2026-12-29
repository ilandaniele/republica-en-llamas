import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { CharacterGroup } from '@republica/game-engine';
import { prefetchOnIntent } from '../../app/routes.js';
import { useAuth } from '../../hooks/useAuth.js';
import { ONLINE_PATH, PLAY_PATH } from '../../lib/paths.js';

/** Starts the game with the kind of character chosen, alone or with friends. */
export function StoryStart({ group, hasStory }: { group: CharacterGroup; hasStory: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <>
      {hasStory && <p className="home-note">{t(user ? 'home.storyKept' : 'home.storyWaiting')}</p>}
      <div className="home-play-row">
        <button
          type="button"
          className="play-button"
          onClick={() => navigate(PLAY_PATH, { state: { group, fresh: hasStory } })}
          {...prefetchOnIntent('conquest')}
        >
          {t(hasStory ? 'conquest.play.options.newGame' : 'home.play')}
        </button>
        <button
          type="button"
          className="play-button"
          data-tone="secondary"
          onClick={() => navigate(ONLINE_PATH)}
          {...prefetchOnIntent('conquestOnline')}
        >
          {t('home.playOnline')}
        </button>
      </div>
    </>
  );
}
