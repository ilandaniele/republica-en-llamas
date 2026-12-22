import { useTranslation } from 'react-i18next';
import type { PersonalBest } from '../../../stores/gameStore.js';
import type { RecentRun } from '../useProfile.js';
import { formatNumber } from '../../../lib/locale.js';

interface ProfileStatsProps {
  recentRuns: RecentRun[];
  totalRuns: number;
  personalBest: PersonalBest | null;
}

export function ProfileStats({ recentRuns, totalRuns, personalBest }: ProfileStatsProps) {
  const { t } = useTranslation();
  const bestRecentScore = recentRuns.reduce((max, r) => Math.max(max, r.score), 0);
  const stats = [
    { label: t('profile.stats.runs'), value: totalRuns.toString() },
    { label: t('profile.stats.bestScore'), value: formatNumber(personalBest?.score ?? bestRecentScore) },
    { label: t('profile.stats.bestTurn'), value: personalBest ? `T${personalBest.turns}` : '—' },
  ];

  return (
    <div className="mb-6 grid grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="pixel-border bg-navy-800 p-4 text-center">
          <p
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: 'var(--peso-grey)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            {stat.label}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: 'var(--gold)',
              marginTop: '6px',
            }}
          >
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
