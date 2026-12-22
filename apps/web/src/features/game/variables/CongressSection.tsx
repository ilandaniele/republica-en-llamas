import { useTranslation } from 'react-i18next';
import { CHAMBERS, chamberBlocs, type ChamberBlocs, type GameState } from '@republica/game-engine';

type Chamber = keyof typeof CHAMBERS;

function ChamberBar({ chamber, blocs }: { chamber: Chamber; blocs: ChamberBlocs }) {
  const { t } = useTranslation();
  const { seats, quorum } = CHAMBERS[chamber];
  const opposition = blocs.hardOpposition + blocs.softOpposition;
  const segments = [
    {
      label: t('congress.panel.government'),
      value: blocs.government,
      style: { background: 'var(--celeste)' },
    },
    { label: t('congress.bloc.independent'), value: blocs.independent, className: 'bg-smoke-600' },
    { label: t('congress.panel.opposition'), value: opposition, className: 'bg-crimson-500' },
  ];
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-smoke-300">{t(`congress.chamber.${chamber}`)}</span>
        <span className="text-smoke-300">{t('congress.panel.seats', { seats, quorum })}</span>
      </div>
      <div className="flex h-3 gap-0.5 overflow-hidden" style={{ border: '2px solid #444' }}>
        {segments.map((segment) => (
          <div
            key={segment.label}
            className={`transition-[width] duration-700 ${segment.className ?? ''}`}
            style={{ width: `${(segment.value / seats) * 100}%`, ...segment.style }}
            title={`${segment.label}: ${segment.value}`}
          />
        ))}
      </div>
      <div className="congress-seats grid gap-1">
        <span style={{ color: 'var(--celeste)' }}>
          {t('congress.panel.government')}: {blocs.government}
        </span>
        <span className="text-smoke-300">
          {t('congress.bloc.independent')}: {blocs.independent}
        </span>
        <span className="text-crimson-300">
          {t('congress.panel.opposition')}: {opposition}
        </span>
      </div>
    </div>
  );
}

export function CongressSection({ congress }: { congress: GameState['congress'] }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <p className="uppercase text-smoke-300">{t('indicators.section.congress')}</p>
      {(Object.keys(CHAMBERS) as Chamber[]).map((chamber) => (
        <ChamberBar key={chamber} chamber={chamber} blocs={chamberBlocs(congress, chamber)} />
      ))}
      <div className="flex justify-between">
        <span className="text-smoke-300">{t('meter.lawsPassed')}</span>
        <span style={{ color: 'var(--gold)' }}>{congress.lawsPassedThisRun}</span>
      </div>
    </div>
  );
}
