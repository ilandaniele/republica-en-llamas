import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONSULTA_COST,
  CONSULTA_DEFEAT,
  CONSULTA_VOTE_BONUS,
  consultaWinChance,
} from '@republica/game-engine';
import type { CongressOutcome, EventCard } from '@republica/game-engine';
import { EffectsList } from '../../../components/congress/EffectsList.js';
import { OutcomeEffects } from './OutcomeEffects.js';
import { VoteCount } from './VoteCount.js';

function ConsultaOffer({ popularity, onCall }: { popularity: number; onCall: () => void }) {
  const { t } = useTranslation();
  const chance = Math.round(consultaWinChance(popularity) * 100);
  return (
    <section className="conquest-confirm" aria-labelledby="conquest-consulta-title">
      <h3 id="conquest-consulta-title" className="conquest-panel-heading">
        {t('conquest.law.consulta.title')}
      </h3>
      <p>
        <strong>{t('conquest.law.consulta.chance', { chance })}</strong>{' '}
        {t('conquest.law.consulta.won', { votes: CONSULTA_VOTE_BONUS })}
      </p>
      <div className="conquest-law-stakes">
        <div>
          <h4>{t('conquest.law.consulta.cost')}</h4>
          <EffectsList effects={CONSULTA_COST} />
        </div>
        <div>
          <h4>{t('conquest.law.consulta.defeat')}</h4>
          <EffectsList effects={CONSULTA_DEFEAT} />
        </div>
      </div>
      <button type="button" className="conquest-button" data-tone="war" onClick={onCall}>
        {t('conquest.law.consulta.call')}
      </button>
    </section>
  );
}

interface Props {
  card: EventCard;
  outcome: CongressOutcome;
  popularity: number;
  onConsulta: () => void;
  onContinue: () => void;
}

/** How the session ended; a lost vote can still go to a popular consultation. */
export function SessionResult({ card, outcome, popularity, onConsulta, onContinue }: Props) {
  const { t } = useTranslation();
  const next = useRef<HTMLButtonElement>(null);
  const { status, consulta, consultaBonus, responses } = outcome;
  useEffect(() => next.current?.focus(), [consulta]);
  const chambers = outcome.override ?? outcome.chambers;
  return (
    <>
      <p role="status" className="conquest-law-status">
        {consulta
          ? t(`congress.consulta.${consulta.won ? 'won' : 'lost'}`, { votes: consultaBonus?.votes })
          : t(`conquest.law.status.${status}`)}
      </p>
      {chambers.length > 0 && <VoteCount chambers={chambers} />}
      <OutcomeEffects card={card} outcome={outcome} />
      {!consulta && responses.includes('consulta') && (
        <ConsultaOffer popularity={popularity} onCall={onConsulta} />
      )}
      <button ref={next} type="button" className="conquest-button" data-tone="primary" onClick={onContinue}>
        {t('conquest.law.continue')}
      </button>
    </>
  );
}
