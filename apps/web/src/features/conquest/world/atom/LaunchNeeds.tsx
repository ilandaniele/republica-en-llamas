import { useTranslation } from 'react-i18next';
import { LAUNCH_NEEDS, missingToLaunch } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';

const NOBODY = '';

/** Everything that has to be true before the button works, each with whether it already is. */
export function LaunchNeeds({ game, nation }: { game: ConquestState; nation: string | null }) {
  const { t } = useTranslation();
  const missing = missingToLaunch(game, nation ?? NOBODY);
  return (
    <ul className="atom-needs">
      {LAUNCH_NEEDS.map((need) => {
        const isMet = !missing.includes(need);
        return (
          <li key={need} data-met={isMet}>
            <Icon name={isMet ? 'check' : 'lock'} />
            <span>{t(`conquest.world.launchNeed.${need}`)}</span>
            <span className="sr-only">: {t(`conquest.atom.${isMet ? 'met' : 'unmet'}`)}</span>
          </li>
        );
      })}
    </ul>
  );
}
