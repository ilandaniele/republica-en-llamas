import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import { PixelPortrait } from '../../../components/illustrations/PixelPortrait.js';
import type { PortraitId, PortraitMood } from '../../../components/illustrations/PixelPortrait.js';
import { UserMenu } from '../../../components/UserMenu.js';
import { StatStrip } from './StatStrip.js';
import { formatNumber } from '../../../lib/locale.js';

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
    <m.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="mb-4 border-4 border-[#111] bg-[#111]/80 p-3"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="pixel-border h-12 w-12 overflow-hidden">
            <PixelPortrait id={presidentId as PortraitId} mood={presidentMood} px={48} />
          </div>
          <div>
            <h1 className="font-serif text-sm font-bold uppercase leading-relaxed text-gold-400 sm:text-[11px]">
              República en Llamas
            </h1>
            <span className="bg-navy-800 px-2 py-0.5 font-mono text-sm text-smoke-400">
              {t(`difficulty.${gameState.difficulty}.label`)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <UserMenu />
          {/* Diary button */}
          <button
            onClick={onOpenDiary}
            className="flex items-center gap-1 rounded border border-navy-600 bg-navy-800 px-3 py-2 font-mono text-sm text-smoke-400 hover:bg-navy-700"
            title={t('diary.title')}
          >
            {t('diary.open')}
          </button>
          {crisisTimeLeft !== null && (
            <CrisisTimer timeLeft={crisisTimeLeft} label={isCrisisExpress ? 'Crisis Express' : 'Crisis'} />
          )}
          <div className="text-right">
            <p className="font-mono text-sm text-smoke-500">{t('game.turn')}</p>
            <p className="font-mono font-bold text-gold-400">
              {gameState.turn}/{isCrisisExpress ? 15 : 50}
            </p>
          </div>
          {gameState.currentMonth != null && gameState.currentYear != null && (
            <div className="text-right">
              <p className="font-mono text-sm text-smoke-500">{t(`month.${gameState.currentMonth}`)}</p>
              <p className="font-mono font-bold text-celeste">{gameState.currentYear}</p>
            </div>
          )}
          <div className="text-right">
            <p className="font-mono text-sm text-smoke-500">{t('game.score')}</p>
            <p className="font-mono font-bold text-gold-400">{formatNumber(gameState.score)}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="min-h-[44px] min-w-[44px] font-mono text-xs text-smoke-400 hover:text-smoke-200"
          >
            <span aria-hidden="true">← </span>
            {t('game.exit')}
          </button>
        </div>
      </div>
      <StatStrip gameState={gameState} />
    </m.header>
  );
}
