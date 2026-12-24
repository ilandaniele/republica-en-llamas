import { useTranslation } from 'react-i18next';
import { DECREES, DECREE_RULES, decreeError, holdsPresidency, inForce } from '@republica/game-engine';
import type { ConquestState, Decree } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { nationChips } from '../../labels.js';
import { OrderButton } from '../OrderButton.js';
import { worldErrorText } from '../worldLabels.js';

const ICONS: Record<Decree, IconName> = {
  close_borders: 'lock',
  close_airspace: 'xCircle',
  mobilization: 'shield',
  curfew: 'siren',
  national_address: 'mic',
  evacuation: 'arrowRight',
};

function DecreeOrder({ game, decree }: { game: ConquestState; decree: Decree }) {
  const { t } = useTranslation();
  const until = game.world!.decrees[decree] ?? 0;
  if (inForce(game, decree))
    return (
      <p className="gov-in-force">
        <Icon name="check" />
        {t('conquest.world.government.until', { turn: until })}
      </p>
    );
  if (!holdsPresidency(game)) return null;
  if (decreeError(game, decree) === 'not_ready')
    return <p>{t('conquest.world.government.again', { turn: until + DECREE_RULES[decree].rest + 1 })}</p>;
  return (
    <OrderButton game={game} action={{ type: 'decree', decree }}>
      {t('conquest.world.government.sign')}
      <span className="sr-only"> {t(`conquest.world.decree.${decree}`)}</span>
    </OrderButton>
  );
}

function DecreeRow({ game, decree }: { game: ConquestState; decree: Decree }) {
  const { t } = useTranslation();
  const { once, perTurn, turns } = DECREE_RULES[decree];
  const isActive = inForce(game, decree);
  const effects = [
    { key: 'once', effect: once },
    { key: 'perTurn', effect: perTurn },
  ];
  return (
    <li className="gov-decree" data-active={isActive}>
      <Icon name={ICONS[decree]} />
      <div>
        <h4>{t(`conquest.world.decree.${decree}`)}</h4>
        <p>{t(`conquest.world.decreeHint.${decree}`)}</p>
        <dl>
          {effects.map(
            ({ key, effect }) =>
              effect && (
                <div key={key}>
                  <dt>{t(`conquest.world.government.${key}`)}:</dt>
                  <dd>{nationChips(t, effect).join(', ')}</dd>
                </div>
              ),
          )}
        </dl>
      </div>
      <div className="gov-decree-order">
        {!isActive && <p>{t('conquest.world.government.lasts', { count: turns })}</p>}
        <DecreeOrder game={game} decree={decree} />
      </div>
    </li>
  );
}

/** Orders the president signs alone, each with its price and how long it lasts. */
export function DecreesTab({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const isPresident = holdsPresidency(game);
  const isSpent = isPresident && game.actionPoints <= 0;
  return (
    <section className="gov-decrees" data-spent={isSpent} aria-labelledby="gov-decrees-title">
      <h3 id="gov-decrees-title">{t('conquest.world.government.decreesTitle')}</h3>
      {!isPresident && <p>{t('conquest.world.government.decreesOther')}</p>}
      {isSpent && <p>{worldErrorText(t, 'no_action_points')}</p>}
      <ul>
        {DECREES.map((decree) => (
          <DecreeRow key={decree} game={game} decree={decree} />
        ))}
      </ul>
    </section>
  );
}
