import type { ConquestLogEntry, LifeLogEntry } from '@republica/game-engine';
import { provinceName } from '../labels.js';
import type { Translate } from '../labels.js';

const LIFE_KINDS: ReadonlySet<string> = new Set<LifeLogEntry['kind']>([
  'trade',
  'strike',
  'expose',
  'stream',
]);

export function isLifeEntry(entry: ConquestLogEntry): entry is LifeLogEntry {
  return LIFE_KINDS.has(entry.kind);
}

/** One line of news about the player's trades. */
export function lifeLogText(t: Translate, entry: LifeLogEntry): string {
  const { turn } = entry;
  switch (entry.kind) {
    case 'trade':
      return t('conquest.log.trade', { turn, trade: t(`conquest.path.${entry.trade}`).toLowerCase() });
    case 'strike':
      return t(`conquest.log.strike.${entry.step}`, { turn, province: provinceName(entry.province) });
    case 'expose':
      return t('conquest.log.expose', { turn, province: provinceName(entry.province) });
    case 'stream':
      return t(`conquest.log.stream.${entry.viral ? 'viral' : 'cancelled'}`, { turn });
  }
}
