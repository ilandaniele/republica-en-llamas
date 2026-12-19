import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { BLOC_IDS } from '@republica/game-engine';
import type { ChamberId } from '@republica/game-engine';
import { BLOC_COLORS, VOTE_COLORS } from './congressData.js';
import type { Seat, VoteStatus } from './congressData.js';
import { Hemicycle } from './Hemicycle.js';

interface VotingPanelProps {
  title: string;
  chamber: ChamberId;
  seats: Seat[];
  seatVotes: VoteStatus[];
  required: number;
  onFinish: () => void;
}

function LiveVoteBar({ seatVotes, required }: Pick<VotingPanelProps, 'seatVotes' | 'required'>) {
  const { t } = useTranslation();
  const total = Math.max(1, seatVotes.length);
  const count = (status: VoteStatus) => seatVotes.filter((vote) => vote === status).length;
  const yes = count('yes');
  const no = count('no') + count('abstain');
  return (
    <div className="px-2">
      <div className="mb-1 flex justify-between font-mono text-xs text-smoke-400">
        <span className="text-crimson-400">
          {t('congress.vote.no')}: {no}
        </span>
        <span className="text-smoke-500">— {t('congress.needed.short', { count: required })} —</span>
        <span className="text-emerald-400">
          {t('congress.vote.yes')}: {yes}
        </span>
      </div>
      <div className="relative h-4 w-full overflow-hidden rounded-full border border-navy-600 bg-navy-800">
        <div
          className="absolute left-0 top-0 h-full bg-crimson-600 transition-all duration-100"
          style={{ width: `${(no / total) * 100}%` }}
        />
        <div
          className="absolute right-0 top-0 h-full bg-emerald-600 transition-all duration-100"
          style={{ width: `${(yes / total) * 100}%` }}
        />
        <div
          className="absolute bottom-0 top-0 z-10 w-0.5 bg-gold-400"
          style={{ right: `${Math.min(1, required / total) * 100}%` }}
        />
      </div>
      <p className="mt-1 text-center font-mono text-xs text-smoke-500">
        {t('congress.vote.abstain')}: {count('abstain')} · {t('congress.vote.absent')}: {count('absent')}
      </p>
    </div>
  );
}

export function BlocLegend() {
  const { t } = useTranslation();
  const entries: Array<[string, string]> = [
    ...BLOC_IDS.map((bloc): [string, string] => [BLOC_COLORS[bloc], t(`congress.bloc.${bloc}`)]),
    ...(['yes', 'no', 'abstain', 'absent'] as const).map((vote): [string, string] => [
      VOTE_COLORS[vote]!,
      t(`congress.vote.${vote}`),
    ]),
  ];
  return (
    <div className="flex flex-wrap justify-center gap-3 font-mono text-xs text-smoke-500">
      {entries.map(([color, label]) => (
        <span key={label} className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full" style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

export function VotingPanel({ title, chamber, seats, seatVotes, required, onFinish }: VotingPanelProps) {
  const { t } = useTranslation();
  return (
    <m.div key="voting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-smoke-500">{title}</p>
        <p className="mt-1 font-mono text-sm text-smoke-400">
          {t('congress.live')} · {t(`congress.chamber.${chamber}`)}
        </p>
      </div>
      <Hemicycle chamber={chamber} seats={seats} seatVotes={seatVotes} required={required} live />
      <LiveVoteBar seatVotes={seatVotes} required={required} />
      <BlocLegend />
      <button
        onClick={onFinish}
        className="min-h-11 w-full border border-navy-500 bg-navy-800 px-4 py-2 text-sm text-smoke-100 hover:bg-navy-700"
      >
        {t('congress.finishCount')}
      </button>
    </m.div>
  );
}
