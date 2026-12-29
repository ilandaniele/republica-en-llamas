import { useTranslation } from 'react-i18next';
import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { mainFaith } from './mainFaith.js';
import type { Standing } from './standings.js';

const FAITH_ICONS: Record<ReturnType<typeof mainFaith>, IconName> = {
  catholic: 'cross',
  evangelical: 'cross',
  orthodox: 'cross',
  muslim: 'moon',
  jewish: 'star',
  other: 'flame',
  none: 'circle',
};

/** What there is to know about a country at a glance: its faith and whether it has the bomb. */
export function NationFacts({ id, isArmed, isLost }: Standing) {
  const { t } = useTranslation();
  const faith = mainFaith(id);
  return (
    <ul className="nations-readings">
      <li>
        <Icon name={FAITH_ICONS[faith]} />
        <span className="sr-only">{t('conquest.world.nations.faith')}: </span>
        <span>{t(`conquest.world.faith.${faith}`)}</span>
      </li>
      <li data-danger={isArmed}>
        <Icon name="bomb" />
        <span>{t(isArmed ? 'conquest.atom.rowArmed' : 'conquest.world.nations.unarmed')}</span>
      </li>
      {isLost && (
        <li data-danger="true">
          <Icon name="skull" />
          <span>{t('conquest.atom.rowLost')}</span>
        </li>
      )}
    </ul>
  );
}
