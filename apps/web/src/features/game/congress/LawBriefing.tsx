import { useTranslation } from 'react-i18next';
import {
  BLOC_IDS,
  LAW_CHOICE,
  OPPOSITION_LAW_CHOICE,
  chamberBlocs,
  lawInitiative,
} from '@republica/game-engine';
import type { ChamberId, EventCard, GameState } from '@republica/game-engine';
import { BLOC_COLORS } from './congressData.js';
import { EffectsList } from '../../../components/congress/EffectsList.js';

const CHAMBER_IDS: ChamberId[] = ['diputados', 'senado'];

function ChamberComposition({ congress }: { congress: GameState['congress'] }) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-2 gap-2">
      {CHAMBER_IDS.map((chamber) => {
        const blocs = chamberBlocs(congress, chamber);
        return (
          <div key={chamber} className="rounded-lg border border-navy-600 bg-navy-800 px-2 py-2 sm:px-3">
            <p className="mb-1 font-mono text-xs uppercase text-smoke-400">
              {t(`congress.chamber.${chamber}`)}
            </p>
            {[...BLOC_IDS].reverse().map((bloc) => (
              <p
                key={bloc}
                className="flex items-center justify-between gap-1 font-mono text-xs text-smoke-300"
              >
                <span className="flex items-center gap-1">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ background: BLOC_COLORS[bloc] }}
                  />
                  {t(`congress.bloc.${bloc}`)}
                </span>
                <span className="font-bold text-smoke-100">{blocs[bloc]}</span>
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function LawBriefing({ card, congress }: { card: EventCard; congress: GameState['congress'] }) {
  const { t } = useTranslation();
  const opposition = lawInitiative(card) === 'opposition';
  const [first, second] = opposition
    ? [OPPOSITION_LAW_CHOICE.enacted, OPPOSITION_LAW_CHOICE.vetoed]
    : [LAW_CHOICE.passed, LAW_CHOICE.rejected];
  const origin = card.law?.origin ?? 'diputados';
  return (
    <div className="space-y-3">
      <div className="border-gold-700 rounded-lg border bg-navy-800 px-4 py-3">
        <p className="mb-1 font-mono text-xs uppercase tracking-widest text-gold-400">
          {t('congress.explain.title')}
        </p>
        <p className="text-sm leading-relaxed text-smoke-200">{t(`event.${card.id}.explain`)}</p>
        <p className="mt-2 font-mono text-xs text-smoke-400">
          {t(`congress.majority.${card.law?.majority ?? 'simple'}`)} ·{' '}
          {t('congress.origin', { chamber: t(`congress.chamber.${origin}`) })}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="rounded-lg border border-emerald-800 bg-navy-800 px-3 py-2">
          <p className="mb-1 uppercase text-emerald-400">
            {t(opposition ? 'congress.preview.enacted' : 'congress.preview.pass')}
          </p>
          <EffectsList effects={card.choices[first]?.effects ?? {}} />
        </div>
        <div className="rounded-lg border border-crimson-800 bg-navy-800 px-3 py-2">
          <p className="mb-1 uppercase text-crimson-400">
            {t(opposition ? 'congress.preview.vetoed' : 'congress.preview.fail')}
          </p>
          <EffectsList effects={card.choices[second]?.effects ?? {}} />
        </div>
      </div>
      <ChamberComposition congress={congress} />
    </div>
  );
}
