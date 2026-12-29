import type { ConquestLogEntry, ConquestState, PoliticsLogEntry } from '@republica/game-engine';
import { partyName, provinceName } from '../labels.js';
import type { Translate } from '../labels.js';

const POLITICS_KINDS: ReadonlySet<string> = new Set<PoliticsLogEntry['kind']>([
  'presidential',
  'interim',
  'debate',
  'internal',
  'section',
  'left_party',
  'line',
  'pact_broken',
  'governor_race',
]);

export function isPoliticsEntry(entry: ConquestLogEntry): entry is PoliticsLogEntry {
  return POLITICS_KINDS.has(entry.kind);
}

const outcome = (won: boolean) => (won ? 'Won' : 'Lost');

/** One line of news about governments, campaigns and the player's party. */
export function politicsLogText(t: Translate, entry: PoliticsLogEntry, game: ConquestState): string {
  const { turn } = entry;
  switch (entry.kind) {
    case 'presidential':
    case 'interim':
      return t(`conquest.log.${entry.kind}`, {
        turn,
        name: entry.name,
        party: partyName(t, entry.party, game),
        share: entry.kind === 'presidential' ? Math.round(entry.share) : 0,
      });
    case 'debate':
      return t(`conquest.log.debate${outcome(entry.won)}`, { turn });
    case 'internal':
    case 'section':
      return t(`conquest.log.${entry.kind}${outcome(entry.won)}`, { turn, rival: entry.rival });
    case 'left_party':
      return t('conquest.log.left_party', { turn, party: entry.name ?? partyName(t, entry.party, game) });
    case 'line':
      return t('conquest.log.line', { turn, line: t(`conquest.line.${entry.line}`).toLowerCase() });
    case 'pact_broken':
      return t(`conquest.log.pact.${entry.reason}`, { turn, party: partyName(t, entry.party, game) });
    case 'governor_race':
      return t(`conquest.log.governor${outcome(entry.won)}`, {
        turn,
        name: entry.name,
        province: provinceName(entry.province),
      });
  }
}
