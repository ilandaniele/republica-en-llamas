import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { presidentialCard } from '@republica/game-engine';
import { AbandonButton } from './AbandonButton.js';
import { ActionBar } from './ActionBar.js';
import { CampaignSection, GoalBar } from './campaign/CampaignSection.js';
import { ChapterDialog } from './campaign/ChapterDialog.js';
import { GoalNotice } from './campaign/GoalNotice.js';
import { ConquestEnd } from './ConquestEnd.js';
import { ConquestHud } from './ConquestHud.js';
import { ConquestLog } from './ConquestLog.js';
import { ConquestSetup } from './ConquestSetup.js';
import { MapLegend } from '../../components/country-map/MapLegend.js';
import type { MapLens } from '../../components/country-map/map/mapLens.js';
import { OutcomeNotice } from './OutcomeNotice.js';
import { ProvincePanel } from './ProvincePanel.js';
import { BackLink } from './BackLink.js';
import { CloudStatus } from './cloud/CloudStatus.js';
import { SaveConflictDialog } from './cloud/SaveConflictDialog.js';
import { useCloudSave } from './cloud/useCloudSave.js';
import { useConquestStore } from './conquestStore.js';
import { ConquestMapView } from '../../components/country-map/map/ConquestMapView.js';
import { ProvincePicker } from '../../components/country-map/map/ProvincePicker.js';
import { CrisisBanner } from './national/CrisisBanner.js';
import { EconomyStrip } from './national/EconomyStrip.js';
import { OrderBar } from './orders/OrderBar.js';
import { useMapOrders } from './orders/useMapOrders.js';
import { EndTurnButton } from './politics/EndTurnButton.js';
import { HouseholdStrip } from './voter/HouseholdStrip.js';
import { OwnPresidency } from './presidency/OwnPresidency.js';
import { RetireButton } from './RetireButton.js';
import { TurnBanner } from './TurnBanner.js';
import { TurnCard } from './TurnCard.js';
import { TurnSteps } from './TurnSteps.js';
import { currentDeal, useTopOnNewTurn } from './turnDeal.js';
import { CountrySummary } from './world/CountrySummary.js';
import { PieceBar } from './world/map/PieceBar.js';
import { useWorldMap } from './world/map/useWorldMap.js';
import { WorldHud } from './world/WorldHud.js';
import { WorldMenu } from './world/WorldMenu.js';
import { WorldPanel } from './world/WorldPanel.js';
import './conquest.css';
import './national/national.css';
import './politics/politics.css';
import './trades/trades.css';
import './world/shell.css';

function ConquestGame() {
  const { t } = useTranslation();
  const game = useConquestStore((s) => s.game)!;
  const selected = useConquestStore((s) => s.selected);
  const order = useConquestStore((s) => s.order);
  const select = useConquestStore((s) => s.select);
  const orders = useMapOrders(game, order, select);
  const nationalCard = useMemo(() => presidentialCard(game), [game]);
  const deal = currentDeal(game, nationalCard);
  const closedChapter = useConquestStore((s) => s.closedChapters[0]);
  useTopOnNewTurn(game.turn);
  const map = useWorldMap(game);
  const [lens, setLens] = useState<MapLens>('party');
  const card = deal && <TurnCard game={game} nationalCard={nationalCard} deal={deal} />;
  const endTurn = <EndTurnButton game={game} />;
  const legend = <MapLegend game={game} lens={lens} />;
  return (
    <div className="conquest-screen" data-world={map ? true : undefined}>
      <div className="conquest-topbar">
        <BackLink />
        {!map && <CloudStatus />}
      </div>
      {map ? <WorldHud game={game} /> : <ConquestHud game={game} />}
      <CrisisBanner game={game} />
      {map && <GoalBar game={game} />}
      {!map && (
        <div className="conquest-strips">
          <HouseholdStrip game={game} />
          <EconomyStrip game={game} />
          <OwnPresidency game={game} />
        </div>
      )}
      <div className="conquest-layout">
        <div className="conquest-map-column">
          {map && <WorldMenu game={game} />}
          <ConquestMapView
            game={game}
            selected={selected}
            onSelect={select}
            orders={orders}
            world={map}
            lens={lens}
            onLens={setLens}
          />
          {(map || deal?.step === 1) && <TurnBanner key={game.turn} game={game} />}
          {order && !game.isOver && <OrderBar key={order.from} game={game} order={order} />}
          {lens !== 'party' && legend}
          {map && (
            <PieceBar game={game} map={map}>
              {endTurn}
            </PieceBar>
          )}
          {lens === 'party' && legend}
          {!closedChapter && <OutcomeNotice />}
        </div>
        <div className="conquest-side">
          <TurnSteps game={game} deal={deal} />
          {map && <CampaignSection game={game} />}
          {map && <HouseholdStrip game={game} />}
          {selected ? (
            <ProvincePanel game={game} id={selected} onClose={() => select(null)} />
          ) : (
            <section className="conquest-panel conquest-muted">
              <p>{t('conquest.panel.empty')}</p>
              {map && <ProvincePicker selected={null} onSelect={select} />}
            </section>
          )}
          {!game.isOver && <ActionBar game={game}>{!map && endTurn}</ActionBar>}
          <ConquestLog game={game} />
          {map && <CountrySummary game={game} />}
          {map && <CloudStatus />}
          <section className="conquest-panel" aria-labelledby="leave-title">
            <h2 id="leave-title" className="side-title">
              {t('conquest.help.group.game')}
            </h2>
            <RetireButton game={game} />
            <AbandonButton />
          </section>
        </div>
      </div>
      {card}
      {!deal &&
        !game.isOver &&
        (closedChapter ? (
          <ChapterDialog key={closedChapter} game={game} chapter={closedChapter} />
        ) : (
          <GoalNotice />
        ))}
      {map && <WorldPanel game={game} />}
      {game.isOver && <ConquestEnd game={game} />}
    </div>
  );
}

export default function ConquestScreen() {
  const hasGame = useConquestStore((s) => s.game !== null);
  const conflict = useCloudSave();
  return (
    <>
      {hasGame ? <ConquestGame /> : <ConquestSetup />}
      {conflict && <SaveConflictDialog conflict={conflict} />}
    </>
  );
}
