import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ASSASSINATION_THRESHOLD,
  atomOf,
  crimeAround,
  robberyChance,
  turnActions,
  turnsUntilElection,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { PartyMark } from '../ConquestHud.js';
import { turnText } from '../labels.js';
import { isUnpopular } from '../presidency/approval.js';
import { IncomingNotice } from './atom/IncomingNotice.js';
import { alarmLevel, alarmText, isAlarming } from './atom/readings.js';
import { crimeText, isDangerous } from './crime.js';
import { WalletReading, WalletWarning } from './Wallet.js';
import { standingOf } from './worldLabels.js';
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
  const crime = crimeAround(game);
  const { alarm, dose } = atomOf(game);
  const isLow = player.security < ASSASSINATION_THRESHOLD;
  return (
    <header className="world-hud">
      <h1>{turnText(t, game)}</h1>
      <p className="world-hud-who">
        <PartyMark game={game} />
        <strong>{player.name}</strong>
        <span>{standingOf(t, game)}</span>
      </p>
      <dl>
        <Reading label={t('conquest.hud.actions')}>
          <span className="world-hud-actions" role="img" aria-label={`${actionPoints}/${total}`}>
            {Array.from({ length: Math.max(total, actionPoints) }, (_, index) => (
              <span key={index} data-left={index < actionPoints} />
            ))}
          </span>
        </Reading>
        <WalletReading game={game} />
        <Reading label={t('conquest.hud.renown')}>{player.renown}</Reading>
        <Reading label={t('conquest.hud.security')} isAlert={isLow}>
          {player.security}
        </Reading>
        <Reading label={t('conquest.crime.title')} isAlert={isDangerous(crime)}>
          {crimeText(t, crime)}
        </Reading>
        {game.presidency && (
          <Reading label={t('conquest.presidency.approval')} isAlert={isUnpopular(game.presidency.game)}>
            {Math.round(game.presidency.game.political.popularity)}%
          </Reading>
        )}
        {isAlarming(alarm) && (
          <Reading label={t('conquest.atom.alarm')} isAlert={alarmLevel(alarm) === 'edge'}>
            {alarmText(t, alarm)}
          </Reading>
        )}
        {dose > 0 && (
          <Reading label={t('conquest.atom.dose')} isAlert>
            {t('conquest.atom.doseValue', { value: Math.round(dose) })}
          </Reading>
        )}
        <Reading label={t('conquest.world.ui.elections')}>
          {until === 0 ? t('conquest.world.ui.now') : t('conquest.world.ui.inTurns', { count: until })}
        </Reading>
      </dl>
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
    </header>
  );
}
