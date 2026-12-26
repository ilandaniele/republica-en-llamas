import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { CharacterGroup } from '@republica/game-engine';
import { prefetchOnIntent } from '../../app/routes.js';

/** Starts the game with the kind of character chosen, alone or with friends. */
export function StoryStart({ group, hasStory }: { group: CharacterGroup; hasStory: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <>
      {hasStory && <p className="home-note">{t('home.storyWaiting')}</p>}
      <div className="home-play-row">
        {!hasStory && (
          <button
            type="button"
            className="play-button"
            onClick={() => navigate('/conquista', { state: { group } })}
            {...prefetchOnIntent('conquest')}
          >
            {t('home.play')}
          </button>
        )}
        <button
          type="button"
          className="play-button"
          data-tone="secondary"
          onClick={() => navigate('/conquista/online')}
          {...prefetchOnIntent('conquestOnline')}
        >
          {t('home.playOnline')}
        </button>
      </div>
    </>
  );
}
