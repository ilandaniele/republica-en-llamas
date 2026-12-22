import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { consultaWinChance, mergeEffects } from '@republica/game-engine';
import type {
  CongressOutcome,
  EventCard,
  GameState,
  LawResponse,
  SessionStatus,
} from '@republica/game-engine';
import { ChamberResults } from './ChamberResults.js';
import { ChamberView } from './ChamberView.js';
import { EffectsList } from '../../../components/congress/EffectsList.js';
import { ResponsePanel } from './ResponsePanel.js';

type Tone = 'good' | 'bad' | 'decree' | 'neutral';

const TONE_STYLES: Record<Tone, { banner: string; icon: string; titleColor: string }> = {
  good: { banner: 'border-emerald-600 bg-emerald-900/20', icon: '✅', titleColor: 'text-emerald-300' },
  bad: { banner: 'bg-crimson-900/20 border-crimson-600', icon: '❌', titleColor: 'text-crimson-300' },
  decree: { banner: 'border-orange-600 bg-orange-900/30', icon: '📋', titleColor: 'text-orange-300' },
  neutral: { banner: 'border-navy-500 bg-navy-800', icon: '🗂', titleColor: 'text-smoke-200' },
};

const STATUS_TONE: Record<SessionStatus, Tone> = {
  passed: 'good',
  rejected: 'bad',
  quorumFailed: 'bad',
  withdrawn: 'neutral',
  decree: 'decree',
  promulgated: 'neutral',
  vetoSustained: 'good',
  vetoOverridden: 'bad',
};

interface ResultPanelProps {
  card: EventCard;
  congress: GameState['congress'];
  outcome: CongressOutcome;
  popularity: number;
  awaitingResponse: boolean;
  onRespond: (response: LawResponse | null) => void;
  onContinue: () => void;
}

function bannerKey(outcome: CongressOutcome, awaitingResponse: boolean): string {
  if (awaitingResponse && outcome.initiative === 'opposition') return 'congress.status.sanctioned';
  return `congress.status.${outcome.status}`;
}

function Aftermath({ outcome }: { outcome: CongressOutcome }) {
  const { t } = useTranslation();
  return (
    <>
      {outcome.override && (
        <ChamberResults chambers={outcome.override} title={t('congress.override.title')} />
      )}
      {outcome.consulta && (
        <p
          className={`rounded border px-4 py-2 font-mono text-sm ${outcome.consulta.won ? 'border-emerald-700 text-emerald-300' : 'border-crimson-700 text-crimson-300'}`}
        >
          {outcome.consulta.won
            ? t('congress.consulta.won', { votes: outcome.consultaBonus?.votes ?? 0 })
            : t('congress.consulta.lost')}
        </p>
      )}
    </>
  );
}

export function ResultPanel({
  card,
  congress,
  outcome,
  popularity,
  awaitingResponse,
  onRespond,
  onContinue,
}: ResultPanelProps) {
  const { t } = useTranslation();
  const style = TONE_STYLES[awaitingResponse ? 'neutral' : STATUS_TONE[outcome.status]];
  const choice = card.choices[outcome.choiceIndex];
  const closest = outcome.chambers.reduce((min, c) => Math.min(min, Math.abs(c.yes - c.required)), Infinity);
  const margin = Number.isFinite(closest) ? closest : 0;
  const unvoted = outcome.chambers.length === 1 && !outcome.chambers[0]!.passed;

  return (
    <m.div
      key="result"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-4"
    >
      <div className={`rounded-xl border-2 p-6 text-center ${style.banner}`}>
        <p className="mb-3 text-4xl">{style.icon}</p>
        <h2 className={`mb-2 font-serif text-2xl font-black ${style.titleColor}`}>
          {t(bannerKey(outcome, awaitingResponse))}
        </h2>
        <p className="mb-1 font-serif text-lg text-smoke-100">{t(card.titleKey)}</p>
        {outcome.usedDecree && (
          <p className="font-mono text-sm text-orange-400">{t('congress.result.decreeNote')}</p>
        )}
        {outcome.withdrawn && (
          <p className="font-mono text-sm text-smoke-400">{t('congress.result.withdrawnNote')}</p>
        )}
      </div>

      <ChamberResults chambers={outcome.chambers} />
      {unvoted && (
        <p className="font-mono text-xs text-smoke-500">
          {t('congress.notVoted', {
            chamber: t(
              `congress.chamber.${outcome.chambers[0]!.chamber === 'diputados' ? 'senado' : 'diputados'}`,
            ),
          })}
        </p>
      )}
      {outcome.chambers.length > 0 && <ChamberView chambers={outcome.chambers} congress={congress} />}

      {awaitingResponse ? (
        <ResponsePanel outcome={outcome} winChance={consultaWinChance(popularity)} onRespond={onRespond} />
      ) : (
        <>
          <Aftermath outcome={outcome} />
          <div className="rounded-lg border border-navy-600 bg-navy-800 px-4 py-3">
            <p className="mb-2 font-mono text-sm uppercase tracking-widest text-smoke-500">
              {t('congress.result.effects')}
            </p>
            <div className="font-mono text-sm text-smoke-300">
              {choice && <EffectsList effects={mergeEffects(choice.effects, outcome.effects)} />}
            </div>
          </div>
          <div className="flex items-start gap-2 rounded border border-navy-700 bg-navy-800/60 px-4 py-3">
            <span className="mt-0.5 shrink-0 font-mono text-xs text-gold-500">📻</span>
            <p className="font-mono text-xs italic text-smoke-400">
              "{t(`congress.anibal.${outcome.status}`, { margin })}" —{' '}
              <span className="text-smoke-500">{t('congress.anibal.signature')}</span>
            </p>
          </div>
          <button
            onClick={onContinue}
            className={`w-full rounded-md px-6 py-3 font-serif font-bold uppercase tracking-wider transition-colors ${
              STATUS_TONE[outcome.status] === 'bad'
                ? 'border border-navy-500 bg-navy-700 text-smoke-200 hover:bg-navy-600'
                : 'bg-gold-500 text-navy-900 hover:bg-gold-400'
            }`}
          >
            {t('congress.continue')}
          </button>
        </>
      )}
    </m.div>
  );
}
