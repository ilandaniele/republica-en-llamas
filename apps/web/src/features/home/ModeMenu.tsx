import { useTranslation } from 'react-i18next';
import type { ResumableRun } from '../../hooks/useResumableRuns.js';
import { ContinueRuns } from './ContinueRuns.js';
import { HOME_MODES } from './homeModes.js';
import type { HomeMode } from './homeModes.js';

interface Props {
  mode: HomeMode;
  onChange: (mode: HomeMode) => void;
  runs: ResumableRun[];
}

export function ModeMenu({ mode, onChange, runs }: Props) {
  const { t } = useTranslation();
  return (
    <div className="home-menu">
      <ContinueRuns runs={runs} />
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
