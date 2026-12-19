import { useTranslation } from 'react-i18next';
import type { ChamberTally } from '@republica/game-engine';

const COLUMNS = ['present', 'absent', 'yes', 'no', 'abstain'] as const;

export function ChamberResults({ chambers, title }: { chambers: ChamberTally[]; title?: string }) {
  const { t } = useTranslation();
  if (chambers.length === 0) return null;
  return (
    <div className="overflow-x-auto rounded-lg border border-navy-600 bg-navy-800 px-3 py-2">
      {title && <p className="mb-1 font-mono text-xs uppercase tracking-widest text-smoke-500">{title}</p>}
      <table className="w-full text-center font-mono text-xs text-smoke-300">
        <thead>
          <tr className="text-smoke-500">
            <th scope="col" className="py-1 text-left">
              {t('congress.table.chamber')}
            </th>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="py-1">
                {t(`congress.table.${column}`)}
              </th>
            ))}
            <th scope="col" className="py-1">
              {t('congress.table.quorum')}
            </th>
            <th scope="col" className="py-1">
              {t('congress.table.required')}
            </th>
          </tr>
        </thead>
        <tbody>
          {chambers.map((tally) => (
            <tr key={tally.chamber} data-testid={`chamber-${tally.chamber}`}>
              <th scope="row" className="py-1 text-left text-smoke-100">
                {t(`congress.chamber.${tally.chamber}`)}
              </th>
              {COLUMNS.map((column) => (
                <td key={column} className={column === 'yes' ? 'text-emerald-400' : undefined}>
                  {tally[column]}
                </td>
              ))}
              <td className={tally.quorumReached ? 'text-emerald-400' : 'text-crimson-400'}>
                {t(tally.quorumReached ? 'congress.quorum.ok' : 'congress.quorum.failed')} ({tally.quorum})
              </td>
              <td className="text-gold-400">{tally.required}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {chambers.map((tally) =>
        tally.walkout ? (
          <p key={tally.chamber} className="mt-1 text-xs text-crimson-300">
            {t('congress.walkout', {
              bloc: t(`congress.bloc.${tally.walkout}`),
              chamber: t(`congress.chamber.${tally.chamber}`),
            })}
          </p>
        ) : null,
      )}
    </div>
  );
}
