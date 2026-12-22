import { useTranslation } from 'react-i18next';
import { runModeOf } from '@republica/game-engine';
import type { RunMode } from '@republica/game-engine';
import { useRunSaveStatus } from '../../stores/classicCloud.js';
import { useGameStore } from '../../stores/gameStore.js';

interface ClassicSaveStatusProps {
  /** The run it talks about; the one on screen by default. */
  mode?: RunMode;
  className?: string;
}

/** Where the run is saved, for accounts only. Screen readers hear the failure, not every turn. */
export function ClassicSaveStatus({ mode, className = '' }: ClassicSaveStatusProps) {
  const { t } = useTranslation();
  const activeMode = useGameStore((s) => (s.runConfig ? runModeOf(s.runConfig) : 'classic'));
  const status = useRunSaveStatus(mode ?? activeMode);
  if (status === 'off') return null;
  const hasFailed = status === 'failed';
  const text = t(`conquest.cloud.${status}`);
  return (
    <p className={`text-sm ${hasFailed ? 'text-crimson-300' : 'text-smoke-400'} ${className}`}>
      {!hasFailed && text}
      <span role="status">{hasFailed && text}</span>
    </p>
  );
}
