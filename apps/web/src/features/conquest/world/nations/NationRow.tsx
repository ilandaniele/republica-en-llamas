import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { RUNGS } from '@republica/game-engine';
import type { Treaty } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { signed } from '../../labels.js';
import { NationMark } from './NationMark.js';
import { TREATY_ICONS } from './moves.js';
import type { Standing } from './standings.js';

type NationRowProps = Pick<
  Standing,
  'id' | 'name' | 'mark' | 'relation' | 'tension' | 'isArmed' | 'isLost'
> & {
  /** Joined, so that a row with nothing new is not drawn again. */
  treaties: string;
  onPick: (id: string) => void;
};

/** One country in the list: its mark, its name, what is going on, what was signed and how warm it is. */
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
    ...(tension > 0 ? [t(`conquest.world.rung.${RUNGS[tension]}`)] : []),
  ];
  const badges: { icon: IconName; text: string }[] = [
    ...(treaties ? (treaties.split(' ') as Treaty[]) : []).map((treaty) => ({
      icon: TREATY_ICONS[treaty],
      text: t(`conquest.world.treaty.${treaty}`),
    })),
    ...(isArmed ? [{ icon: 'bomb' as const, text: t('conquest.atom.rowArmed') }] : []),
  ];
  return (
    <li className="nations-row">
      <button type="button" data-nation={id} onClick={() => onPick(id)}>
        <NationMark kind={mark} />
        <span className="nations-row-name">
          {name}
          {news.length > 0 && <small>{news.join(', ')}</small>}
        </span>
        {badges.length > 0 && (
          <span className="nations-row-badges">
            {badges.map(({ icon, text }) => (
              <span key={icon} title={text}>
                <Icon name={icon} />
                <span className="sr-only">{text}. </span>
              </span>
            ))}
          </span>
        )}
        <span className="nations-row-relation" data-side={relation < 0 ? 'low' : 'high'}>
          <span className="sr-only">{t('conquest.world.nations.relation')}: </span>
          {signed(relation)}
        </span>
      </button>
    </li>
  );
});
