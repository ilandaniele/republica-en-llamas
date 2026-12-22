import React, { useId } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { TurnEvent } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { Modal } from '../../components/Modal.js';
import { i18n } from '../../lib/i18n.js';

const EFFECT_UNITS: Partial<Record<keyof TurnEvent['effectsApplied'], string>> = {
  popularityDelta: '%',
  stabilityDelta: '',
  inflationDelta: '%',
  marketConfidenceDelta: '',
  deficitDelta: '',
  foreignReservesDelta: '',
};

function formatEffect(effects: TurnEvent['effectsApplied']): string {
  const parts: string[] = [];
  for (const [key, val] of Object.entries(effects)) {
    const unit = EFFECT_UNITS[key as keyof typeof EFFECT_UNITS];
    if (unit !== undefined && typeof val === 'number' && Math.abs(val) >= 1)
      parts.push(`${i18n.t(`effect.${key}`)} ${val > 0 ? '+' : ''}${Math.round(val)}${unit}`);
  }
  return parts.slice(0, 2).join(', ') || i18n.t('diary.noChanges');
}

function isFatalTurn(event: TurnEvent, fatalTurn: number | null): boolean {
  return event.turn === fatalTurn;
}

interface DiaryEntryProps {
  event: TurnEvent;
  isFatal: boolean;
}

function DiaryEntry({ event, isFatal }: DiaryEntryProps) {
  const { t } = useTranslation();
  const effectStr = formatEffect(event.effectsApplied);
  const hasBadEffect =
    (event.effectsApplied.popularityDelta ?? 0) < -10 ||
    (event.effectsApplied.stabilityDelta ?? 0) < -10 ||
    (event.effectsApplied.inflationDelta ?? 0) > 10;

  return (
    <div
      className={`flex gap-3 border-b border-navy-700/50 py-2 text-xs ${
        isFatal ? 'rounded border-crimson-800 bg-crimson-900/20 px-2' : ''
      }`}
    >
      <span className={`shrink-0 font-mono ${isFatal ? 'font-bold text-crimson-400' : 'text-smoke-600'}`}>
        T{event.turn}
      </span>
      <div className="flex-1">
        <div className={`font-mono ${hasBadEffect ? 'text-gold-400' : 'text-smoke-300'}`}>
          {effectStr}
          {isFatal && (
            <span className="ml-2 text-xs font-bold text-crimson-400">{t('diary.fatalDecision')}</span>
          )}
        </div>
        {event.crisisTriggered && (
          <div className="mt-0.5 font-mono text-xs text-crimson-400">{t('diary.crisisTriggered')}</div>
        )}
        {event.crisisResolved && (
          <div className="mt-0.5 font-mono text-xs text-emerald-400">{t('diary.crisisResolved')}</div>
        )}
      </div>
    </div>
  );
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function DecisionDiary({ isOpen, onClose }: Props) {
  const { t } = useTranslation();
  const gameState = useGameStore((s) => s.gameState);
  const titleId = useId();

  if (!gameState) return null;

  const history = gameState.history;
  // Find the fatal turn (biggest negative impact)
  const fatalTurn = history.reduce<number | null>((worst, event) => {
    const impact =
      -(event.effectsApplied.popularityDelta ?? 0) +
      -(event.effectsApplied.stabilityDelta ?? 0) +
      (event.effectsApplied.inflationDelta ?? 0);
    const prevImpact =
      worst !== null
        ? (() => {
            const prev = history.find((e) => e.turn === worst);
            if (!prev) return 0;
            return (
              -(prev.effectsApplied.popularityDelta ?? 0) +
              -(prev.effectsApplied.stabilityDelta ?? 0) +
              (prev.effectsApplied.inflationDelta ?? 0)
            );
          })()
        : 0;
    if (impact > prevImpact) return event.turn;
    return worst;
  }, null);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-navy-900/70"
            onClick={onClose}
          />
          <Modal
            aria-labelledby={titleId}
            onEscape={onClose}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 top-0 z-50 flex w-80 flex-col overflow-hidden border-r border-navy-600 bg-navy-900"
          >
            <div className="flex items-center justify-between border-b border-navy-600 p-4">
              <h2 id={titleId} className="font-serif text-base font-bold text-gold-400">
                <span aria-hidden="true">📋 </span>
                {t('diary.title')}
              </h2>
              <button
                onClick={onClose}
                aria-label={t('diary.close')}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center font-mono text-sm text-smoke-300 hover:text-smoke-100"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            <div className="p-3">
              <p className="font-mono text-xs uppercase tracking-widest text-smoke-500">
                {t('diary.currentTurn', { turn: gameState.turn })}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {history.length === 0 ? (
                <p className="mt-4 font-mono text-xs italic text-smoke-600">{t('diary.empty')}</p>
              ) : (
                <div>
                  {[...history].reverse().map((event) => (
                    <DiaryEntry
                      key={`${event.turn}-${event.cardId}`}
                      event={event}
                      isFatal={isFatalTurn(event, fatalTurn)}
                    />
                  ))}
                </div>
              )}
            </div>
          </Modal>
        </>
      )}
    </AnimatePresence>
  );
}
