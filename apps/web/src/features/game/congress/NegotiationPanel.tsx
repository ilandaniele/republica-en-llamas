import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { CongressActionId, CongressOutcome, EventCard, GameState } from '@republica/game-engine';
import { NEG_ACTIONS } from './congressData.js';
import { LawBriefing } from './LawBriefing.js';

interface NegotiationPanelProps {
  card: EventCard;
  congress: GameState['congress'];
  outcome: CongressOutcome;
  actionsUsed: CongressActionId[];
  onAction: (action: (typeof NEG_ACTIONS)[number]) => void;
  onVote: () => void;
  onWithdraw: () => void;
}

function Projection({ outcome }: { outcome: CongressOutcome }) {
  const { t } = useTranslation();
  const blocking = outcome.chambers.find((c) => !c.passed);
  return (
    <div className="rounded-lg border border-navy-600 bg-navy-800 px-4 py-3">
      <span className="font-mono text-xs text-smoke-500">{t('congress.projection')}</span>
      {outcome.chambers.map((tally) => (
        <div key={tally.chamber} className="flex items-center justify-between font-mono text-sm">
          <span className="text-smoke-300">{t(`congress.chamber.${tally.chamber}`)}</span>
          <span>
            <span className="text-emerald-400">
              {tally.yes} {t('congress.vote.yes')}
            </span>
            <span className="mx-2 text-smoke-600">|</span>
            <span className="text-gold-400">{t('congress.needed.short', { count: tally.required })}</span>
          </span>
        </div>
      ))}
      <p className={`mt-1 font-mono text-xs ${blocking ? 'text-crimson-400' : 'text-emerald-400'}`}>
        {!blocking
          ? t('congress.projection.enough')
          : !blocking.quorumReached
            ? t('congress.projection.quorum')
            : t('congress.projection.short', { count: blocking.required - blocking.yes })}
      </p>
    </div>
  );
}

function NegotiationActions({
  outcome,
  actionsUsed,
  onAction,
}: Pick<NegotiationPanelProps, 'outcome' | 'actionsUsed' | 'onAction'>) {
  const { t } = useTranslation();
  const actionPoints = outcome.actionPointsLeft;
  return (
    <>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-smoke-500">{t('congress.actionsLeft')}</span>
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className={`h-3 w-3 rounded-full border ${i < actionPoints ? 'border-gold-300 bg-gold-400' : 'border-navy-600 bg-navy-700'}`}
          />
        ))}
        <span className="ml-1 font-mono text-xs text-smoke-500">
          {t('congress.actionsRemaining', { count: actionPoints })}
        </span>
      </div>
      <div className="space-y-2">
        {NEG_ACTIONS.map((action) => {
          const used = actionsUsed.includes(action.id);
          const forbidden = action.isDecree === true && !outcome.decreeAllowed;
          const canUse = !used && !forbidden && actionPoints > 0;
          return (
            <m.button
              key={action.id}
              onClick={() => onAction(action)}
              disabled={!canUse}
              className={`w-full rounded-lg border px-4 py-3 text-left transition-all duration-150 ${
                used
                  ? 'cursor-not-allowed border-navy-700 bg-navy-800/40 opacity-40'
                  : action.isDecree
                    ? 'cursor-pointer border-crimson-700 bg-crimson-900/30 hover:bg-crimson-900/50'
                    : 'cursor-pointer border-navy-600 bg-navy-800 hover:border-gold-500 hover:bg-navy-700'
              } ${!canUse && !used ? 'cursor-not-allowed opacity-50' : ''}`}
              whileHover={canUse ? { x: 2 } : {}}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0 text-lg">{action.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-sm font-bold ${used ? 'text-smoke-600 line-through' : action.isDecree ? 'text-crimson-300' : 'text-smoke-200'}`}
                    >
                      {t(`congress.action.${action.id}.label`)}
                    </span>
                    {!action.isDecree && !used && (
                      <span className="shrink-0 font-mono text-xs text-emerald-400">
                        {t('congress.action.votes', { min: action.voteRange[0], max: action.voteRange[1] })}
                      </span>
                    )}
                    {used && (
                      <span className="font-mono text-xs text-smoke-600">{t('congress.action.used')}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-smoke-300">
                    {forbidden ? t('congress.dnu.forbidden') : t(`congress.action.${action.id}.preview`)}
                  </p>
                  <p className="mt-0.5 text-sm text-crimson-300">
                    {t('congress.action.cost', { cost: t(`congress.action.${action.id}.cost`) })}
                  </p>
                </div>
              </div>
            </m.button>
          );
        })}
      </div>
    </>
  );
}

export function NegotiationPanel({
  card,
  congress,
  outcome,
  actionsUsed,
  onAction,
  onVote,
  onWithdraw,
}: NegotiationPanelProps) {
  const { t } = useTranslation();
  const executive = outcome.initiative === 'executive';

  return (
    <m.div
      key="negotiation"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-4"
    >
      <div className="text-center">
        <p className="mb-1 font-mono text-xs uppercase tracking-widest text-smoke-500">
          {t(executive ? 'congress.session.executive' : 'congress.session.opposition')}
        </p>
        <h2 className="font-serif text-xl font-bold text-smoke-100">{t(card.titleKey)}</h2>
        <p className="mx-auto mt-1 max-w-lg text-sm leading-relaxed text-smoke-400">{t(card.bodyKey)}</p>
      </div>

      <LawBriefing card={card} congress={congress} />
      <Projection outcome={outcome} />

      {executive && <NegotiationActions outcome={outcome} actionsUsed={actionsUsed} onAction={onAction} />}

      <div className="space-y-2">
        {executive && (
          <p className="font-mono text-xs uppercase tracking-widest text-smoke-500">
            {t('congress.procedure.title')}
          </p>
        )}
        <button
          onClick={onVote}
          className="w-full rounded-md bg-gold-500 px-6 py-3 font-serif font-bold uppercase tracking-wider text-navy-900 transition-colors hover:bg-gold-400"
        >
          {t(executive ? 'congress.procedure.push' : 'congress.procedure.watch')}
        </button>
        {executive && (
          <button
            onClick={onWithdraw}
            className="w-full rounded-md border border-navy-500 bg-navy-700 px-6 py-2 text-left font-mono text-sm text-smoke-200 transition-colors hover:bg-navy-600"
          >
            <span className="font-bold">{t('congress.procedure.withdraw')}</span>
            <span className="block text-xs text-smoke-400">{t('congress.procedure.withdrawHint')}</span>
          </button>
        )}
      </div>
    </m.div>
  );
}
