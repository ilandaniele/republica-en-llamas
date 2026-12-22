import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { lastTurnOfRun } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { PixelPortrait } from '../../../components/illustrations/PixelPortrait.js';
import type { PortraitId, PortraitMood } from '../../../components/illustrations/PixelPortrait.js';
import { StatStrip } from './StatStrip.js';
import { formatNumber } from '../../../lib/locale.js';
import './gameHud.css';

interface GameHeaderProps {
  gameState: GameState;
  presidentId: string;
  presidentMood: PortraitMood;
  isCrisisExpress: boolean;
  crisisTimeLeft: number | null;
  onOpenDiary: () => void;
}

function CrisisTimer({ timeLeft, label }: { timeLeft: number; label: string }) {
  const { t } = useTranslation();
  return (
    <div
      role="timer"
      aria-label={t('game.secondsLeft', { timer: label, seconds: timeLeft })}
      className={`pixel-border flex flex-col items-center px-3 py-1 font-mono ${
        timeLeft <= 10
          ? 'animate-[shake_0.3s_ease-in-out_infinite] bg-crimson-900/70 text-crimson-300'
          : 'bg-navy-800 text-smoke-300'
      }`}
    >
      <p className="text-sm" aria-hidden="true">
        {label === 'Crisis Express' ? '⚡ EXPRESS' : '🔥 CRISIS'}
      </p>
      <p className="text-lg font-bold leading-none" aria-hidden="true">
        {timeLeft}s
      </p>
    </div>
  );
}

export function GameHeader({
  gameState,
  presidentId,
  presidentMood,
  isCrisisExpress,
  crisisTimeLeft,
  onOpenDiary,
}: GameHeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <m.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="game-hud mb-4">
      <div className="game-hud-row">
        <div className="game-hud-portrait">
          <PixelPortrait id={presidentId as PortraitId} mood={presidentMood} px={48} />
        </div>
        <dl className="game-hud-facts">
          <div>
            <dt>{t('game.turn')}</dt>
            <dd>
              {gameState.turn}/{lastTurnOfRun(gameState, isCrisisExpress)}
            </dd>
          </div>
          {gameState.currentMonth != null && gameState.currentYear != null && (
            <div>
              <dt>{t(`month.${gameState.currentMonth}`)}</dt>
              <dd>{gameState.currentYear}</dd>
            </div>
          )}
          <div>
            <dt>{t('game.score')}</dt>
            <dd>{formatNumber(gameState.score)}</dd>
          </div>
          <div className="game-hud-difficulty">
            <dt>{t('difficulty.label')}</dt>
            <dd>{t(`difficulty.${gameState.difficulty}.label`)}</dd>
          </div>
        </dl>
        {crisisTimeLeft !== null && (
          <CrisisTimer timeLeft={crisisTimeLeft} label={isCrisisExpress ? 'Crisis Express' : 'Crisis'} />
        )}
        <div className="game-hud-actions">
          <button type="button" onClick={onOpenDiary} title={t('diary.title')}>
            {t('diary.open')}
          </button>
          <button type="button" onClick={() => navigate('/')}>
            {t('game.exit')}
          </button>
        </div>
      </div>
      <h1 className="sr-only">República en Llamas</h1>
      <div className="mt-3 max-lg:hidden">
        <StatStrip gameState={gameState} />
      </div>
    </m.header>
  );
}
