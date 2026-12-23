import { useId, useMemo, useRef } from 'react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  canonicalPresident,
  isLowerOffice,
  PRESIDENT_LABELS,
  replayRun,
  runModeOf,
} from '@republica/game-engine';
import type { ClassicSave, GameState } from '@republica/game-engine';
import { formatDateTime, formatNumber } from '../../lib/locale.js';
import { resolveClassicConflict } from '../../stores/classicCloud.js';
import type { RunConflict } from '../../stores/classicCloud.js';
import { useGameStore } from '../../stores/gameStore.js';
import { Modal } from '../Modal.js';

function replaySave({ config, decisions }: ClassicSave): GameState | null {
  try {
    return replayRun(config, decisions);
  } catch {
    return null;
  }
}

interface RunOptionProps {
  title: string;
  save: ClassicSave;
  savedAt?: string;
  onChoose: () => void;
}

function RunOption({ title, save, savedAt, onChoose }: RunOptionProps) {
  const { t } = useTranslation();
  const state = useMemo(() => replaySave(save), [save]);
  const summary = state
    ? t('conquest.conflict.summary', {
        name: PRESIDENT_LABELS[canonicalPresident(state.presidentId) ?? 'milei'],
        turn: state.turn,
        office: t(`career.office.${isLowerOffice(state) ? state.career!.office : 'president'}`),
        score: formatNumber(state.score),
      })
    : t('runSave.conflict.unplayable');
  return (
    <button
      type="button"
      disabled={!state}
      onClick={onChoose}
      className="flex min-h-[56px] w-full flex-col gap-1 rounded-lg border border-celeste-dark bg-navy-900 px-4 py-3 text-left transition-[transform,border-color] duration-150 ease-out hover:border-gold-400 active:scale-[0.97] disabled:border-navy-500 motion-reduce:transform-none"
    >
      <strong className="text-lg leading-snug text-smoke-100">{title}</strong>
      <span className="text-base tabular-nums leading-snug text-celeste-light">{summary}</span>
      {savedAt && (
        <span className="text-sm text-smoke-400">
          {t('conquest.conflict.savedAt', { date: formatDateTime(savedAt) })}
        </span>
      )}
    </button>
  );
}

/** Two different runs of a mode, one save: the player decides which one goes on. */
export function RunConflictDialog({ mode, conflict: { local, cloud } }: RunConflict) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const titleId = useId();
  const bodyId = useId();
  // It can open in the middle of a turn: a key already on its way must not choose for the player.
  const titleRef = useRef<HTMLHeadingElement>(null);

  const keepCloud = () => {
    resolveClassicConflict(mode, 'cloud');
    const { runConfig } = useGameStore.getState();
    if (runConfig && runModeOf(runConfig) === mode) navigate('/game');
  };

  return (
    <Modal
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      initialFocusRef={titleRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[60] flex items-end justify-center overscroll-contain bg-navy-900/80 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:items-center"
    >
      <m.div
        initial={{ scale: 0.97, y: 8 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="max-h-full w-full max-w-lg space-y-4 overflow-y-auto overscroll-contain rounded-lg border border-gold-600 bg-navy-800 p-5 shadow-2xl"
      >
        <h2
          id={titleId}
          ref={titleRef}
          tabIndex={-1}
          className="text-balance text-2xl font-bold leading-tight text-gold-400 outline-none"
        >
          {t('conquest.conflict.title')}
        </h2>
        <p id={bodyId} className="text-base text-smoke-200">
          {t('conquest.conflict.body')}
        </p>
        <div className="space-y-3">
          <RunOption
            title={t('conquest.conflict.local')}
            save={local}
            onChoose={() => resolveClassicConflict(mode, 'local')}
          />
          <RunOption
            title={t('conquest.conflict.cloud')}
            save={cloud.save}
            savedAt={cloud.updatedAt}
            onChoose={keepCloud}
          />
        </div>
      </m.div>
    </Modal>
  );
}
