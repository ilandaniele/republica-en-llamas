import React, { useId } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { CONGRESS_ACTION_POINTS } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { Modal } from '../../components/Modal.js';

const TUTORIAL_STEPS = [
  {
    title: 'Bienvenido a República en Llamas',
    body: 'Sos el presidente. Cada turno recibirás una situación crítica y deberás tomar una decisión que afectará el destino de la nación.',
    target: null,
  },
  {
    title: 'Panel de Variables',
    body: 'A la izquierda verás el estado de la república: popularidad, estabilidad social, inflación y más. Mantené el equilibrio.',
    target: 'variables',
  },
  {
    title: 'Cartas de Evento',
    body: 'En el centro aparece el evento del turno. Leé la situación con cuidado antes de decidir. Las consecuencias son reales.',
    target: 'card',
  },
  {
    title: 'Congreso',
    body: `Cada tanto una ley se vota en el Congreso. Si es tuya, antes de votar tenés ${CONGRESS_ACTION_POINTS} acciones para sumar votos: llamar al bloque radical, ofrecer partidas, hablar por cadena nacional o negociar con gobernadores. También podés firmar un DNU, si el tema lo permite, o retirar el proyecto.`,
    target: 'congress',
  },
  {
    title: 'Crisis',
    body: 'Cuando los indicadores colapsan se desatan crisis, que se resuelven mejorando esos números. Ojo con el juicio político: si no lo frenás a tiempo, perdés el cargo. Las demás no terminan la partida solas, pero traen cartas más duras y te complican los votos.',
    target: 'crisis',
  },
];

export function TutorialOverlay() {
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
            <div
              style={{ fontFamily: 'var(--font-readable)', fontSize: '14px' }}
              className="mb-3 uppercase text-gold-400"
            >
              TUTORIAL {tutorialStep + 1}/{TUTORIAL_STEPS.length}
            </div>
            <h2
              id={titleId}
              style={{ fontFamily: 'var(--font-readable)', fontSize: '14px', lineHeight: '1.8' }}
              className="mb-3 text-smoke-100"
            >
              {step.title}
            </h2>
            <p
              style={{ fontFamily: 'var(--font-readable)', fontSize: '18px' }}
              className="mb-6 leading-relaxed text-smoke-300"
            >
              {step.body}
            </p>
          </m.div>
        </AnimatePresence>
        <div className="flex items-center justify-between">
          <div className="flex gap-1" aria-hidden="true">
            {TUTORIAL_STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full ${i <= tutorialStep ? 'bg-gold-400' : 'bg-navy-600'}`}
              />
            ))}
          </div>
          <button
            onClick={isLast ? completeTutorial : completeTutorialStep}
            className="pixel-border-gold bg-gold-500 px-6 py-2 font-bold text-navy-900 transition-colors hover:bg-gold-400"
            style={{ fontFamily: 'var(--font-readable)', fontSize: '14px' }}
          >
            {isLast ? 'COMENZAR' : 'SIGUIENTE ▶'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
