import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONGRESS_ACTIONS,
  LAW_CHOICE,
  LAW_CONCESSIONS,
  OPPOSITION_LAW_CHOICE,
  lawInitiative,
  lawSession,
  mergeEffects,
} from '@republica/game-engine';
import type {
  CongressOutcome,
  EventCard,
  GameState,
  LawConcession,
  LawDecision,
} from '@republica/game-engine';
import { EffectsList } from '../../../components/congress/EffectsList.js';
import { VoteCount } from './VoteCount.js';

interface Props {
  card: EventCard;
  game: GameState;
  onDecide: (decision: LawDecision) => void;
}

function Forecast({ card, opposition }: { card: EventCard; opposition: boolean }) {
  const { t } = useTranslation();
  const outcomes = opposition
    ? [
        { key: 'enacted', choice: OPPOSITION_LAW_CHOICE.enacted },
        { key: 'vetoed', choice: OPPOSITION_LAW_CHOICE.vetoed },
      ]
    : [
        { key: 'pass', choice: LAW_CHOICE.passed },
        { key: 'fail', choice: LAW_CHOICE.rejected },
      ];
  return (
    <div className="conquest-law-stakes">
      {outcomes.map(({ key, choice }) => (
        <div key={key}>
          <h3>{t(`congress.preview.${key}`)}</h3>
          <EffectsList effects={card.choices[choice]?.effects ?? {}} />
        </div>
      ))}
    </div>
  );
}

function Projection({ outcome }: { outcome: CongressOutcome }) {
  const { t } = useTranslation();
  const blocking = outcome.chambers.find(({ passed }) => !passed);
  if (!blocking) return t('conquest.law.enough');
  return blocking.quorumReached
    ? t('conquest.law.short', { count: blocking.required - blocking.yes })
    : t('conquest.law.quorumFails');
}

function ConcessionPicker({
  picked,
  onPick,
}: {
  picked: LawConcession | null;
  onPick: (concession: LawConcession | null) => void;
}) {
  const { t } = useTranslation();
  const options = [null, ...LAW_CONCESSIONS];
  return (
    <fieldset className="conquest-ballots conquest-concessions">
      <legend>{t('conquest.law.concession')}</legend>
      {options.map((id) => (
        <label key={id ?? 'none'} className="conquest-ballot conquest-concession">
          <input
            type="radio"
            name="conquest-concession"
            checked={picked === id}
            onChange={() => onPick(id)}
          />
          <strong>{t(id ? `congress.action.${id}.label` : 'conquest.law.noConcession')}</strong>
          <small>
            {id
              ? [
                  t('congress.action.votes', {
                    min: CONGRESS_ACTIONS[id].voteRange[0],
                    max: CONGRESS_ACTIONS[id].voteRange[1],
                  }),
                  t(`congress.action.${id}.cost`),
                ].join(' · ')
              : t('conquest.law.noConcessionHint')}
          </small>
        </label>
      ))}
    </fieldset>
  );
}

function SessionResult({
  card,
  outcome,
  onContinue,
}: {
  card: EventCard;
  outcome: CongressOutcome;
  onContinue: () => void;
}) {
  const { t } = useTranslation();
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => next.current?.focus(), []);
  const chambers = outcome.override ?? outcome.chambers;
  return (
    <>
      <p role="status" className="conquest-law-status">
        {t(`conquest.law.status.${outcome.status}`)}
      </p>
      {chambers.length > 0 && <VoteCount chambers={chambers} />}
      <EffectsList
        effects={mergeEffects(card.choices[outcome.choiceIndex]?.effects ?? {}, outcome.effects)}
      />
      <button ref={next} type="button" className="conquest-button" data-tone="primary" onClick={onContinue}>
        {t('conquest.law.continue')}
      </button>
    </>
  );
}

/** A short session of Congress: count the votes, trade one concession for more, and vote. */
export function LawSession({ card, game, onDecide }: Props) {
  const { t } = useTranslation();
  const [concession, setConcession] = useState<LawConcession | null>(null);
  const [closing, setClosing] = useState<LawDecision | null>(null);
  const opposition = lawInitiative(card) === 'opposition';
  const vote: LawDecision = { congress: 'vote', ...(concession && { concession }) };
  const projected = lawSession(game, card, vote)!;
  return (
    <div className="conquest-presidential-law">
      <h2 id="conquest-presidential-title" className="conquest-dialog-title">
        {t(card.titleKey)}
      </h2>
      {closing ? (
        <SessionResult
          card={card}
          outcome={lawSession(game, card, closing)!}
          onContinue={() => onDecide(closing)}
        />
      ) : (
        <>
          <p className="conquest-event-body">{t(`event.${card.id}.explain`)}</p>
          <p className="conquest-muted">
            {t(opposition ? 'congress.session.opposition' : 'congress.session.executive')} ·{' '}
            {t(`congress.majority.${projected.majority}`)}
          </p>
          <Forecast card={card} opposition={opposition} />
          <section aria-live="polite">
            <h3 className="conquest-panel-heading">{t('conquest.law.countTitle')}</h3>
            <VoteCount chambers={projected.chambers} />
            <p className="conquest-law-projection" data-passed={projected.approved}>
              <Projection outcome={projected} />
            </p>
          </section>
          {!opposition && <ConcessionPicker picked={concession} onPick={setConcession} />}
          <div className="conquest-dialog-actions">
            {opposition && projected.approved && (
              <button
                type="button"
                className="conquest-button"
                onClick={() => setClosing({ congress: 'vote', veto: true })}
              >
                {t('conquest.law.veto')}
              </button>
            )}
            {!opposition && (
              <button
                type="button"
                className="conquest-button"
                onClick={() => setClosing({ congress: 'withdraw' })}
              >
                {t('conquest.presidency.withdraw')}
              </button>
            )}
            <button
              type="button"
              className="conquest-button"
              data-tone="primary"
              onClick={() => setClosing(vote)}
            >
              {t(opposition ? 'conquest.law.letVote' : 'conquest.law.vote')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
