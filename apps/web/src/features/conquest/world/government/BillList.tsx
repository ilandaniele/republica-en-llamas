import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BILLS } from '@republica/game-engine';
import type { BillDefinition, ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { nationChips } from '../../labels.js';
import { SendBill } from './SendBill.js';
import { VoteEstimate } from './VoteEstimate.js';
import { estimateVotes } from './votes.js';

function BillRow({
  game,
  bill: { id, effect },
  isOpen,
  onToggle,
  onSent,
}: {
  game: ConquestState;
  bill: BillDefinition;
  isOpen: boolean;
  onToggle: () => void;
  onSent: () => void;
}) {
  const { t } = useTranslation();
  return (
    <li className="gov-bill" data-open={isOpen}>
      <div className="gov-bill-head">
        <h4>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={isOpen ? `gov-bill-${id}` : undefined}
            onClick={onToggle}
          >
            <span>{t(`conquest.world.bill.${id}`)}</span>
            <Icon name="chevronRight" />
          </button>
        </h4>
        <p className="gov-effects">
          {nationChips(t, effect).map((chip, index) => (
            <Fragment key={chip}>
              {index > 0 && ', '}
              <span>{chip}</span>
            </Fragment>
          ))}
        </p>
        <VoteEstimate estimate={estimateVotes(game, { bill: id })} />
      </div>
      {isOpen && (
        <div id={`gov-bill-${id}`} className="gov-bill-body">
          <p>{t(`conquest.world.billHint.${id}`)}</p>
          <SendBill game={game} bill={id} onSent={onSent} />
        </div>
      )}
    </li>
  );
}

/** The government's agenda: one bill open at a time, with its odds in the chamber. */
export function BillList({ game, onSent }: { game: ConquestState; onSent: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<string | null>(BILLS[0]!.id);
  return (
    <section className="gov-bills" aria-labelledby="gov-bills-title">
      <h3 id="gov-bills-title">{t('conquest.world.government.billsTitle')}</h3>
      <p>{t('conquest.world.government.billsHint')}</p>
      <ul>
        {BILLS.map((bill) => (
          <BillRow
            key={bill.id}
            game={game}
            bill={bill}
            isOpen={bill.id === open}
            onToggle={() => setOpen(bill.id === open ? null : bill.id)}
            onSent={onSent}
          />
        ))}
      </ul>
    </section>
  );
}
