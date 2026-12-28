import { useTranslation } from 'react-i18next';
import { ASSASSINATION_THRESHOLD, crimeAround, robberyChance } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { PartyMark } from '../ConquestHud.js';
import { HudFigures } from '../help/HudFigures.js';
import { turnText } from '../labels.js';
import { IncomingNotice } from './atom/IncomingNotice.js';
import { isDangerous } from './crime.js';
import { figuresOf } from './hudFigures.js';
import { WalletWarning } from './Wallet.js';
import { standingOf } from './worldLabels.js';
import { useConquestStore } from '../conquestStore.js';
import { useWorldStore } from './worldStore.js';
import './worldHud.css';

/** One line over the map: the turn, who the player is and what they have left to spend. */
export function WorldHud({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const open = useWorldStore((s) => s.open);
  const lastTurn = useConquestStore((s) => s.lastTurn);
  const { player } = game;
  const standing = standingOf(t, game);
  const crime = crimeAround(game);
  const isLow = player.security < ASSASSINATION_THRESHOLD;
  return (
    <>
      <header className="world-hud">
        <h1>{turnText(t, game)}</h1>
        <p className="world-hud-who">
          <PartyMark game={game} />
          <strong>{player.name}</strong>
          {standing !== player.name && <span>{standing}</span>}
        </p>
        <HudFigures figures={figuresOf(t, game, lastTurn)} />
        <button
          type="button"
          className="conquest-icon-button world-hud-help"
          onClick={() => open('help')}
          aria-label={t('conquest.help.title')}
        >
          <span aria-hidden="true">?</span>
        </button>
      </header>
      <div className="world-hud-warnings">
        <IncomingNotice game={game} className="world-hud-warning" />
        <WalletWarning game={game} />
        {isLow && !game.isOver && (
          <p className="world-hud-warning" role="status">
            {t('conquest.hud.securityLow')}
          </p>
        )}
        {isDangerous(crime) && robberyChance(game) > 0 && !game.isOver && (
          <p className="world-hud-warning" role="status">
            {t('conquest.crime.warning')}
          </p>
        )}
      </div>
    </>
  );
}
