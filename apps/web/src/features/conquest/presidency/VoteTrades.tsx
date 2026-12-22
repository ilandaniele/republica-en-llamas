import { useTranslation } from 'react-i18next';
import { CONGRESS_ACTIONS, LAW_CONCESSIONS, LEGISLATOR_BLOC } from '@republica/game-engine';
import type { LawConcession, SwingLegislatorId } from '@republica/game-engine';
import { SWING_POOL } from '../../../components/congress/legislators.js';

export function ConcessionPicker({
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

/** The undecided legislators of a close vote, each with a price for changing sides. */
export function LegislatorPicker({
  forSale,
  bought,
  onChange,
}: {
  forSale: readonly SwingLegislatorId[];
  bought: readonly SwingLegislatorId[];
  onChange: (bought: SwingLegislatorId[]) => void;
}) {
  const { t } = useTranslation();
  return (
    <fieldset className="conquest-ballots conquest-concessions">
      <legend>{t('conquest.law.buy')}</legend>
      {SWING_POOL.filter(({ id }) => forSale.includes(id)).map(({ id, titleKey, name, province }) => (
        <label key={id} className="conquest-ballot conquest-concession">
          <input
            type="checkbox"
            checked={bought.includes(id)}
            onChange={({ target }) =>
              onChange(target.checked ? [...bought, id] : bought.filter((other) => other !== id))
            }
          />
          <strong>
            {t(titleKey, { name })} ({province})
          </strong>
          <small>
            {t('conquest.law.buyEffect', { cost: t(`congress.swing.${id}.cost`), ...LEGISLATOR_BLOC })}
          </small>
        </label>
      ))}
    </fieldset>
  );
}
