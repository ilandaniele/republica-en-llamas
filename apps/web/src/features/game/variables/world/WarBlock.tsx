import { useTranslation } from 'react-i18next';
import type { WorldState } from '@republica/game-engine';
import { formatPeople } from './labels.js';

export function WarBlock({ world }: { world: WorldState }) {
  const { t } = useTranslation();
  const war = world.war;
  if (!war)
    return world.warOutcome ? (
      <p className="text-smoke-300">{t(`world.warOutcome.${world.warOutcome}`)}</p>
    ) : null;
  const advance = (war.progress + 100) / 2;
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-crimson-400">{t(`world.front.${war.front}`)}</span>
        <span className="tabular-nums text-smoke-200">
          {t('world.troops', { troops: formatPeople(war.troops * 1000) })}
        </span>
      </div>
      <div
        className="h-2 w-full bg-smoke-800"
        role="progressbar"
        aria-label={t('world.frontProgress')}
        aria-valuenow={Math.round(war.progress)}
        aria-valuemin={-100}
        aria-valuemax={100}
      >
        <div className="h-full" style={{ width: `${advance}%`, background: 'var(--celeste)' }} />
      </div>
      <div className="flex justify-between text-smoke-300">
        <span>{t('world.fallen', { soldiers: formatPeople(war.soldiersDead) })}</span>
        <span>{t('world.wounded', { soldiers: formatPeople(war.soldiersInjured) })}</span>
      </div>
    </div>
  );
}
