import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ASSASSINATION_THRESHOLD,
  leadsResistance,
  turnActions,
  turnsUntilElection,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { PartyMark } from '../ConquestHud.js';
import { officeName } from '../labels.js';
import './worldHud.css';

function Reading({
  label,
  children,
  isAlert = false,
}: {
  label: string;
  children: ReactNode;
  isAlert?: boolean;
}) {
  return (
    <div data-alert={isAlert || undefined}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** One line over the map: the turn, who the player is and what they have left to spend. */
export function WorldHud({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { player, actionPoints } = game;
  const total = turnActions(game);
  const until = turnsUntilElection(game);
  const isLow = player.security < ASSASSINATION_THRESHOLD;
  const role = leadsResistance(game) ? t('conquest.world.ui.outlaw') : officeName(t, player.office);
  return (
    <header className="world-hud">
      <h1>{t('conquest.hud.turn', { turn: game.turn, limit: game.turnLimit })}</h1>
      <p className="world-hud-who">
        <PartyMark game={game} />
        <strong>{player.name}</strong>
        <span>{role}</span>
      </p>
      <dl>
        <Reading label={t('conquest.hud.actions')}>
          <span className="world-hud-actions" role="img" aria-label={`${actionPoints}/${total}`}>
            {Array.from({ length: Math.max(total, actionPoints) }, (_, index) => (
              <span key={index} data-left={index < actionPoints} />
            ))}
          </span>
        </Reading>
        <Reading label={t('conquest.hud.funds')}>{player.funds}</Reading>
        <Reading label={t('conquest.hud.renown')}>{player.renown}</Reading>
        <Reading label={t('conquest.hud.security')} isAlert={isLow}>
          {player.security}
        </Reading>
        <Reading label={t('conquest.world.ui.elections')}>
          {until === 0 ? t('conquest.world.ui.now') : t('conquest.world.ui.inTurns', { count: until })}
        </Reading>
      </dl>
      {isLow && !game.isOver && (
        <p className="world-hud-warning" role="status">
          {t('conquest.hud.securityLow')}
        </p>
      )}
    </header>
  );
}
