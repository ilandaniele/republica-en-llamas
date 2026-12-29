import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { prefetchOnIntent } from '../../app/routes.js';
import type { ResumableRun } from '../../hooks/useResumableRuns.js';
import { useSavedGames } from '../../hooks/useSavedGames.js';
import { PLAY_PATH } from '../../lib/paths.js';
import type { SavedStory } from '../../lib/savedStory.js';
import { ContinueRuns } from './ContinueRuns.js';
import { SHORT_GAMES, STORY_ROLES, modeTexts, roleGroup } from './homeModes.js';
import type { HomeMode } from './homeModes.js';

interface Props {
  mode: HomeMode;
  onChange: (mode: HomeMode) => void;
  runs: ResumableRun[];
  story: SavedStory | null;
}

export function ModeMenu({ mode, onChange, runs, story }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: games = [] } = useSavedGames();
  const others = games.filter(({ id }) => id !== story?.id).length;
  const [startsOpen] = useState(() => roleGroup(mode) === null);
  const entries = (modes: object, className: string) => (
    <ul className={className}>
      {(Object.keys(modes) as HomeMode[]).map((id) => (
        <li key={id}>
          <button type="button" className="home-mode" aria-pressed={mode === id} onClick={() => onChange(id)}>
            {t(modeTexts(id).name)}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="home-menu">
      {story && (
        <button
          type="button"
          className="play-button"
          onClick={() => navigate(PLAY_PATH)}
          {...prefetchOnIntent('conquest')}
        >
          {t('home.continue.story', { turn: story.turn })}
        </button>
      )}
      {others > 0 && (
        <button
          type="button"
          className="play-button"
          data-tone="secondary"
          onClick={() => navigate(PLAY_PATH, { state: { games: true } })}
          {...prefetchOnIntent('conquest')}
        >
          {t('home.games', { count: others + (story ? 1 : 0) })}
        </button>
      )}
      <ContinueRuns runs={runs} />
      <nav aria-label={t('home.modes')} className="home-games">
        <h2>{t('conquest.character.title')}</h2>
        {entries(STORY_ROLES, 'home-roles')}
        <details className="home-short" open={startsOpen}>
          <summary>{t('home.quick')}</summary>
          {entries(SHORT_GAMES, 'home-modes')}
        </details>
      </nav>
    </div>
  );
}
