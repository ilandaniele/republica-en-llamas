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
  const [main, ...quick] = HOME_MODES.map(({ id }) => id);
  const entry = (id: HomeMode) => (
    <button type="button" className="home-mode" aria-pressed={mode === id} onClick={() => onChange(id)}>
      {t(`home.mode.${id}.name`)}
    </button>
  );
  return (
    <div className="home-menu">
      <ContinueRuns runs={runs} />
      <nav aria-label={t('home.modes')} className="home-games">
        <div className="home-main-mode">{entry(main!)}</div>
        <h2>{t('home.quick')}</h2>
        <ul className="home-modes">
          {quick.map((id) => (
            <li key={id}>{entry(id)}</li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
