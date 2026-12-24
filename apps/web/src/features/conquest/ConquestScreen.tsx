import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { economicVote, presidentialCard } from '@republica/game-engine';
import { AbandonButton } from './AbandonButton.js';
import { ActionBar } from './ActionBar.js';
import { ConquestEnd } from './ConquestEnd.js';
import { ConquestHud, ElectionLine } from './ConquestHud.js';
import { ConquestLog } from './ConquestLog.js';
import { ConquestSetup } from './ConquestSetup.js';
import { MapLegend } from '../../components/country-map/MapLegend.js';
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
import { GovernmentLine } from './politics/GovernmentLine.js';
import { HouseholdStrip } from './voter/HouseholdStrip.js';
import { PresidencyStrip } from './presidency/PresidencyStrip.js';
import { RetireButton } from './RetireButton.js';
import { SettledCards } from './SettledCards.js';
import { useSidePanelLayout } from './layout.js';
import { TurnBanner } from './TurnBanner.js';
import { TurnCard } from './TurnCard.js';
import { currentDeal, useDealInView } from './turnDeal.js';
import { CrimeReport } from './world/CrimeReport.js';
import { PieceBar } from './world/map/PieceBar.js';
import { useWorldMap } from './world/map/useWorldMap.js';
import { WorldHud } from './world/WorldHud.js';
import { WorldMenu } from './world/WorldMenu.js';
import { WorldPanel } from './world/WorldPanel.js';
import './conquest.css';
import './national/national.css';
import './politics/politics.css';
import './trades/trades.css';

function ConquestGame() {
  const { t } = useTranslation();
  const game = useConquestStore((s) => s.game)!;
  const selected = useConquestStore((s) => s.selected);
  const order = useConquestStore((s) => s.order);
  const select = useConquestStore((s) => s.select);
  const orders = useMapOrders(game, order, select);
  const nationalCard = useMemo(() => presidentialCard(game), [game]);
  const docked = useSidePanelLayout();
  const deal = currentDeal(game, nationalCard);
  const table = useDealInView(deal);
  const map = useWorldMap(game);
  const card = deal && <TurnCard game={game} nationalCard={nationalCard} deal={deal} docked={docked} />;
  const endTurn = <EndTurnButton game={game} />;
  const strips = (
    <div className="conquest-strips">
      <HouseholdStrip game={game} />
      <EconomyStrip game={game} />
      <CrimeReport game={game} />
      {game.presidency && (
        <PresidencyStrip
          game={game.presidency.game}
          showInflation={false}
          wallet={Math.round(economicVote(game, game.player.party!))}
        />
      )}
    </div>
  );
  return (
    <div className="conquest-screen" data-world={map ? true : undefined}>
      <div className="conquest-topbar">
        <BackLink />
        {!map && <CloudStatus />}
      </div>
      {map ? <WorldHud game={game} /> : <ConquestHud game={game} />}
      <CrisisBanner game={game} />
      {!map && strips}
      <div ref={table} className="conquest-layout" data-dealt={deal ? true : undefined}>
        <div className="conquest-map-column">
          {map && <WorldMenu game={game} />}
          <ConquestMapView game={game} selected={selected} onSelect={select} orders={orders} world={map} />
          {(map || deal?.step === 1) && <TurnBanner key={game.turn} game={game} />}
          {order && !game.isOver && <OrderBar key={order.from} game={game} order={order} />}
          {map && (
            <PieceBar game={game} map={map}>
              {endTurn}
            </PieceBar>
          )}
          <MapLegend game={game} />
        </div>
        <div className="conquest-side">
          {docked && card}
          {!card && <SettledCards game={game} />}
          {selected ? (
            <ProvincePanel game={game} id={selected} onClose={() => select(null)} />
          ) : (
            <section className="conquest-panel conquest-muted">
              <p>{t('conquest.panel.empty')}</p>
              {map && <ProvincePicker selected={null} onSelect={select} />}
            </section>
          )}
          {!game.isOver && !(docked && card) && <ActionBar game={game}>{!map && endTurn}</ActionBar>}
          <ConquestLog game={game} />
          {map && (
            <>
              <section className="conquest-panel" aria-label={t('conquest.world.ui.country')}>
                <GovernmentLine game={game} />
                <ElectionLine game={game} />
              </section>
              {strips}
            </>
          )}
          {map && <CloudStatus />}
          <RetireButton game={game} />
          <AbandonButton />
        </div>
      </div>
      {!docked && card}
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
