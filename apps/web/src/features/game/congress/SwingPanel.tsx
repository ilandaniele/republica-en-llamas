import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { ChamberTally, SwingChoice } from '@republica/game-engine';
import type { SwingSen } from '../../../components/congress/legislators.js';
import type { Seat, VoteStatus } from './congressData.js';
import { Hemicycle } from './Hemicycle.js';

interface SwingPanelProps {
  sen: SwingSen;
  swingIdx: number;
  swingCount: number;
  tally: ChamberTally;
  seats: Seat[];
  seatVotes: VoteStatus[];
  onChoice: (choice: SwingChoice) => void;
}

export function SwingPanel({
  sen,
  swingIdx,
  swingCount,
  tally,
  seats,
  seatVotes,
  onChoice,
}: SwingPanelProps) {
  const { t } = useTranslation();
  return (
    <m.div
      key={`swing-${swingIdx}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="space-y-4"
    >
      <Hemicycle
        chamber={tally.chamber}
        seats={seats}
        seatVotes={seatVotes}
        required={tally.required}
        live={false}
      />

      {/* Current count */}
      <div className="text-center font-mono text-sm">
        <span className="text-emerald-400">
          {tally.yes} {t('common.yes')}
        </span>
        <span className="mx-2 text-smoke-600">—</span>
        <span className="text-crimson-400">
          {tally.no + tally.abstain} {t('common.no')}
        </span>
        <span className="ml-3 text-xs text-smoke-500">
          ({t('congress.requiredMarker', { count: tally.required })})
        </span>
      </div>

      {/* Senator card */}
      <div className="space-y-3 rounded-xl border-2 border-gold-600 bg-navy-800 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-navy-500 bg-navy-700 text-xl">
            🏛
          </div>
          <div>
            <p className="font-serif font-bold text-smoke-100">{t(sen.titleKey, { name: sen.name })}</p>
            <p className="font-mono text-xs text-smoke-500">
              {sen.bloc} · {sen.province}
            </p>
          </div>
          <div className="bg-gold-900/40 border-gold-700 ml-auto rounded border px-2 py-1">
            <p className="font-mono text-xs text-gold-400">{t('congress.swing.title')}</p>
            <p className="font-mono text-xs text-smoke-500">
              {swingIdx + 1}/{swingCount}
            </p>
          </div>
        </div>

        <p className="border-gold-700 border-l-2 pl-3 text-sm italic text-smoke-300">
          {t(`congress.swing.${sen.id}.demand`)}
        </p>

        <div className="space-y-2">
          <button
            onClick={() => onChoice('accept')}
            className="flex w-full items-center justify-between rounded-lg border border-emerald-600 bg-emerald-800/60 px-4 py-2 text-left font-mono text-sm text-emerald-200 transition-colors hover:bg-emerald-700/60"
          >
            <span>{t('congress.swing.accept')}</span>
            <span className="text-xs text-emerald-400">
              {t('congress.swing.acceptEffect', { cost: t(`congress.swing.${sen.id}.cost`) })}
            </span>
          </button>
          <button
            onClick={() => onChoice('refuse')}
            className="flex w-full items-center justify-between rounded-lg border border-crimson-700 bg-crimson-900/40 px-4 py-2 text-left font-mono text-sm text-crimson-200 transition-colors hover:bg-crimson-800/40"
          >
            <span>{t('congress.swing.refuse')}</span>
            <span className="text-xs text-crimson-400">{t('congress.swing.refuseEffect')}</span>
          </button>
          <button
            onClick={() => onChoice('decide')}
            className="flex w-full items-center justify-between rounded-lg border border-navy-500 bg-navy-700 px-4 py-2 text-left font-mono text-sm text-smoke-300 transition-colors hover:bg-navy-600"
          >
            <span>{t('congress.swing.decide')}</span>
            <span className="text-xs text-smoke-500">50/50</span>
          </button>
        </div>
      </div>
    </m.div>
  );
}
