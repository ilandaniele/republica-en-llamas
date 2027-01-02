import { useTranslation } from 'react-i18next';
import {
  costOfLiving,
  debtOf,
  energyOf,
  fortuneUpkeep,
  jailOf,
  leadsResistance,
  openStories,
  turnsInside,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { HeroFace } from '../../character/HeroFace.js';
import { partyName } from '../../labels.js';
import { PlaceList } from '../PlaceList.js';
import { cellName, roleName, storyName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';
import { LivesAbroad } from '../abroad/LivesAbroad.js';
import { GroupSection } from './GroupSection.js';
import { NextSteps } from './NextSteps.js';
import './self.css';

function Trait({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Who the player is, how they live and what is still ahead of them. */
export function SelfPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { player } = game;
  const { hero, arms } = game.world!;
  const stories = openStories(game);
  const isRebel = leadsResistance(game);
  const upkeep = fortuneUpkeep(game);
  const jail = jailOf(game);
  const debt = debtOf(game);
  const cost = costOfLiving(game);
  return (
    <div className="self-panel">
      <section aria-labelledby="self-name">
        <div className="self-card">
          <HeroFace game={game} fallback={null} />
          <div>
            <h3 id="self-name">{player.name}</h3>
            <p className="self-role">
              {isRebel ? roleName(t, game) : `${roleName(t, game)}, ${partyName(t, player.party, game)}`}
            </p>
          </div>
        </div>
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
          <Trait label={t('conquest.play.short.energy')} value={energyOf(game)} />
          {player.heat > 0 && <Trait label={t('conquest.world.ui.heat')} value={player.heat} />}
          {isRebel && <Trait label={t('conquest.world.ui.arms')} value={arms} />}
        </dl>
        {upkeep > 0 && <p className="self-hint">{t('conquest.world.ui.fortune', { funds: upkeep })}</p>}
      </section>
      <GroupSection game={game} />
      <LivesAbroad game={game} />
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
      <NextSteps game={game} />
    </div>
  );
}

export default SelfPanel;
