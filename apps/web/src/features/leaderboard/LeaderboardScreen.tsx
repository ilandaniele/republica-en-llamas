import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { m } from 'framer-motion';
import type { CharacterGroup, ConquestStart } from '@republica/game-engine';
import { SceneBackdrop } from '../../components/scene/SceneBackdrop.js';
import { ClassicBoard } from './ClassicBoard.js';
import { ConquestBoard } from './ConquestBoard.js';
import { FilterButtons } from './FilterButtons.js';
import { STORY_GROUPS } from '../../hooks/useConquestLeaderboard.js';
import { ScreenHeader } from '../../components/ScreenHeader.js';
import { OnlineBoard } from './OnlineBoard.js';
import { StoryBoard } from './StoryBoard.js';

const MODES = ['classic', 'conquest', 'forty', 'online'] as const;
type Mode = (typeof MODES)[number];

interface View {
  mode: Mode;
  start?: ConquestStart;
  group?: CharacterGroup;
}

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const mode = MODES.find((option) => option === params.get('mode')) ?? 'classic';
  const start: ConquestStart = params.get('start') === 'president' ? 'president' : 'civilian';
  const group = STORY_GROUPS.find((option) => option === params.get('group')) ?? 'civilian';
  const show = (view: View) => setParams(view.mode === 'classic' ? {} : { ...view }, { replace: true });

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
        {mode === 'conquest' && <StoryBoard group={group} onGroup={(next) => show({ mode, group: next })} />}
        {mode === 'forty' && <ConquestBoard start={start} onStart={(next) => show({ mode, start: next })} />}
        {mode === 'online' && <OnlineBoard />}
      </m.div>
    </div>
  );
}
