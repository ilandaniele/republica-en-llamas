import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS, SECURITY_HIRE_GAIN, hasGuards } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../../ActionButton.js';
import { EffectChips } from '../../EffectChips.js';
import { effectMarks } from '../../labels.js';
import { MeasuresPanel } from '../../national/MeasuresPanel.js';
import { SpentActions } from '../../OutcomeNotice.js';
import { VoterActions } from '../../voter/VoterActions.js';
import { TabList } from '../government/TabList.js';
import { tabId, tabPanelId } from '../government/tabIds.js';
import { useWorldStore } from '../worldStore.js';
import type { ActionGroup } from '../worldStore.js';
import { WayToTown } from '../abroad/WayToTown.js';
import { ActButton } from './ActButton.js';
import { ActionDots } from './ActionDots.js';
import { GROUP_ICONS, actionGroups, actsIn, isFreeCitizen } from './actionGroups.js';
import { ForceActions } from './ForceActions.js';
import { PoliticsActions } from './PoliticsActions.js';
import { TravelPlaces } from './TravelPlaces.js';
import { WorkActions } from './WorkActions.js';
import './actionDeck.css';

function HireGuards({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (!isFreeCitizen(game)) return null;
  return (
    <ActionButton game={game} action={{ type: 'hire_security' }} cost={CONQUEST_COSTS.security} icon="guards">
      <strong>{t(hasGuards(game) ? 'conquest.action.moreSecurity' : 'conquest.action.security')}</strong>
      <EffectChips marks={effectMarks(t, { security: SECURITY_HIRE_GAIN })} />
    </ActionButton>
  );
}

/** What each kind offers besides what depends on the place. */
const MORE: Partial<Record<ActionGroup, (game: ConquestState) => ReactNode>> = {
  abroad: (game) => <WayToTown game={game} />,
  work: (game) => <WorkActions game={game} />,
  people: (game) => game.household && isFreeCitizen(game) && <VoterActions game={game} />,
  politics: (game) => <PoliticsActions game={game} />,
  government: (game) => <MeasuresPanel game={game} />,
  force: (game) => <ForceActions game={game} />,
  care: (game) => <HireGuards game={game} />,
  move: (game) => <TravelPlaces game={game} />,
};

/** Everything the player can spend an action on, sorted by kind under tabs with a picture. */
export function ActionDeck({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const lastGroup = useWorldStore((s) => s.group);
  const showGroup = useWorldStore((s) => s.showGroup);
  const hasActions = game.actionPoints > 0;
  const groups = actionGroups(game).filter((group) => hasActions || group === 'move');
  const active = groups.find((group) => group === lastGroup) ?? groups[0];
  return (
    <section className="action-deck" aria-labelledby="action-deck-title">
      <header>
        <h3 id="action-deck-title">{t('conquest.play.actionsButton')}</h3>
        <ActionDots game={game} />
      </header>
      <SpentActions actionPoints={game.actionPoints} />
      {active && (
        <>
          <TabList
            className="deck-tabs"
            label={t('conquest.play.group.label')}
            tabs={groups.map((id) => ({ id, name: t(`conquest.play.group.${id}`), icon: GROUP_ICONS[id] }))}
            active={active}
            onChange={showGroup}
          />
          <div role="tabpanel" id={tabPanelId(active)} aria-labelledby={tabId(active)} className="deck-list">
            {actsIn(game, active).map((act) => (
              <ActButton key={act} game={game} act={act} />
            ))}
            {MORE[active]?.(game)}
          </div>
        </>
      )}
    </section>
  );
}
