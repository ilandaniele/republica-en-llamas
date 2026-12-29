import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hasSayIn } from '@republica/game-engine';
import type { Area, ConquestState } from '@republica/game-engine';
import { AtomTab } from '../atom/AtomTab.js';
import { CongressTab } from './CongressTab.js';
import { DecreesTab } from './DecreesTab.js';
import { FaithTab } from './FaithTab.js';
import { TabList } from './TabList.js';
import { tabId, tabPanelId } from './tabIds.js';
import '../orders.css';
import './government.css';
import './congress.css';

const TABS = ['congress', 'decrees', 'faith', 'atom'] as const;
type Tab = (typeof TABS)[number];

const AREA_OF: Record<Tab, Area> = {
  congress: 'congress',
  decrees: 'rule',
  faith: 'rule',
  atom: 'atom',
};

/** Congress, emergency orders, religion and the bomb: the president decides, everyone else follows. */
export function GovernmentPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab | null>(null);
  const [isNewVote, setNewVote] = useState(false);
  const tabs = TABS.filter((id) => hasSayIn(game, AREA_OF[id]));
  const active = tabs.find((id) => id === tab) ?? tabs[0];
  if (!active) return null;
  const changeTab = (next: Tab) => {
    setTab(next);
    setNewVote(false);
  };
  const showVote = () => {
    setTab('congress');
    setNewVote(true);
  };
  return (
    <div className="gov-panel world-orders">
      <TabList
        label={t('conquest.world.government.tabs')}
        tabs={tabs.map((id) => ({ id, name: t(`conquest.world.government.tab.${id}`) }))}
        active={active}
        onChange={changeTab}
      />
      <div role="tabpanel" id={tabPanelId(active)} aria-labelledby={tabId(active)}>
        {active === 'congress' && <CongressTab game={game} isNewVote={isNewVote} onSent={showVote} />}
        {active === 'decrees' && <DecreesTab game={game} />}
        {active === 'faith' && <FaithTab game={game} onSent={showVote} />}
        {active === 'atom' && <AtomTab game={game} />}
      </div>
    </div>
  );
}

export default GovernmentPanel;
