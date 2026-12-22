import { useTranslation } from 'react-i18next';
import type { RecentRun } from '../useProfile.js';
import { formatNumber } from '../../../lib/locale.js';

function RecentRunRow({ run }: { run: RecentRun }) {
  const { t } = useTranslation();
  return (
    <div className="pixel-border flex items-center justify-between bg-navy-900/60 px-3 py-2">
      <div>
        <span
          className={`font-mono text-xs font-bold ${run.is_win ? 'text-emerald-400' : 'text-crimson-400'}`}
        >
          {run.is_win ? '✓' : '✗'}
        </span>
        <span className="ml-2 font-mono text-xs text-smoke-400">
          {t(`difficulty.${run.difficulty}.name`)}
        </span>
        <span className="ml-2 font-mono text-xs text-smoke-600">T{run.turns_survived}</span>
      </div>
      <span className="font-mono text-xs font-bold text-gold-400">{formatNumber(run.score)}</span>
    </div>
  );
}

function RecentRunsBody({ runs, loading }: { runs: RecentRun[]; loading: boolean }) {
  const { t } = useTranslation();
  if (loading) {
    return <p className="animate-pulse font-mono text-xs text-smoke-500">{t('profile.loadingRuns')}</p>;
  }
  if (runs.length === 0) {
    return <p className="font-mono text-xs text-smoke-500">{t('profile.noRuns')}</p>;
  }
  return (
    <div className="space-y-2">
      {runs.map((run) => (
        <RecentRunRow key={run.id} run={run} />
      ))}
    </div>
  );
}

export function RecentRunsList({ runs, loading }: { runs: RecentRun[]; loading: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="pixel-border bg-navy-800 p-4">
      <h3
        style={{
          fontFamily: 'var(--font-readable)',
          fontSize: '14px',
          color: 'var(--gold)',
          letterSpacing: '0.1em',
          marginBottom: '16px',
          textTransform: 'uppercase',
        }}
      >
        {t('profile.recentRuns')}
      </h3>
      <RecentRunsBody runs={runs} loading={loading} />
    </div>
  );
}
