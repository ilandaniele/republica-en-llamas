import { useTranslation } from 'react-i18next';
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
import { useConquestStore } from './conquestStore.js';
import { ConquestMapView } from './map/ConquestMapView.js';
import './conquest.css';

function ConquestGame() {
  const { t } = useTranslation();
  const game = useConquestStore((s) => s.game)!;
  const selected = useConquestStore((s) => s.selected);
  const select = useConquestStore((s) => s.select);
  return (
    <div className="conquest-screen">
      <div className="conquest-topbar">
        <BackLink />
      </div>
      <ConquestHud game={game} />
      <div className="conquest-layout">
        <div className="conquest-map-column">
          <ConquestMapView game={game} selected={selected} onSelect={select} />
          <MapLegend game={game} />
        </div>
        <div className="conquest-side">
          {selected ? (
            <ProvincePanel game={game} id={selected} onClose={() => select(null)} />
          ) : (
            <p className="conquest-panel conquest-muted">{t('conquest.panel.empty')}</p>
          )}
          {!game.isOver && <ActionBar game={game} />}
          <ConquestLog game={game} />
          <AbandonButton />
        </div>
      </div>
      {game.pendingEvent && !game.isOver && <EventCardModal game={game} />}
      {game.isOver && <ConquestEnd game={game} />}
    </div>
  );
}

export default function ConquestScreen() {
  const hasGame = useConquestStore((s) => s.game !== null);
  return hasGame ? <ConquestGame /> : <ConquestSetup />;
}
