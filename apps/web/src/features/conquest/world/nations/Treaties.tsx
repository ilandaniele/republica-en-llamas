import { useTranslation } from 'react-i18next';
import type { Treaty } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { TREATY_ICONS } from './moves.js';

const TREATIES = Object.keys(TREATY_ICONS) as Treaty[];

/** The treaties there can be with a country, lit when they are signed. */
export function Treaties({ signed }: { signed: readonly Treaty[] }) {
  const { t } = useTranslation();
  return (
    <ul className="nations-treaties" aria-label={t('conquest.world.nations.treaties')}>
      {TREATIES.map((treaty) => {
        const isSigned = signed.includes(treaty);
        return (
          <li key={treaty} data-signed={isSigned}>
            <span className="nations-disc">
              <Icon name={TREATY_ICONS[treaty]} />
            </span>
            {t(`conquest.world.nations.treaty.${treaty}`)}
            <span className="sr-only">
              : {t(`conquest.world.nations.${isSigned ? 'signed' : 'unsigned'}`)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
