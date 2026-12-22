import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ClassicSaveStatus } from '../../components/classic-cloud/ClassicSaveStatus.js';
import type { ResumableRun } from '../../hooks/useResumableRuns.js';
import { useGameStore } from '../../stores/gameStore.js';

/** One button per run in progress: a presidency and a career can wait at the same time. */
export function ContinueRuns({ runs }: { runs: ResumableRun[] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const resumeRun = useGameStore((s) => s.resumeRun);
  return runs.map(({ mode, turn }) => (
    <div key={mode} className="home-continue">
      <button
        type="button"
        className="play-button"
        onClick={() => {
          if (resumeRun(mode)) navigate('/game');
        }}
      >
        {t(`home.continue.${mode}`, { turn })}
      </button>
      <ClassicSaveStatus mode={mode} className="text-center" />
    </div>
  ));
}
