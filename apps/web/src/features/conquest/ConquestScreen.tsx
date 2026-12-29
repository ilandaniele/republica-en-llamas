import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { presidentialCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionBar } from './ActionBar.js';
import { CampaignSection } from './campaign/CampaignSection.js';
import { ChapterDialog } from './campaign/ChapterDialog.js';
import { GoalNotice } from './campaign/GoalNotice.js';
import { ConquestEnd } from './ConquestEnd.js';
import { ConquestHud } from './ConquestHud.js';
import { ConquestLog } from './ConquestLog.js';
import { ConquestSetup } from './ConquestSetup.js';
import type { SetupRequest } from './ConquestSetup.js';
import { MapLegend } from '../../components/country-map/MapLegend.js';
import type { MapLens } from '../../components/country-map/map/mapLens.js';
import { OutcomeNotice } from './OutcomeNotice.js';
import { ProvincePanel } from './ProvincePanel.js';
import { BackLink } from './BackLink.js';
import { CloudStatus } from './cloud/CloudStatus.js';
import { GamesDialog } from './cloud/GamesDialog.js';
import { offerGames, useOfferedGames } from './cloud/offeredGames.js';
import { SaveConflictDialog } from './cloud/SaveConflictDialog.js';
import { useCloudSave } from './cloud/useCloudSave.js';
import { useConquestStore } from './conquestStore.js';
import { useAuth } from '../../hooks/useAuth.js';
import { PLAY_PATH } from '../../lib/paths.js';
import { ConquestMapView } from '../../components/country-map/map/ConquestMapView.js';
import { ProvincePicker } from '../../components/country-map/map/ProvincePicker.js';
import { CrisisBanner } from './national/CrisisBanner.js';
import { EconomyStrip } from './national/EconomyStrip.js';
import { OrderBar } from './orders/OrderBar.js';
import { useMapOrders } from './orders/useMapOrders.js';
import { EndTurnButton } from './politics/EndTurnButton.js';
import { HouseholdStrip } from './voter/HouseholdStrip.js';
import { OwnPresidency } from './presidency/OwnPresidency.js';
import { AbandonButton } from './AbandonButton.js';
import { Guide } from './guide/Guide.js';
import { useGuideStore } from './guide/guideStore.js';
import { HudFigures } from './help/HudFigures.js';
import { useIsDesk } from './layout.js';
import { RetireButton } from './RetireButton.js';
import { TurnBanner } from './TurnBanner.js';
import { TurnCard } from './TurnCard.js';
import { TurnSteps } from './TurnSteps.js';
import { currentDeal, useTopOnNewTurn } from './turnDeal.js';
import { CountrySummary } from './world/CountrySummary.js';
import { PieceBar } from './world/map/PieceBar.js';
import { useWorldMap } from './world/map/useWorldMap.js';
import { ownFigures } from './world/hudFigures.js';
import { ProvinceChip } from './world/ProvinceChip.js';
import { WorldHud } from './world/WorldHud.js';
import { WorldMenu } from './world/WorldMenu.js';
import { WorldPanel } from './world/WorldPanel.js';
import './conquest.css';
import './national/national.css';
import './politics/politics.css';
import './trades/trades.css';
import './world/shell.css';

/** The way out of a game without the living world, which has its own options. */
function LeaveSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <section className="conquest-panel" aria-labelledby="leave-title">
      <h2 id="leave-title" className="side-title">
        {t('conquest.help.group.game')}
      </h2>
      <RetireButton game={game} />
      <AbandonButton />
    </section>
  );
}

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
  const isDesk = useIsDesk();
  const lastTurn = useConquestStore((s) => s.lastTurn);
  const guideStep = useGuideStore((s) => s.step);
  const isFree = !deal && !game.isOver;
  const [lens, setLens] = useState<MapLens>('party');
  const card = deal && <TurnCard game={game} nationalCard={nationalCard} deal={deal} />;
  const endTurn = <EndTurnButton game={game} />;
  const legend = <MapLegend game={game} lens={lens} />;
  return (
    <div
      className="conquest-screen"
      data-world={map ? true : undefined}
      data-guide={(isFree && guideStep) || undefined}
    >
      {map ? (
        <WorldHud game={game} />
      ) : (
        <>
          <div className="conquest-topbar">
            <BackLink />
            <CloudStatus />
          </div>
          <ConquestHud game={game} />
        </>
      )}
      <CrisisBanner game={game} />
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
            <>
              {isFree && !closedChapter && <Guide game={game} />}
              {!isDesk && !guideStep && <ProvinceChip />}
              <HudFigures kind="yours" figures={ownFigures(t, game, lastTurn)} />
              <PieceBar game={game} map={map}>
                {endTurn}
              </PieceBar>
            </>
          )}
          {lens === 'party' && (!map || isDesk) && legend}
          {!closedChapter && <OutcomeNotice />}
        </div>
        {(!map || isDesk) && (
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
            {!map && !game.isOver && <ActionBar game={game}>{endTurn}</ActionBar>}
            <ConquestLog game={game} />
            {map ? <CountrySummary game={game} /> : <LeaveSection game={game} />}
          </div>
        )}
      </div>
      {card}
      {isFree &&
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
  const { state } = useLocation() as { state: SetupRequest | null };
  const conflict = useCloudSave();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isOffered = useOfferedGames((s) => s.isOffered);
  const showsGames = user && !conflict && !state?.fresh && (state?.games || isOffered);
  const leaveGames = (next: SetupRequest) => {
    offerGames(false);
    void navigate(PLAY_PATH, { replace: true, state: { ...state, games: false, ...next } });
  };
  return (
    <>
      {hasGame && !state?.fresh ? <ConquestGame /> : <ConquestSetup />}
      {showsGames && (
        <GamesDialog
          isOffer={!state?.games}
          onClose={() => leaveGames({})}
          onNew={() => leaveGames({ fresh: hasGame })}
        />
      )}
      {conflict && <SaveConflictDialog conflict={conflict} />}
    </>
  );
}
