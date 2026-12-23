import { getBestMomentTurn, getCounterfactualKey, getFatalDecision } from '@republica/game-engine';
import type { GameOverReason, GameState } from '@republica/game-engine';
import { getRunMedals } from '../gameOverCopy.js';
import type { Medal } from '../gameOverCopy.js';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon.js';

type FatalDecision = ReturnType<typeof getFatalDecision>;

interface ScoreReportProps {
  gameState: GameState;
  reason: GameOverReason;
  isWin: boolean;
  isCrisisExpress: boolean;
  anibalLine: string;
}

type Tone = 'good' | 'bad';

function ScoreRow({ label, value, tone }: { label: string; value: string; tone?: Tone | undefined }) {
  return (
    <div className="newspaper-row">
      <dt>{label}</dt>
      <dd data-tone={tone}>{value}</dd>
    </div>
  );
}

function ScoreBreakdown({ gameState }: { gameState: GameState }) {
  const { t } = useTranslation();
  const { political, economic, congress, debate, history, difficulty } = gameState;
  const bestMomentTurn = getBestMomentTurn(history);
  return (
    <>
      <h3>{t('report.title')}</h3>
      <dl>
        <ScoreRow label={t('difficulty.label')} value={t(`difficulty.${difficulty}.label`)} />
        <ScoreRow label={t('meter.socialStability')} value={`${Math.round(political.socialStability)}%`} />
        <ScoreRow label={t('meter.publicDeficit')} value={`${Math.round(economic.publicDeficit)}%`} />
        <ScoreRow label={t('meter.lawsPassed')} value={String(congress.lawsPassedThisRun)} />
        <ScoreRow
          label={t('meter.emergencyDecrees')}
          value={String(political.emergencyDecreesUsed)}
          tone={political.emergencyDecreesUsed > 2 ? 'bad' : undefined}
        />
        {debate?.outcome && (
          <ScoreRow
            label={t('debate.title')}
            value={`${t(`debate.outcome.${debate.outcome}`)} (${debate.scoreBonus > 0 ? '+' : ''}${debate.scoreBonus} pts)`}
          />
        )}
        {bestMomentTurn && (
          <ScoreRow
            label={t('report.bestMoment')}
            value={t('game.turnNumber', { turn: bestMomentTurn })}
            tone="good"
          />
        )}
      </dl>
    </>
  );
}

function FatalDecisionBlock({ fatalDecision }: { fatalDecision: NonNullable<FatalDecision> }) {
  const { t } = useTranslation();
  const counterfactual = getCounterfactualKey(fatalDecision);
  return (
    <div className="newspaper-fatal">
      <h3>{t('report.fatalError')}</h3>
      <p>{t('report.fatalTurn', { turn: fatalDecision.turn })}</p>
      {counterfactual && <p>{t('report.counterfactual', { lesson: t(counterfactual) })}</p>}
    </div>
  );
}

function MedalsList({ medals }: { medals: Medal[] }) {
  const { t } = useTranslation();
  return (
    <>
      <h3>{t('report.medals')}</h3>
      <ul className="newspaper-medals">
        {medals.map((medal) => (
          <li key={medal.labelKey}>
            <Icon name={medal.icon} /> {t(medal.labelKey)}
          </li>
        ))}
      </ul>
    </>
  );
}

export function ScoreReport({ gameState, reason, isWin, isCrisisExpress, anibalLine }: ScoreReportProps) {
  const { t } = useTranslation();
  const fatalDecision = getFatalDecision(gameState.history, reason);
  const medals = getRunMedals(gameState, isCrisisExpress);

  return (
    <div className="newspaper-section">
      <ScoreBreakdown gameState={gameState} />
      {fatalDecision && !isWin && <FatalDecisionBlock fatalDecision={fatalDecision} />}
      {medals.length > 0 && <MedalsList medals={medals} />}
      {anibalLine && (
        <p className="newspaper-quote">
          <Icon name="radio" /> &ldquo;{anibalLine}&rdquo; {t('report.radioSignature')}
        </p>
      )}
    </div>
  );
}
