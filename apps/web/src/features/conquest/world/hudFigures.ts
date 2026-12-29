import {
  ASSASSINATION_THRESHOLD,
  atomOf,
  costOfLiving,
  crimeAround,
  crimeLevel,
  debtOf,
  nationalEconomy,
  turnsUntilElection,
  walletOf,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import type { HudFigure } from '../help/HudFigures.js';
import type { Translate } from '../labels.js';
import { economyReadings } from '../national/economyReadings.js';
import { isUnpopular } from '../presidency/approval.js';
import { alarmLevel, alarmText, isAlarming } from './atom/readings.js';
import { crimeText, isDangerous } from './crime.js';
import { isMoneyShort } from './worldLabels.js';

type Reading = (state: ConquestState) => number | undefined;

const FEW_GUARDS = 35;
const CRIME_TONES = { low: 'good', medium: 'warn', high: 'bad', extreme: 'bad' } as const;
const WALLET_TONES = { debt: 'bad', broke: 'bad', tight: 'warn', steady: 'good', rich: 'good' } as const;
const ECONOMY_ICONS = { inflation: 'priceTag', dollar: 'dollar', unemployment: 'briefcase' } as const;

/** How far a figure is from the end of the last turn. */
const changeSince =
  (game: ConquestState, lastTurn: ConquestState | null) =>
  (reading: Reading): number => {
    const now = reading(game);
    const before = lastTurn ? reading(lastTurn) : undefined;
    return now === undefined || before === undefined ? 0 : Math.round(now) - Math.round(before);
  };

const approvalOf: Reading = ({ presidency }) => presidency?.game.political.popularity;

function alarmFigure(t: Translate, game: ConquestState): HudFigure[] {
  const { alarm } = atomOf(game);
  if (!isAlarming(alarm)) return [];
  return [
    {
      item: 'alarm',
      icon: 'bomb',
      value: alarmText(t, alarm),
      tone: alarmLevel(alarm) === 'edge' ? 'bad' : 'warn',
    },
  ];
}

/** How the country is doing: the row of icons at the top. */
export function countryFigures(t: Translate, game: ConquestState, last: ConquestState | null): HudFigure[] {
  const change = changeSince(game, last);
  const economy = nationalEconomy(game);
  const crime = crimeAround(game);
  const approval = approvalOf(game);
  const until = turnsUntilElection(game);
  return [
    ...(economy ? economyReadings(t, economy) : []).map(({ id, value, tone }): HudFigure => ({
      item: id,
      icon: ECONOMY_ICONS[id],
      value,
      tone,
      change: change((state) => nationalEconomy(state)?.[id]),
      isWorseUp: true,
    })),
    {
      item: 'crime',
      icon: 'siren',
      value: t(`conquest.crime.level.${crimeLevel(crime)}`),
      tone: CRIME_TONES[crimeLevel(crime)],
      change: change(crimeAround),
      isWorseUp: true,
      note: isDangerous(crime) ? t('conquest.crime.warning') : crimeText(t, crime),
    },
    ...(approval === undefined
      ? []
      : [
          {
            item: 'approval',
            icon: 'thumbUp',
            value: `${Math.round(approval)}%`,
            tone: isUnpopular(game.presidency!.game) ? 'bad' : 'good',
            change: change(approvalOf),
          } satisfies HudFigure,
        ]),
    ...alarmFigure(t, game),
    {
      item: 'elections',
      icon: 'ballot',
      value: until ? t('conquest.play.electionIn', { count: until }) : t('conquest.play.electionNow'),
      note: until ? t('conquest.play.electionInLong', { count: until }) : t('conquest.world.ui.now'),
    },
  ];
}

function walletNote(t: Translate, game: ConquestState): string {
  const level = walletOf(game);
  const amounts = { cost: costOfLiving(game), debt: debtOf(game) };
  return t(`conquest.world.money.${isMoneyShort(game) ? 'warning' : 'level'}.${level}`, amounts);
}

function guardsTone(security: number): 'good' | 'warn' | 'bad' {
  if (security < ASSASSINATION_THRESHOLD) return 'bad';
  return security < FEW_GUARDS ? 'warn' : 'good';
}

/** What the player has: the coins beside their name. */
export function ownFigures(t: Translate, game: ConquestState, last: ConquestState | null): HudFigure[] {
  const change = changeSince(game, last);
  const { funds, renown, security } = game.player;
  const { dose } = atomOf(game);
  return [
    {
      item: 'money',
      icon: 'coins',
      value: funds,
      tone: WALLET_TONES[walletOf(game)],
      change: change(({ player }) => player.funds),
      note: walletNote(t, game),
    },
    { item: 'renown', icon: 'personStar', value: renown, change: change(({ player }) => player.renown) },
    {
      item: 'security',
      icon: 'guards',
      value: security,
      tone: guardsTone(security),
      change: change(({ player }) => player.security),
      ...(security < ASSASSINATION_THRESHOLD && { note: t('conquest.hud.securityLow') }),
    },
    ...(dose > 0
      ? [
          {
            item: 'dose',
            icon: 'radiation',
            value: Math.round(dose),
            tone: 'bad',
            note: t('conquest.atom.doseValue', { value: Math.round(dose) }),
          } satisfies HudFigure,
        ]
      : []),
  ];
}
