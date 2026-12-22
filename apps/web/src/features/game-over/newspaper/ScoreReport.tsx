import { getBestMomentTurn, getCounterfactualKey, getFatalDecision } from '@republica/game-engine';
import type { GameOverReason, GameState } from '@republica/game-engine';
import type { PersonalBest } from '../../../stores/gameStore.js';
import { getRunMedals } from '../gameOverCopy.js';
import type { Medal } from '../gameOverCopy.js';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../lib/locale.js';

type FatalDecision = ReturnType<typeof getFatalDecision>;

interface ScoreReportProps {
  gameState: GameState;
  reason: GameOverReason;
  isWin: boolean;
  personalBest: PersonalBest | null;
  isCrisisExpress: boolean;
  anibalLine: string;
}

function ScoreRow({
  label,
  value,
  color = 'text-smoke-700',
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-smoke-200 py-1">
      <span className="text-sm text-smoke-500" style={{ fontFamily: 'var(--font-readable)' }}>
        {label}
      </span>
      <span className={`font-bold ${color}`} style={{ fontFamily: 'var(--font-readable)', fontSize: '16px' }}>
        {value}
      </span>
    </div>
  );
}

function ScoreBreakdown({ gameState }: { gameState: GameState }) {
  const { t } = useTranslation();
  const bestMomentTurn = getBestMomentTurn(gameState.history);
  return (
    <>
      <div
        style={{
          fontFamily: 'var(--font-readable)',
          fontSize: '14px',
          color: '#444',
          marginBottom: '8px',
          letterSpacing: '0.1em',
        }}
      >
        {t('report.title')}
      </div>
      <div className="space-y-1">
        <ScoreRow label={t('difficulty.label')} value={t(`difficulty.${gameState.difficulty}.label`)} />
        <ScoreRow
          label={t('report.finalPopularity')}
          value={`${Math.round(gameState.political.popularity)}%`}
          color={gameState.political.popularity < 25 ? 'text-red-700' : 'text-smoke-700'}
        />
        <ScoreRow
          label={t('meter.socialStability')}
          value={`${Math.round(gameState.political.socialStability)}%`}
        />
        <ScoreRow
          label={t('meter.publicDeficit')}
          value={`${Math.round(gameState.economic.publicDeficit)}%`}
        />
        <ScoreRow
          label={t('meter.lawsPassed')}
          value={String(gameState.congress.lawsPassedThisRun)}
          color="text-blue-700"
        />
        <ScoreRow
          label={t('meter.emergencyDecrees')}
          value={String(gameState.political.emergencyDecreesUsed)}
          color={gameState.political.emergencyDecreesUsed > 2 ? 'text-red-700' : 'text-smoke-700'}
        />
        {gameState.debate?.outcome && (
          <ScoreRow
            label={t('debate.title')}
            value={`${t(`debate.outcome.${gameState.debate.outcome}`)} (${gameState.debate.scoreBonus > 0 ? '+' : ''}${gameState.debate.scoreBonus} pts)`}
          />
        )}
        {bestMomentTurn && (
          <ScoreRow
            label={t('report.bestMoment')}
            value={t('game.turnNumber', { turn: bestMomentTurn })}
            color="text-emerald-700"
          />
        )}
      </div>
    </>
  );
}

function FatalDecisionBlock({ fatalDecision }: { fatalDecision: NonNullable<FatalDecision> }) {
  const { t } = useTranslation();
  const counterfactual = getCounterfactualKey(fatalDecision);
  return (
    <>
      <div className="pixel-border-crisis mt-4 p-3" style={{ background: '#fff0f0' }}>
        <div
          style={{
            fontFamily: 'var(--font-readable)',
            fontSize: '14px',
            color: '#8b0000',
            marginBottom: '4px',
          }}
        >
          {t('report.fatalError')}
        </div>
        <div style={{ fontFamily: 'var(--font-readable)', fontSize: '16px', color: '#555' }}>
          {t('report.fatalTurn', { turn: fatalDecision.turn })}
        </div>
        {counterfactual && (
          <div
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: '#888',
              marginTop: '4px',
              fontStyle: 'italic',
            }}
          >
            {t('report.counterfactual', { lesson: t(counterfactual) })}
          </div>
        )}
      </div>
    </>
  );
}

function PersonalBestRow({
  personalBest,
  isNewRecord,
}: {
  personalBest: PersonalBest;
  isNewRecord: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div
        className="pixel-border mt-3 flex items-center justify-between p-2"
        style={{ background: '#e8e4d0' }}
      >
        <span style={{ fontFamily: 'var(--font-readable)', fontSize: '14px', color: '#666' }}>
          {t(isNewRecord ? 'report.newRecord' : 'report.yourRecord')}
        </span>
        <span style={{ fontFamily: 'var(--font-readable)', fontSize: '16px', color: '#444' }}>
          {t('report.record', { turns: personalBest.turns, score: formatNumber(personalBest.score) })}
        </span>
      </div>
    </>
  );
}

function MedalsList({ medals }: { medals: Medal[] }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="mb-2 mt-3">
        <div
          style={{
            fontFamily: 'var(--font-readable)',
            fontSize: '14px',
            color: '#444',
            marginBottom: '6px',
            letterSpacing: '0.1em',
          }}
        >
          {t('report.medals')}
        </div>
        <div className="flex flex-wrap gap-2">
          {medals.map((m) => (
            <div
              key={m.labelKey}
              className="pixel-border-gold flex items-center gap-1 px-2 py-1"
              style={{ background: '#e8e4d0' }}
            >
              <span style={{ fontSize: '14px' }}>{m.icon}</span>
              <span
                style={{
                  fontFamily: 'var(--font-readable)',
                  fontSize: '14px',
                  color: '#5a4a00',
                }}
              >
                {t(m.labelKey)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function FinalScore({ score, isWin }: { score: number; isWin: boolean }) {
  const { t } = useTranslation();
  return (
    <>
      <div
        className="pixel-border mt-3 flex items-center justify-between px-3 py-2"
        style={{ background: '#d4d0c0' }}
      >
        <span style={{ fontFamily: 'var(--font-readable)', fontSize: '14px', color: '#444' }}>
          {t('report.finalScore')}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-readable)',
            fontSize: '14px',
            color: isWin ? '#2a6e00' : '#8b0000',
          }}
        >
          {formatNumber(score)}
        </span>
      </div>
    </>
  );
}

function AnibalQuote({ anibalLine }: { anibalLine: string }) {
  const { t } = useTranslation();
  return (
    <>
      <div
        className="mt-3"
        style={{
          fontFamily: 'var(--font-readable)',
          fontSize: '16px',
          color: '#666',
          fontStyle: 'italic',
        }}
      >
        📻 &ldquo;{anibalLine}&rdquo; &mdash; {t('report.radioSignature')}
      </div>
    </>
  );
}

export function ScoreReport({
  gameState,
  reason,
  isWin,
  personalBest,
  isCrisisExpress,
  anibalLine,
}: ScoreReportProps) {
  const fatalDecision = getFatalDecision(gameState.history, reason);
  const medals = getRunMedals(gameState, isCrisisExpress);
  const isNewRecord = !isWin && (!personalBest || gameState.score > personalBest.score);

  return (
    <div className="px-6 pb-4">
      <ScoreBreakdown gameState={gameState} />
      {fatalDecision && !isWin && <FatalDecisionBlock fatalDecision={fatalDecision} />}
      {personalBest && !isWin && <PersonalBestRow personalBest={personalBest} isNewRecord={isNewRecord} />}
      {medals.length > 0 && <MedalsList medals={medals} />}
      <FinalScore score={gameState.score} isWin={isWin} />
      {anibalLine && <AnibalQuote anibalLine={anibalLine} />}
    </div>
  );
}
