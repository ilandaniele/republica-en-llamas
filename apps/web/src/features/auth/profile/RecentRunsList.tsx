import { useTranslation } from 'react-i18next';
import type { RecentRun } from '../useProfile.js';
import { formatNumber } from '../../../lib/locale.js';
import { Icon } from '../../../components/Icon.js';

function RecentRunRow({ run }: { run: RecentRun }) {
  const { t } = useTranslation();
  return (
    <div className="pixel-border flex items-center justify-between bg-navy-900/60 px-3 py-2">
      <div>
        <span className={`text-base font-bold ${run.is_win ? 'text-emerald-400' : 'text-crimson-400'}`}>
          <Icon name={run.is_win ? 'check' : 'x'} />
          <span className="sr-only">{t(run.is_win ? 'icon.won' : 'icon.lost')}</span>
        </span>
        <span className="ml-2 text-base text-smoke-300">{t(`difficulty.${run.difficulty}.name`)}</span>
        <span className="ml-2 text-base text-smoke-300">T{run.turns_survived}</span>
      </div>
      <span className="text-base font-bold text-gold-400">{formatNumber(run.score)}</span>
    </div>
  );
}

function RecentRunsBody({ runs, loading }: { runs: RecentRun[]; loading: boolean }) {
  const { t } = useTranslation();
  if (loading) {
    return <p className="animate-pulse text-base text-smoke-300">{t('profile.loadingRuns')}</p>;
  }
  if (runs.length === 0) {
    return <p className="text-base text-smoke-300">{t('profile.noRuns')}</p>;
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
    <div className="pixel-border bg-navy-800 p-6">
      <h2 className="mb-3 text-2xl text-smoke-100">{t('profile.recentRuns')}</h2>
      <RecentRunsBody runs={runs} loading={loading} />
    </div>
  );
}
