import { useTranslation } from 'react-i18next';
import {
  diplomaticCardStatus,
  dominantBloc,
  warCardStatus,
  type CountryId,
  type WorldState,
} from '@republica/game-engine';
import { WorldCardList } from './WorldCardList.js';

const KEY_COUNTRIES: CountryId[] = [
  'usa',
  'china',
  'brazil',
  'eu',
  'venezuela',
  'russia',
  'chile',
  'uruguay',
  'paraguay',
  'bolivia',
];

function relationTone(value: number): string {
  if (value <= -40) return 'text-crimson-400';
  if (value >= 40) return 'text-emerald-400';
  return 'text-smoke-200';
}

function formatRelation(value: number): string {
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}` : String(rounded);
}

export function DiplomacyBlock({ world }: { world: WorldState }) {
  const { t } = useTranslation();
  const bloc = dominantBloc(world);
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-smoke-300">{t('world.alignment')}</span>
        <span style={{ color: 'var(--celeste)' }}>
          {t(bloc ? `world.bloc.${bloc}` : 'world.alignment.none')}
        </span>
      </div>
      <ul className="grid grid-cols-2 gap-x-3">
        {KEY_COUNTRIES.map((id) => (
          <li key={id} className="flex justify-between">
            <span className="text-smoke-300">{t(`world.country.${id}`)}</span>
            <span className={`tabular-nums ${relationTone(world.relations[id])}`}>
              {formatRelation(world.relations[id])}
            </span>
          </li>
        ))}
      </ul>
      {world.tradeDeals.length > 0 && (
        <p className="text-smoke-300">
          {t('world.deals')}{' '}
          <span style={{ color: 'var(--gold)' }}>
            {world.tradeDeals.map((id) => t(`world.country.${id}`)).join(', ')}
          </span>
        </p>
      )}
      <WorldCardList title={t('world.diplomaticCards')} statuses={diplomaticCardStatus(world)} />
      <WorldCardList title={t('world.warCards')} statuses={warCardStatus(world)} />
    </div>
  );
}
