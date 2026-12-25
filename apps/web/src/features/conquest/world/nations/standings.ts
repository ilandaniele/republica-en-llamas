import { BORDERING_NATIONS, NATIONS, atomOf, isArmed, isAtWarWith, tiesWith } from '@republica/game-engine';
import type { ConquestState, Nation, Treaty } from '@republica/game-engine';
import { nationName } from '../worldLabels.js';

/** What a country is to Argentina right now, the most pressing first. */
export const MARKS = ['war', 'tense', 'treaty', 'friend', 'neutral'] as const;
export type Mark = (typeof MARKS)[number];

export const FILTERS = ['all', 'tense', 'treaty', 'key', 'armed'] as const;
export type NationFilter = (typeof FILTERS)[number];

/** Rung from which a quarrel is a serious conflict. */
const TENSE_RUNG = 3;
const FRIEND_RELATION = 40;
const POWER_OF_NOTE = 7;

export interface Standing extends Pick<Nation, 'id' | 'lon' | 'lat' | 'power'> {
  name: string;
  relation: number;
  tension: number;
  treaties: readonly Treaty[];
  mark: Mark;
  /** It has the atomic bomb. */
  isArmed: boolean;
  /** A bomb erased its capital. */
  isLost: boolean;
}

/** The names in the player's language: slow to build, so it is done once per language. */
export const nationNames = (language: string): ReadonlyMap<string, string> =>
  new Map(NATIONS.map(({ id }) => [id, nationName(id, language)]));

function markOf(
  isAtWar: boolean,
  { relation, tension, treaties }: Pick<Standing, 'relation' | 'tension' | 'treaties'>,
): Mark {
  if (isAtWar) return 'war';
  if (tension >= TENSE_RUNG) return 'tense';
  if (treaties.length) return 'treaty';
  return relation >= FRIEND_RELATION ? 'friend' : 'neutral';
}

const byImportance = (a: Standing, b: Standing): number =>
  MARKS.indexOf(a.mark) - MARKS.indexOf(b.mark) ||
  b.tension - a.tension ||
  b.power - a.power ||
  a.name.localeCompare(b.name);

/** Every country and how it stands, the ones that matter the most first. */
export function standingsOf(game: ConquestState, names: ReadonlyMap<string, string>): Standing[] {
  const { lost } = atomOf(game);
  return NATIONS.map(({ id, lon, lat, power }) => {
    const standing = {
      ...{ id, lon, lat, power },
      name: names.get(id)!,
      ...tiesWith(game, id),
      isArmed: isArmed(game, id),
      isLost: lost.includes(id),
    };
    return { ...standing, mark: markOf(isAtWarWith(game, id), standing) };
  }).sort(byImportance);
}

const MATCHES: Record<NationFilter, (standing: Standing) => boolean> = {
  all: () => true,
  tense: ({ tension }) => tension > 0,
  treaty: ({ treaties }) => treaties.length > 0,
  key: ({ id, power }) => BORDERING_NATIONS.includes(id) || power >= POWER_OF_NOTE,
  armed: (standing) => standing.isArmed,
};

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

export function findNations(standings: readonly Standing[], filter: NationFilter, query: string): Standing[] {
  const wanted = plain(query);
  return standings.filter((standing) => MATCHES[filter](standing) && plain(standing.name).includes(wanted));
}
