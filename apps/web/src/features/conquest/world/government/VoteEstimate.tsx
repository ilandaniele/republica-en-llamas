import { useTranslation } from 'react-i18next';
import type { Estimate } from './votes.js';

/** How a bill would do today, against the half of the chamber. */
export function VoteEstimate({ estimate: { yes, total, odds } }: { estimate: Estimate }) {
  const { t } = useTranslation();
  return (
    <div className="gov-estimate" data-odds={odds}>
      <strong>{t(`conquest.world.government.odds.${odds}`)}</strong>
      <span>{t('conquest.world.government.estimate', { yes, total })}</span>
      <span className="gov-estimate-track" aria-hidden="true">
        <span style={{ width: `${(yes / total) * 100}%` }} />
      </span>
    </div>
  );
}
