import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { m } from 'framer-motion';
import type { ConquestStart } from '@republica/game-engine';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { ClassicBoard } from './ClassicBoard.js';
import { ConquestBoard } from './ConquestBoard.js';
import { FilterButtons } from './FilterButtons.js';
import { ScreenHeader } from '../../components/ScreenHeader.js';
import { OnlineBoard } from './OnlineBoard.js';

const MODES = ['classic', 'conquest', 'online'] as const;
type Mode = (typeof MODES)[number];

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const mode = MODES.find((option) => option === params.get('mode')) ?? 'classic';
  const start: ConquestStart = params.get('start') === 'president' ? 'president' : 'civilian';
  const show = (next: { mode?: Mode; start?: ConquestStart }) =>
    setParams(next.mode === 'classic' ? {} : { mode: 'conquest', ...next }, { replace: true });

  return (
    <div className="ui-screen mx-auto min-h-screen max-w-3xl p-6">
      <SceneBackdrop scene="balcon" quiet />
      <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <ScreenHeader title={t('leaderboard.title')} subtitle={t('leaderboard.subtitle')} />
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
