import { useTranslation } from 'react-i18next';
import type { CongressOutcome, LawResponse } from '@republica/game-engine';

interface ResponsePanelProps {
  outcome: CongressOutcome;
  winChance: number;
  onRespond: (response: LawResponse | null) => void;
}

const BUTTON = 'w-full rounded-lg border px-4 py-3 text-left font-mono text-sm transition-colors';

export function ResponsePanel({ outcome, winChance, onRespond }: ResponsePanelProps) {
  const { t } = useTranslation();
  const opposition = outcome.initiative === 'opposition';
  return (
    <div className="space-y-2 rounded-xl border-2 border-gold-600 bg-navy-800 p-4">
      <p className="font-serif font-bold text-smoke-100">
        {t(opposition ? 'congress.response.opposition' : 'congress.response.failed')}
      </p>
      {opposition ? (
        <>
          <button
            onClick={() => onRespond('promulgate')}
            className={`${BUTTON} border-emerald-600 bg-emerald-800/60 text-emerald-200 hover:bg-emerald-700/60`}
          >
            {t('congress.response.promulgate')}
          </button>
          <button
            onClick={() => onRespond('veto')}
            className={`${BUTTON} border-crimson-700 bg-navy-700 text-crimson-200 hover:bg-navy-600`}
          >
            <span className="font-bold">{t('congress.response.veto')}</span>
            <span className="block text-xs text-smoke-400">{t('congress.response.vetoHint')}</span>
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => onRespond('consulta')}
            className={`${BUTTON} border-gold-600 bg-navy-700 text-gold-200 hover:bg-navy-600`}
          >
            <span className="font-bold">{t('congress.response.consulta')}</span>
            <span className="block text-xs text-smoke-400">
              {t('congress.response.consultaHint', { chance: Math.round(winChance * 100) })}
            </span>
          </button>
          <button
            onClick={() => onRespond(null)}
            className={`${BUTTON} border-navy-500 bg-navy-700 text-smoke-200 hover:bg-navy-600`}
          >
            {t('congress.response.accept')}
          </button>
        </>
      )}
    </div>
  );
}
