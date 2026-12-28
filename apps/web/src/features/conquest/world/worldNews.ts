import { MAX_STAGE } from '@republica/game-engine';
import type { ConquestLogEntry, ConquestState, Flashpoint } from '@republica/game-engine';
import { provinceName } from '../labels.js';
import type { Translate } from '../labels.js';
import { unitName } from './unitNames.js';
import { nationName } from './worldLabels.js';

type WorldEntry = Extract<ConquestLogEntry, { kind: 'world' }>;

const NAMED = ['tech', 'faith', 'bill', 'scar', 'decree', 'flash'] as const;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The headline of some trouble abroad, by how bad it got. */
export const headlineText = (
  t: Translate,
  { kind, nation, rival, stage }: Pick<Flashpoint, 'kind' | 'nation' | 'rival' | 'stage'>,
): string =>
  capital(
    t(`conquest.world.headline.${kind}_${Math.min(stage, MAX_STAGE)}`, {
      nation: nationName(nation),
      rival: rival ? nationName(rival) : '',
    }),
  );

function entryUnit(t: Translate, game: ConquestState, { unit, flag, badge, nation }: WorldEntry): string {
  if (!unit) return '';
  if (!flag) return t(`conquest.world.unit.${unit}`);
  return unitName(t, game, {
    type: unit,
    side: flag,
    ...(badge !== undefined && { badge }),
    ...(nation && { nation }),
  });
}

/** What happened in the living world, told in one line. */
export function worldNewsText(t: Translate, entry: WorldEntry, game: ConquestState): string {
  const names = Object.fromEntries(
    NAMED.map((kind) => [kind, entry[kind] ? t(`conquest.world.${kind}.${entry[kind]}`) : '']),
  );
  return t(`conquest.world.news.${entry.news}`, {
    ...names,
    unit: entryUnit(t, game, entry),
    headline:
      entry.flash && entry.nation
        ? headlineText(t, { ...entry, kind: entry.flash, nation: entry.nation, stage: entry.stage ?? 1 })
        : '',
    turn: entry.turn,
    chapter: entry.chapter ? t(`conquest.saga.chapter.${entry.chapter}`) : '',
    province: entry.province ? provinceName(entry.province) : '',
    nation: entry.nation ? nationName(entry.nation) : '',
    rival: entry.rival ? nationName(entry.rival) : '',
    yes: entry.yes ?? 0,
    no: entry.no ?? 0,
  });
}
