import { useTranslation } from 'react-i18next';
import { populationSummary, type WorldState } from '@republica/game-engine';
import { formatPeople } from './labels.js';
import { Icon, type IconName } from '../../../../components/Icon.js';

interface CounterProps {
  icon: IconName;
  label: string;
  value: number;
  tone: string;
}

function Counter({ icon, label, value, tone }: CounterProps) {
  return (
    <div className="flex flex-col">
      <span className="text-smoke-300">
        <Icon name={icon} /> {label}
      </span>
      <span className={`tabular-nums ${tone}`}>{formatPeople(value)}</span>
    </div>
  );
}

export function PopulationCounters({ world }: { world: WorldState }) {
  const { t } = useTranslation();
  const { healthy, infected, dead, injured } = populationSummary(world);
  return (
    <div className="grid grid-cols-2 gap-2">
      <Counter icon="heart" label={t('world.healthy')} value={healthy} tone="text-smoke-200" />
      <Counter icon="virus" label={t('world.infected')} value={infected} tone="text-smoke-200" />
      <Counter
        icon="cross"
        label={t('world.dead')}
        value={dead}
        tone={dead > 0 ? 'text-crimson-400' : 'text-smoke-200'}
      />
      <Counter icon="medkit" label={t('world.injured')} value={injured} tone="text-smoke-200" />
    </div>
  );
}
