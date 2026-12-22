import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { economicVote, presidentialCard } from '@republica/game-engine';
import { AbandonButton } from './AbandonButton.js';
import { ActionBar } from './ActionBar.js';
import { ConquestEnd } from './ConquestEnd.js';
import { ConquestHud } from './ConquestHud.js';
import { ConquestLog } from './ConquestLog.js';
import { ConquestSetup } from './ConquestSetup.js';
import { EventCardModal } from './EventCardModal.js';
import { MapLegend } from './MapLegend.js';
import { ProvincePanel } from './ProvincePanel.js';
import { BackLink } from './BackLink.js';
import { CloudStatus } from './cloud/CloudStatus.js';
import { OutdatedNotice } from './cloud/OutdatedNotice.js';
import { SaveConflictDialog } from './cloud/SaveConflictDialog.js';
import { useCloudSave } from './cloud/useCloudSave.js';
import { useConquestStore } from './conquestStore.js';
import { ConquestMapView } from './map/ConquestMapView.js';
import { CrisisBanner } from './national/CrisisBanner.js';
import { EconomyStrip } from './national/EconomyStrip.js';
import { OrderBar } from './orders/OrderBar.js';
import { useMapOrders } from './orders/useMapOrders.js';
import { EndTurnButton } from './politics/EndTurnButton.js';
import { PresidencyStrip } from './presidency/PresidencyStrip.js';
import { PresidentialCardModal } from './presidency/PresidentialCardModal.js';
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
  const act = useConquestStore((s) => s.act);
  const orders = useMapOrders(game, order, select);
  const nationalCard = useMemo(() => presidentialCard(game), [game]);
  return (
    <div className="conquest-screen">
      <div className="conquest-topbar">
        <BackLink />
        <CloudStatus />
      </div>
      <OutdatedNotice game={game} />
      <ConquestHud game={game} />
      <CrisisBanner game={game} />
      <EconomyStrip game={game} />
      {game.presidency && (
        <PresidencyStrip
          game={game.presidency.game}
          showInflation={false}
          wallet={Math.round(economicVote(game, game.player.party!))}
        />
      )}
      <div className="conquest-layout">
        <div className="conquest-map-column">
          <ConquestMapView game={game} selected={selected} onSelect={select} orders={orders} />
          {order && !game.isOver && <OrderBar key={order.from} game={game} order={order} />}
          <MapLegend game={game} />
        </div>
        <div className="conquest-side">
          {selected ? (
            <ProvincePanel game={game} id={selected} onClose={() => select(null)} />
          ) : (
            <p className="conquest-panel conquest-muted">{t('conquest.panel.empty')}</p>
          )}
          {!game.isOver && (
            <ActionBar game={game}>
              <EndTurnButton game={game} />
            </ActionBar>
          )}
          <ConquestLog game={game} />
          <AbandonButton />
        </div>
      </div>
      {game.pendingEvent && !game.isOver && <EventCardModal game={game} />}
      {nationalCard && !game.pendingEvent && !game.isOver && (
        <PresidentialCardModal
          key={nationalCard.id}
          card={nationalCard}
          game={game.presidency!.game}
          session
          onDecide={(decision) => act({ type: 'presidential_decision', decision })}
        />
      )}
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
