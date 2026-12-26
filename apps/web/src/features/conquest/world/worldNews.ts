import type { ConquestLogEntry } from '@republica/game-engine';
import { provinceName } from '../labels.js';
import type { Translate } from '../labels.js';
import { nationName } from './worldLabels.js';

type WorldEntry = Extract<ConquestLogEntry, { kind: 'world' }>;

const NAMED = ['unit', 'tech', 'faith', 'bill', 'scar', 'decree'] as const;

/** What happened in the living world, told in one line. */
export function worldNewsText(t: Translate, entry: WorldEntry): string {
  const names = Object.fromEntries(
    NAMED.map((kind) => [kind, entry[kind] ? t(`conquest.world.${kind}.${entry[kind]}`) : '']),
  );
  return t(`conquest.world.news.${entry.news}`, {
    ...names,
    turn: entry.turn,
    province: entry.province ? provinceName(entry.province) : '',
    nation: entry.nation ? nationName(entry.nation) : '',
    rival: entry.rival ? nationName(entry.rival) : '',
    yes: entry.yes ?? 0,
    no: entry.no ?? 0,
  });
}
