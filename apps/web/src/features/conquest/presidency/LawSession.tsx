import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LAW_CHOICE, OPPOSITION_LAW_CHOICE, lawInitiative, lawSession } from '@republica/game-engine';
import type {
  CongressOutcome,
  EventCard,
  GameState,
  LawConcession,
  LawDecision,
  SwingLegislatorId,
} from '@republica/game-engine';
import { EffectsList } from '../../../components/congress/EffectsList.js';
import { DecreeAction } from './DecreeAction.js';
import { SessionResult } from './SessionResult.js';
import { VoteCount } from './VoteCount.js';
import { useClosedSession } from './useClosedSession.js';
import { ConcessionPicker, LegislatorPicker } from './VoteTrades.js';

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

const blockingChamber = ({ chambers }: CongressOutcome) => chambers.find(({ passed }) => !passed);

/** Undecided legislators are worth buying only in the chamber that stops the bill. */
const legislatorsForSale = (outcome: CongressOutcome) =>
  blockingChamber(outcome)?.chamber === outcome.swingChamber ? outcome.swingCandidates : [];

function Projection({ outcome }: { outcome: CongressOutcome }) {
  const { t } = useTranslation();
  const blocking = blockingChamber(outcome);
  if (!blocking) return t('conquest.law.enough');
  return blocking.quorumReached
    ? t('conquest.law.short', { count: blocking.required - blocking.yes })
    : t('conquest.law.quorumFails');
}

/**
 * A short session of Congress: count the votes, trade one concession or buy legislators for more, and
 * vote, unless the bill is withdrawn or signed as a decree.
 */
export function LawSession({ card, game, onDecide }: Props) {
  const { t } = useTranslation();
  const [concession, setConcession] = useState<LawConcession | null>(null);
  const [bought, setBought] = useState<SwingLegislatorId[]>([]);
  const { decision: closing, close, forget } = useClosedSession(game, card);
  const opposition = lawInitiative(card) === 'opposition';
  const consultaBonus = game.congress.consultaBonus;
  const offer: LawDecision = { congress: 'vote', ...(concession && { concession }) };
  const forSale = legislatorsForSale(lawSession(game, card, offer)!);
  const deals = bought.filter((id) => forSale.includes(id));
  const vote: LawDecision = { ...offer, ...(deals.length > 0 && { bought: deals }) };
  const projected = lawSession(game, card, vote)!;
  const result = closing && lawSession(game, card, closing);
  const offerConcession = (next: LawConcession | null) => {
    setConcession(next);
    setBought([]);
  };
  return (
    <div className="conquest-presidential-law">
      <h2 id="conquest-presidential-title" className="conquest-dialog-title">
        {t(card.titleKey)}
      </h2>
      {result ? (
        <SessionResult
          card={card}
          outcome={result}
          popularity={game.political.popularity}
          onConsulta={() => close({ ...closing, consulta: true })}
          onContinue={() => {
            forget();
            onDecide(closing);
          }}
        />
      ) : (
        <>
          <p className="conquest-event-body">{t(`event.${card.id}.explain`)}</p>
          <p className="conquest-muted">
            {t(opposition ? 'congress.session.opposition' : 'congress.session.executive')} ·{' '}
            {t(`congress.majority.${projected.majority}`)}
          </p>
          {consultaBonus?.lawId === card.id && (
            <p>{t('congress.consulta.retreat', { votes: consultaBonus.votes })}</p>
          )}
          <Forecast card={card} opposition={opposition} />
          <section aria-live="polite">
            <h3 className="conquest-panel-heading">{t('conquest.law.countTitle')}</h3>
            <VoteCount chambers={projected.chambers} />
            <p className="conquest-law-projection" data-passed={projected.approved}>
              <Projection outcome={projected} />
            </p>
          </section>
          {!opposition && <ConcessionPicker picked={concession} onPick={offerConcession} />}
          {forSale.length > 0 && <LegislatorPicker forSale={forSale} bought={deals} onChange={setBought} />}
          {!opposition && <DecreeAction card={card} game={game} onSign={close} />}
          <div className="conquest-dialog-actions">
            {opposition && projected.approved && (
              <button
                type="button"
                className="conquest-button"
                onClick={() => close({ congress: 'vote', veto: true })}
              >
                {t('conquest.law.veto')}
              </button>
            )}
            {!opposition && (
              <button
                type="button"
                className="conquest-button"
                onClick={() => close({ congress: 'withdraw' })}
              >
                {t('conquest.presidency.withdraw')}
              </button>
            )}
            <button type="button" className="conquest-button" data-tone="primary" onClick={() => close(vote)}>
              {t(opposition ? 'conquest.law.letVote' : 'conquest.law.vote')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
