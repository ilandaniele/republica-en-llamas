import { useTranslation } from 'react-i18next';
import { atomOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ConfirmOrder } from '../ConfirmOrder.js';
import { LaunchNeeds } from './LaunchNeeds.js';
import './atom.css';

/** The last thing a president can do to another country: it asks twice, and shows why it is off. */
export function LaunchOrder({ game, nation, name }: { game: ConquestState; nation: string; name: string }) {
  const { t } = useTranslation();
  const { warheads, lost } = atomOf(game);
  if (!warheads || lost.includes(nation)) return null;
  return (
    <section className="atom-launch">
      <h4>{t('conquest.atom.button')}</h4>
      <p>{t('conquest.atom.buttonHint')}</p>
      <LaunchNeeds game={game} nation={nation} />
      <ConfirmOrder
        game={game}
        action={{ type: 'atom', move: 'launch', nation }}
        question={t('conquest.atom.launchQuestion', { nation: name })}
        confirm={t('conquest.atom.launchConfirm')}
        cancel={t('conquest.atom.launchCancel')}
      >
        <strong>{t('conquest.world.atom.launch')}</strong>
        <small>{t('conquest.world.atomHint.launch')}</small>
      </ConfirmOrder>
    </section>
  );
}
