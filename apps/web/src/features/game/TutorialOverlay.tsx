import React, { useId } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { CONGRESS_ACTION_POINTS } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { Modal } from '../../components/Modal.js';

const TUTORIAL_STEPS = ['welcome', 'variables', 'card', 'congress', 'crisis'];

export function TutorialOverlay() {
  const { t } = useTranslation();
  const tutorialComplete = useGameStore((s) => s.tutorialComplete);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const completeTutorialStep = useGameStore((s) => s.completeTutorialStep);
  const completeTutorial = useGameStore((s) => s.completeTutorial);
  const titleId = useId();

  if (tutorialComplete) return null;

  const step = TUTORIAL_STEPS[tutorialStep];
  if (!step) return null;

  const isLast = tutorialStep === TUTORIAL_STEPS.length - 1;

  return (
    <Modal
      aria-labelledby={titleId}
      onEscape={completeTutorial}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && completeTutorialStep()}
    >
      <div className="pixel-border glow-celeste mx-4 max-w-md bg-navy-800 p-8 shadow-2xl">
        <AnimatePresence mode="wait">
          <m.div
            key={tutorialStep}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <h2 id={titleId} className="mb-3 text-[28px] leading-[1.1] text-smoke-100">
              {t(`tutorial.${step}.title`)}
            </h2>
            <p className="mb-7 text-lg leading-relaxed text-smoke-200">
              {t(`tutorial.${step}.body`, { actions: CONGRESS_ACTION_POINTS })}
            </p>
          </m.div>
        </AnimatePresence>
        <div className="flex items-center justify-between">
          <p className="text-base tabular-nums text-smoke-400">
            {t('tutorial.progress', { step: tutorialStep + 1, total: TUTORIAL_STEPS.length })}
          </p>
          <button onClick={isLast ? completeTutorial : completeTutorialStep} className="play-button">
            {t(isLast ? 'tutorial.start' : 'tutorial.next')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
