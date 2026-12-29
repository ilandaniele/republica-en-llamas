import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { hasSayIn } from '@republica/game-engine';
import type { Area, ConquestState } from '@republica/game-engine';
import { AtomTab } from '../atom/AtomTab.js';
import { CongressTab } from './CongressTab.js';
import { CountryTab } from './CountryTab.js';
import { DecreesTab } from './DecreesTab.js';
import { FaithTab } from './FaithTab.js';
import { TabList } from './TabList.js';
import { tabId, tabPanelId } from './tabIds.js';
import '../orders.css';
import './government.css';
import './congress.css';

const TABS = ['country', 'congress', 'decrees', 'faith', 'atom'] as const;
type Tab = (typeof TABS)[number];

const AREA_OF: Partial<Record<Tab, Area>> = {
  congress: 'congress',
  decrees: 'rule',
  faith: 'rule',
  atom: 'atom',
};

/** How the country is doing, Congress, emergency orders, religion and the bomb: the president decides, everyone else follows. */
export function GovernmentPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('country');
  const [isNewVote, setNewVote] = useState(false);
  const tabs = TABS.filter((id) => {
    const area = AREA_OF[id];
    return !area || hasSayIn(game, area);
  });
  if (tabs.length === 1) return <CountryTab game={game} />;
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
        active={tab}
        onChange={changeTab}
      />
      <div role="tabpanel" id={tabPanelId(tab)} aria-labelledby={tabId(tab)}>
        {tab === 'country' && <CountryTab game={game} />}
        {tab === 'congress' && <CongressTab game={game} isNewVote={isNewVote} onSent={showVote} />}
        {tab === 'decrees' && <DecreesTab game={game} />}
        {tab === 'faith' && <FaithTab game={game} onSent={showVote} />}
        {tab === 'atom' && <AtomTab game={game} />}
      </div>
    </div>
  );
}

export default GovernmentPanel;
