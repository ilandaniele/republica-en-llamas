import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { GoalBar } from '../campaign/CampaignSection.js';
import { CloudStatus } from '../cloud/CloudStatus.js';
import { useCloudSyncStore } from '../cloud/cloudSync.js';
import { useConquestStore } from '../conquestStore.js';
import { HudFigures } from '../help/HudFigures.js';
import { turnText } from '../labels.js';
import { IncomingNotice } from './atom/IncomingNotice.js';
import { countryFigures } from './hudFigures.js';
import { CountryDetails } from './CountryDetails.js';
import { useWorldStore } from './worldStore.js';
import './worldHud.css';

/** Over the map: the turn, the next goal, how the country is doing and the options. */
export function WorldHud({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const open = useWorldStore((s) => s.open);
  const lastTurn = useConquestStore((s) => s.lastTurn);
  const isUnsaved = useCloudSyncStore((s) => s.status === 'failed');
  return (
    <>
      <header className="world-hud">
        <h1>
          <button
            type="button"
            className="world-hud-turn"
            aria-haspopup="dialog"
            onClick={() => open('turn')}
          >
            {turnText(t, game)}
            <Icon name="caretDown" />
          </button>
        </h1>
        <GoalBar game={game} />
        <button
          type="button"
          className="conquest-icon-button world-hud-options"
          aria-haspopup="dialog"
          onClick={() => open('options')}
          aria-label={t('conquest.play.options.title')}
        >
          <Icon name="gear" />
        </button>
        <HudFigures
          kind="country"
          figures={countryFigures(t, game, lastTurn)}
          details={(item) => <CountryDetails game={game} item={item} />}
        />
      </header>
      {isUnsaved && <CloudStatus />}
      <IncomingNotice game={game} className="world-hud-warning" />
    </>
  );
}
