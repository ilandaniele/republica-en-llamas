import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { heroMoves, leadsResistance } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { officeName, partyName } from '../../labels.js';
import { ActsHere } from '../map/PieceBar.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';
import { destinations } from './destinations.js';
import './self.css';

function Trait({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Who the player is, what they can do right here and where else there is something to do. */
export function SelfPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { player } = game;
  const { hero, arms, outlaw } = game.world!;
  const places = useMemo(() => destinations(game), [game]);
  const isRebel = leadsResistance(game);
  return (
    <div className="self-panel">
      <section aria-labelledby="self-name">
        <h3 id="self-name">{player.name}</h3>
        <p className="self-role">
          {isRebel
            ? t(outlaw ? 'conquest.world.ui.outlaw' : 'conquest.world.ui.resistance')
            : `${officeName(t, player.office)}, ${partyName(t, player.party, game)}`}
        </p>
        <dl className="self-traits">
          <Trait label={t('conquest.world.ui.where')} value={cellName(t, hero.cell)} />
          <Trait label={t('conquest.world.ui.moves')} value={`${hero.moves}/${heroMoves(game)}`} />
          <Trait label={t('conquest.hud.funds')} value={player.funds} />
          <Trait label={t('conquest.hud.renown')} value={player.renown} />
          <Trait label={t('conquest.hud.security')} value={player.security} />
          {player.heat > 0 && <Trait label={t('conquest.world.ui.heat')} value={player.heat} />}
          {isRebel && <Trait label={t('conquest.world.ui.arms')} value={arms} />}
        </dl>
      </section>
      <section aria-labelledby="self-here">
        <h3 id="self-here">{t('conquest.world.ui.here')}</h3>
        <ActsHere game={game} />
      </section>
      <section aria-labelledby="self-places">
        <h3 id="self-places">{t('conquest.world.ui.places')}</h3>
        <ul className="self-places">
          {places.map(({ kind, cell, turns, acts }) => (
            <li key={cell}>
              <button type="button" onClick={() => showOnMap('hero', cell, cell)}>
                <span>
                  <strong>{cellName(t, cell)}</strong>
                  <span>{acts.map((act) => t(`conquest.world.act.${act}`)).join(', ')}</span>
                </span>
                <span className="self-place-time">
                  {t(`conquest.world.placeKind.${kind}`)}
                  <span>{t('conquest.world.ui.turns', { count: turns })}</span>
                </span>
                <Icon name="chevronRight" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default SelfPanel;
