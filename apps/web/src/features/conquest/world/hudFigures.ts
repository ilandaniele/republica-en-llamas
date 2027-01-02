import {
  ASSASSINATION_THRESHOLD,
  TIRED,
  atomOf,
  nationalUnrest,
  provincesOnTheBrink,
  purchasingPower,
  unrestLevel,
  costOfLiving,
  crimeAround,
  crimeLevel,
  debtOf,
  energyOf,
  hasGuards,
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

const EXPOSED = 35;
const HALF_WAY = 50;
const CRIME_TONES = { low: 'good', medium: 'warn', high: 'bad', extreme: 'bad' } as const;
const WALLET_TONES = { debt: 'bad', broke: 'bad', tight: 'warn', steady: 'good', rich: 'good' } as const;
const UNREST_TONES = { calm: 'good', protest: 'warn', riot: 'bad', revolt: 'bad' } as const;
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

function economyNotes(t: Translate, game: ConquestState) {
  const loss = Math.round((1 - purchasingPower(game)) * 100);
  return {
    inflation: loss > 0 ? t('conquest.country.priceLoss', { loss }) : t('conquest.country.priceSafe'),
    dollar: undefined,
    unemployment: t('conquest.country.unemployment'),
  };
}

function unrestFigure(t: Translate, game: ConquestState, change: number): HudFigure {
  const unrest = nationalUnrest(game);
  const brink = provincesOnTheBrink(game);
  const level = unrestLevel({ unrest });
  return {
    item: 'unrest',
    icon: 'fist',
    value: t(`conquest.play.unrest.${level}`),
    tone: brink ? 'bad' : UNREST_TONES[level],
    change,
    isWorseUp: true,
    note: brink ? t('conquest.country.brink', { count: brink }) : t('conquest.country.noBrink'),
  };
}

/** How the country is doing: the row of icons at the top. */
export function countryFigures(t: Translate, game: ConquestState, last: ConquestState | null): HudFigure[] {
  const change = changeSince(game, last);
  const economy = nationalEconomy(game);
  const crime = crimeAround(game);
  const approval = approvalOf(game);
  const until = turnsUntilElection(game);
  const notes = economyNotes(t, game);
  return [
    ...(economy ? economyReadings(t, economy) : []).map(({ id, value, tone }): HudFigure => ({
      item: id,
      icon: ECONOMY_ICONS[id],
      value,
      tone,
      change: change((state) => nationalEconomy(state)?.[id]),
      isWorseUp: true,
      ...(notes[id] && { note: notes[id] }),
    })),
    unrestFigure(t, game, change(nationalUnrest)),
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
      note: until ? t('conquest.hud.electionIn', { count: until }) : t('conquest.world.ui.now'),
    },
  ];
}

function walletNote(t: Translate, game: ConquestState): string {
  const level = walletOf(game);
  const amounts = { cost: costOfLiving(game), debt: debtOf(game) };
  return t(`conquest.world.money.${isMoneyShort(game) ? 'warning' : 'level'}.${level}`, amounts);
}

function safetyTone(security: number): 'good' | 'warn' | 'bad' {
  if (security < ASSASSINATION_THRESHOLD) return 'bad';
  return security < EXPOSED ? 'warn' : 'good';
}

function safetyNote(t: Translate, game: ConquestState): string {
  if (game.player.security < ASSASSINATION_THRESHOLD) return t('conquest.hud.securityLow');
  return t(hasGuards(game) ? 'conquest.hud.guarded' : 'conquest.hud.unguarded');
}

function energyTone(energy: number): 'good' | 'warn' | 'bad' {
  if (energy < TIRED) return 'bad';
  return energy < HALF_WAY ? 'warn' : 'good';
}

/** What the player has: the coins beside their name. */
export function ownFigures(t: Translate, game: ConquestState, last: ConquestState | null): HudFigure[] {
  const change = changeSince(game, last);
  const { funds, renown, security } = game.player;
  const { dose } = atomOf(game);
  const energy = energyOf(game);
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
      icon: hasGuards(game) ? 'guards' : 'shield',
      value: security,
      tone: safetyTone(security),
      change: change(({ player }) => player.security),
      note: safetyNote(t, game),
    },
    {
      item: 'energy',
      icon: 'battery',
      value: energy,
      tone: energyTone(energy),
      change: change(energyOf),
      ...(energy < TIRED && { note: t('conquest.hud.tired') }),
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
