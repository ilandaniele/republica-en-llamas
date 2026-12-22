import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChamberTally } from '@republica/game-engine';

const share = (votes: number, { present }: ChamberTally) => `${(votes / Math.max(1, present)) * 100}%`;

function ChamberCount({ tally }: { tally: ChamberTally }) {
  const { t } = useTranslation();
  return (
    <div className="conquest-count">
      <dt>{t(`congress.chamber.${tally.chamber}`)}</dt>
      <dd>
        <span>
          <strong>{t('conquest.law.count', { yes: tally.yes, no: tally.no })}</strong>{' '}
          {t(tally.quorumReached ? 'conquest.law.needed' : 'conquest.law.noQuorum', {
            count: tally.required,
          })}
        </span>
        <span
          className="conquest-count-bar"
          data-passed={tally.passed}
          style={
            { '--yes': share(tally.yes, tally), '--needed': share(tally.required, tally) } as CSSProperties
          }
          aria-hidden="true"
        />
      </dd>
    </div>
  );
}

/** Votes for a bill in each chamber against the ones it needs. */
export function VoteCount({ chambers }: { chambers: readonly ChamberTally[] }) {
  return (
    <dl className="conquest-counts">
      {chambers.map((tally) => (
        <ChamberCount key={tally.chamber} tally={tally} />
      ))}
    </dl>
  );
}
