import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';

const HIGH_INFLATION = 30;
const LOW_APPROVAL = 25;

export function StatBoxes({ gameState: { turn, political, economic } }: { gameState: GameState }) {
  const { t } = useTranslation();
  const stats = [
    { key: 'turns', value: String(turn), isBad: false },
    {
      key: 'approval',
      value: `${Math.round(political.popularity)}%`,
      isBad: political.popularity < LOW_APPROVAL,
    },
    {
      key: 'inflation',
      value: `${economic.inflation.toFixed(0)}%`,
      isBad: economic.inflation > HIGH_INFLATION,
    },
  ];
  return (
    <dl className="newspaper-stats">
      {stats.map(({ key, value, isBad }) => (
        <div key={key}>
          <dt>{t(`newspaper.stat.${key}`)}</dt>
          <dd data-tone={isBad ? 'bad' : undefined}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
