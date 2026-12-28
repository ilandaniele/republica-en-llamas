import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Deal } from './turnDeal.js';

interface Props {
  turn: number;
  deal: Pick<Deal, 'step' | 'total'>;
  /** The player's trade and office: what they answer the card as. */
  who?: string;
  /** Online: the time left in the round. */
  children?: ReactNode;
}

/** Heads the turn's card: which turn starts, and how many cards it brings. */
export function TurnBand({ turn, deal: { step, total }, who, children }: Props) {
  const { t } = useTranslation();
  return (
    <div className="conquest-turn-band">
      <p className="conquest-turn-band-turn">{t('conquest.deal.turn', { turn })}</p>
      {children}
      {total > 1 && <p className="tabular-nums">{t('conquest.deal.step', { step, total })}</p>}
      {who && <p className="conquest-turn-band-who">{who}</p>}
    </div>
  );
}
