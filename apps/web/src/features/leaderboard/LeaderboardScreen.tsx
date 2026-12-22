import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { m } from 'framer-motion';
import type { ConquestStart } from '@republica/game-engine';
import { ClassicBoard } from './ClassicBoard.js';
import { ConquestBoard } from './ConquestBoard.js';
import { FilterButtons } from './FilterButtons.js';
import { OnlineBoard } from './OnlineBoard.js';

const MODES = ['classic', 'conquest', 'online'] as const;
type Mode = (typeof MODES)[number];

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = MODES.find((option) => option === params.get('mode')) ?? 'classic';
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
          options={MODES.map((id) => ({ id, label: t(`leaderboard.mode.${id}`) }))}
          value={mode}
          onChange={(next) => show({ mode: next })}
        />
        {mode === 'classic' && <ClassicBoard />}
        {mode === 'conquest' && <ConquestBoard start={start} onStart={(next) => show({ start: next })} />}
        {mode === 'online' && <OnlineBoard />}
      </m.div>
    </div>
  );
}
