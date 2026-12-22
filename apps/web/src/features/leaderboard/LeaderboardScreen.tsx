import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { m } from 'framer-motion';
import type { ConquestStart } from '@republica/game-engine';
import { ClassicBoard } from './ClassicBoard.js';
import { ConquestBoard } from './ConquestBoard.js';
import { FilterButtons } from './FilterButtons.js';
import { ScreenHeader } from '../../components/ScreenHeader.js';

type Mode = 'classic' | 'conquest';

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const mode: Mode = params.get('mode') === 'conquest' ? 'conquest' : 'classic';
  const start: ConquestStart = params.get('start') === 'president' ? 'president' : 'civilian';
  const show = (next: { mode?: Mode; start?: ConquestStart }) =>
    setParams(next.mode === 'classic' ? {} : { mode: 'conquest', ...next }, { replace: true });

  return (
    <div className="ui-screen mx-auto min-h-screen max-w-3xl p-6">
      <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <ScreenHeader title={t('leaderboard.title')} subtitle={t('leaderboard.subtitle')} />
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
