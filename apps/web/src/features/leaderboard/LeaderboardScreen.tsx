import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { m } from 'framer-motion';
import type { ConquestStart } from '@republica/game-engine';
import { ClassicBoard } from './ClassicBoard.js';
import { ConquestBoard } from './ConquestBoard.js';
import { FilterButtons } from './FilterButtons.js';

type Mode = 'classic' | 'conquest';

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode: Mode = params.get('mode') === 'conquest' ? 'conquest' : 'classic';
  const start: ConquestStart = params.get('start') === 'president' ? 'president' : 'civilian';
  const show = (next: { mode?: Mode; start?: ConquestStart }) =>
    setParams(next.mode === 'classic' ? {} : { mode: 'conquest', ...next }, { replace: true });

  return (
    <div className="ui-screen mx-auto min-h-screen max-w-3xl p-6">
      <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-gold-400">{t('leaderboard.title')}</h1>
            <p className="mt-1 font-mono text-sm text-smoke-500">{t('leaderboard.subtitle')}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="font-mono text-sm text-smoke-400 hover:text-smoke-200"
          >
            ← {t('common.back')}
          </button>
        </div>
        <FilterButtons
          label={t('leaderboard.mode')}
          options={[
            { id: 'classic', label: t('leaderboard.mode.classic') },
            { id: 'conquest', label: t('leaderboard.mode.conquest') },
          ]}
          value={mode}
          onChange={(next) => show({ mode: next })}
        />
        {mode === 'conquest' ? (
          <ConquestBoard start={start} onStart={(next) => show({ start: next })} />
        ) : (
          <ClassicBoard />
        )}
      </m.div>
    </div>
  );
}
