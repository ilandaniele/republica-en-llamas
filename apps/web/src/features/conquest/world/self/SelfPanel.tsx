import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  costOfLiving,
  debtOf,
  fortuneUpkeep,
  jailOf,
  leadsResistance,
  openStories,
  turnsInside,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { partyName } from '../../labels.js';
import { ActsHere } from '../map/ActsHere.js';
import { PlaceList } from '../PlaceList.js';
import { cellName, roleName, storyName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';
import { GroupSection } from './GroupSection.js';
import { NextSteps } from './NextSteps.js';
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
  const { hero, arms } = game.world!;
  const places = useMemo(() => destinations(game), [game]);
  const stories = openStories(game);
  const isRebel = leadsResistance(game);
  const upkeep = fortuneUpkeep(game);
  const jail = jailOf(game);
  const debt = debtOf(game);
  const cost = costOfLiving(game);
  return (
    <div className="self-panel">
      <section aria-labelledby="self-name">
        <h3 id="self-name">{player.name}</h3>
        <p className="self-role">
          {isRebel ? roleName(t, game) : `${roleName(t, game)}, ${partyName(t, player.party, game)}`}
        </p>
        <dl className="self-traits">
          {(player.path !== 'none' || player.office === 'civilian') && (
            <Trait label={t('conquest.path.title')} value={t(`conquest.path.${player.path}`)} />
          )}
          <Trait label={t('conquest.world.ui.where')} value={cellName(t, hero.cell)} />
          {jail ? (
            <>
              <Trait label={t('conquest.world.jail.left')} value={turnsInside(game)} />
              <Trait label={t('conquest.world.jail.respect')} value={jail.respect} />
            </>
          ) : (
            <Trait
              label={t('conquest.world.ui.moves')}
              value={t(hero.moves ? 'conquest.world.ui.canMove' : 'conquest.world.ui.hasMoved')}
            />
          )}
          <Trait label={t('conquest.world.money.title')} value={player.funds} />
          {debt > 0 && <Trait label={t('conquest.world.money.debt')} value={debt} />}
          {cost > 0 && <Trait label={t('conquest.world.money.cost')} value={cost} />}
          <Trait label={t('conquest.hud.renown')} value={player.renown} />
          <Trait label={t('conquest.hud.security')} value={player.security} />
          {player.heat > 0 && <Trait label={t('conquest.world.ui.heat')} value={player.heat} />}
          {isRebel && <Trait label={t('conquest.world.ui.arms')} value={arms} />}
        </dl>
        {upkeep > 0 && <p className="self-hint">{t('conquest.world.ui.fortune', { funds: upkeep })}</p>}
      </section>
      <section aria-labelledby="self-here">
        <h3 id="self-here">{t('conquest.world.ui.here')}</h3>
        <div className="hero-actions-list">
          <ActsHere game={game} />
        </div>
      </section>
      <GroupSection game={game} />
      {stories.length > 0 && (
        <section aria-labelledby="self-stories">
          <h3 id="self-stories">{t('conquest.world.ui.stories')}</h3>
          <p className="self-hint">{t('conquest.world.ui.storiesHint')}</p>
          <PlaceList
            onPick={(cell) => showOnMap('hero', cell, cell)}
            places={stories.map((story) => ({
              cell: story.cell,
              name: storyName(t, story),
              detail: cellName(t, story.cell),
              kind: t('conquest.world.ui.newsIn', { count: Math.max(1, story.due - game.turn) }),
            }))}
          />
        </section>
      )}
      {!jail && (
        <section aria-labelledby="self-places">
          <h3 id="self-places">{t('conquest.world.ui.places')}</h3>
          <PlaceList
            onPick={(cell) => showOnMap('hero', cell, cell)}
            places={places.map(({ kind, cell, turns, acts }) => ({
              cell,
              turns,
              name: cellName(t, cell),
              detail: acts.map((act) => t(`conquest.world.act.${act}`)).join(', '),
              kind: t(`conquest.world.placeKind.${kind}`),
            }))}
          />
        </section>
      )}
      <NextSteps game={game} />
    </div>
  );
}

export default SelfPanel;
