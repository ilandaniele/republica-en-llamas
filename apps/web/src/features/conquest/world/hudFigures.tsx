import {
  ASSASSINATION_THRESHOLD,
  atomOf,
  crimeAround,
  turnActions,
  turnsUntilElection,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import type { HudFigure } from '../help/HudFigures.js';
import type { Translate } from '../labels.js';
import { isUnpopular } from '../presidency/approval.js';
import { alarmLevel, alarmText, isAlarming } from './atom/readings.js';
import { crimeText, isDangerous } from './crime.js';
import { WalletWord } from './Wallet.js';
import { isMoneyShort } from './worldLabels.js';

type ChangeSince = (figure: (state: ConquestState) => number) => number;

function ActionDots({ left, total }: { left: number; total: number }) {
  return (
    <span className="world-hud-actions" role="img" aria-label={`${left}/${total}`}>
      {Array.from({ length: Math.max(total, left) }, (_, index) => (
        <span key={index} data-left={index < left} />
      ))}
    </span>
  );
}

const approvalOf = ({ presidency }: ConquestState) => presidency?.game.political.popularity ?? 0;

const governmentFigures = ({ presidency }: ConquestState, change: ChangeSince): HudFigure[] =>
  presidency
    ? [
        {
          item: 'approval',
          value: `${Math.round(presidency.game.political.popularity)}%`,
          change: change((state) =>
            state.presidency ? approvalOf(state) : presidency.game.political.popularity,
          ),
          isAlert: isUnpopular(presidency.game),
        },
      ]
    : [];

/** The bomb only takes room when there is something to say about it. */
function atomFigures(t: Translate, game: ConquestState): HudFigure[] {
  const { alarm, dose } = atomOf(game);
  const alarmFigure: HudFigure = {
    item: 'alarm',
    value: alarmText(t, alarm),
    isAlert: alarmLevel(alarm) === 'edge',
  };
  const doseFigure: HudFigure = {
    item: 'dose',
    value: t('conquest.atom.doseValue', { value: Math.round(dose) }),
    isAlert: true,
  };
  return [...(isAlarming(alarm) ? [alarmFigure] : []), ...(dose > 0 ? [doseFigure] : [])];
}

/** What the line over the map shows this turn, in order. */
export function figuresOf(t: Translate, game: ConquestState, lastTurn: ConquestState | null): HudFigure[] {
  const change: ChangeSince = (figure) =>
    lastTurn ? Math.round(figure(game)) - Math.round(figure(lastTurn)) : 0;
  const { player, actionPoints } = game;
  const crime = crimeAround(game);
  const until = turnsUntilElection(game);
  return [
    { item: 'actions', value: <ActionDots left={actionPoints} total={turnActions(game)} /> },
    {
      item: 'money',
      value: (
        <>
          {player.funds} <WalletWord game={game} />
        </>
      ),
      change: change((state) => state.player.funds),
      isAlert: isMoneyShort(game),
    },
    { item: 'renown', value: player.renown, change: change((state) => state.player.renown) },
    {
      item: 'security',
      value: player.security,
      change: change((state) => state.player.security),
      isAlert: player.security < ASSASSINATION_THRESHOLD,
    },
    { item: 'crime', value: crimeText(t, crime), change: change(crimeAround), isAlert: isDangerous(crime) },
    ...governmentFigures(game, change),
    ...atomFigures(t, game),
    {
      item: 'elections',
      value: until === 0 ? t('conquest.world.ui.now') : t('conquest.world.ui.inTurns', { count: until }),
    },
  ];
}
