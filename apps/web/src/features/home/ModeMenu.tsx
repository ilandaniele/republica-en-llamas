import { useTranslation } from 'react-i18next';
import { useGameStore } from '../../stores/gameStore.js';
import { ClassicSaveStatus } from '../../components/classic-cloud/ClassicSaveStatus.js';
import { HOME_MODES } from './homeModes.js';
import type { HomeMode } from './homeModes.js';

interface Props {
  mode: HomeMode;
  onChange: (mode: HomeMode) => void;
  onContinue: () => void;
}

export function ModeMenu({ mode, onChange, onContinue }: Props) {
  const { t } = useTranslation();
  const runTurn = useGameStore((s) => (s.gameState && !s.gameState.isGameOver ? s.gameState.turn : null));
  return (
    <div className="home-menu">
      {runTurn !== null && (
        <div className="home-continue">
          <button type="button" className="play-button" onClick={onContinue}>
            {t('home.continue', { turn: runTurn })}
          </button>
          <ClassicSaveStatus className="text-center" />
        </div>
      )}
      <nav aria-label={t('home.modes')}>
        <ul className="home-modes">
          {HOME_MODES.map(({ id }) => (
            <li key={id}>
              <button
                type="button"
                className="home-mode"
                aria-pressed={mode === id}
                onClick={() => onChange(id)}
              >
                {t(`home.mode.${id}.name`)}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
