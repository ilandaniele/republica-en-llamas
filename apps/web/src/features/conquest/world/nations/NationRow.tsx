import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { RUNGS } from '@republica/game-engine';
import { signed } from '../../labels.js';
import { NationMark } from './NationMark.js';
import type { Standing } from './standings.js';

type NationRowProps = Pick<
  Standing,
  'id' | 'name' | 'mark' | 'relation' | 'tension' | 'isArmed' | 'isLost'
> & {
  /** Joined, so that a row with nothing new is not drawn again. */
  treaties: string;
  onPick: (id: string) => void;
};

/** One country in the list: its mark, its name, what is going on and how warm it is. */
export const NationRow = memo(function NationRow({
  id,
  name,
  mark,
  relation,
  tension,
  treaties,
  isArmed,
  isLost,
  onPick,
}: NationRowProps) {
  const { t } = useTranslation();
  const news = [
    ...(isLost ? [t('conquest.atom.rowLost')] : []),
    ...(isArmed ? [t('conquest.atom.rowArmed')] : []),
    ...(tension > 0 ? [t(`conquest.world.rung.${RUNGS[tension]}`)] : []),
    ...(treaties ? treaties.split(' ').map((treaty) => t(`conquest.world.treaty.${treaty}`)) : []),
  ];
  return (
    <li className="nations-row">
      <button type="button" data-nation={id} onClick={() => onPick(id)}>
        <NationMark kind={mark} />
        <span className="nations-row-name">
          {name}
          {news.length > 0 && <small>{news.join(', ')}</small>}
        </span>
        <span className="nations-row-relation" data-side={relation < 0 ? 'low' : 'high'}>
          <span className="sr-only">{t('conquest.world.nations.relation')}: </span>
          {signed(relation)}
        </span>
      </button>
    </li>
  );
});
