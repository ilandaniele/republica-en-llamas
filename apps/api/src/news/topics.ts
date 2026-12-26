import { FLASHPOINTS, isRealTopic, nationOf } from '@republica/game-engine';
import type { FlashpointKind, RealTopic } from '@republica/game-engine';

/** What is read of an article: never its text, only its title, subjects and places. */
export interface Article {
  source: string;
  title: string;
  /** Subjects GDELT found in it, separated by semicolons. */
  themes: string;
  /** Countries it names, the most mentioned first. */
  nations: string[];
}

interface Vote {
  topic: RealTopic;
  sources: Set<string>;
}

interface Sign {
  title: RegExp;
  themes: RegExp;
}

/**
 * How each trouble shows up in the news. Coups are left to the game: a title does not tell one of today from
 * the trial of an old one.
 */
const SIGNS: Partial<Record<FlashpointKind, Sign>> = {
  oil_shock: {
    title:
      /\b(oil|crude|brent|opec\+?|gasoline|petrol|fuel)\b.*\b(surges?|soars?|jumps?|spikes?|climbs?|rises?|rising|hikes?|shortages?|cris[ei]s)\b/i,
    themes: /OIL|FUEL|GASOLINE/,
  },
  trade_war: {
    title: /\b(tariffs?|sanctions?|embargo|trade (war|dispute|tensions)|export (bans?|controls?|curbs?))\b/i,
    themes: /SANCTIONS|TRADE|TARIFF/,
  },
  border_clash: {
    title:
      /\b(attacks?|strikes?|missiles?|drones?|troops|clash(es)?|offensive|invasion|war|ceasefire|shelling|airstrikes?)\b/i,
    themes: /ARMEDCONFLICT|MILITARY|CEASEFIRE/,
  },
  debt_crisis: {
    title:
      /\b(debt crisis|debt restructuring|sovereign default|defaults? on|imf (bailout|loan|deal|program(me)?)|devaluation|currency (crisis|collapse))\b/i,
    themes: /DEBT|CURRENCY|IMF|ECON/,
  },
  epidemic: {
    title:
      /\b(outbreaks?|epidemic|pandemic|ebola|cholera|mpox|measles|bird flu|avian (flu|influenza)|dengue|marburg)\b/i,
    themes: /DISEASE|PANDEMIC|EPIDEMIC/,
  },
  bad_harvest: {
    title: /\b(drought|famine|crop (failure|losses)|(poor|failed) harvests?|food (crisis|shortages?))\b/i,
    themes: /DROUGHT|FOOD|AGRICULTURE|FAMINE/,
  },
  canal_block: {
    title:
      /\b(blocks?|blocked|blockade|mines?|seiz(es|ed)|ablaze|tankers?|ships?|shipping|vessels?|closes?|closed|closure)\b/i,
    themes: /MARITIME|SHIP|ECON|TRADE/,
  },
};

/** The country that guards each passage, which the title names better than the places in the text. */
const PASSAGES: readonly [RegExp, string][] = [
  [/\bhormuz\b/i, 'om'],
  [/\bsuez\b/i, 'eg'],
  [/\b(red sea|bab[- ]el[- ]mandeb)\b/i, 'ye'],
  [/\b(bosphorus|dardanelles)\b/i, 'tr'],
  [/\bpanama canal\b/i, 'pa'],
  [/\b(malacca|singapore) straits?\b|\bstraits? of (malacca|singapore)\b/i, 'sg'],
];

/** Media that have to agree before a topic counts. */
export const MIN_SOURCES = 4;
/** Two of every three media read are American, and most of what they tell is local. */
const HOME = 'us';
const HOME_WEIGHT = 1 / 3;

const byPower = (a: string, b: string): number => nationOf(b).power - nationOf(a).power || a.localeCompare(b);

function whereIs(kind: FlashpointKind, { title, nations }: Article): RealTopic | null {
  if (kind === 'canal_block') {
    const nation = PASSAGES.find(([name]) => name.test(title))?.[1];
    return nation ? { kind, nation } : null;
  }
  const [first, second] = FLASHPOINTS[kind].against ? nations.slice(0, 2).sort(byPower) : nations;
  if (!first) return null;
  const topic = { kind, nation: first, ...(FLASHPOINTS[kind].against && { rival: second }) };
  return isRealTopic(topic) ? topic : null;
}

const weightOf = ({ topic, sources }: Vote): number =>
  sources.size * (topic.nation === HOME && !topic.rival ? HOME_WEIGHT : 1);

/** Counts what the media of a day talk about, one vote per medium. */
export function createTally(minSources = MIN_SOURCES) {
  const votes = new Map<string, Vote>();
  return {
    add(article: Article): void {
      for (const [kind, { title, themes }] of Object.entries(SIGNS) as [FlashpointKind, Sign][]) {
        if (!title.test(article.title) || !themes.test(article.themes)) continue;
        const topic = whereIs(kind, article);
        if (!topic) continue;
        const key = `${kind} ${topic.nation} ${topic.rival ?? ''}`;
        const vote = votes.get(key) ?? { topic, sources: new Set<string>() };
        votes.set(key, vote);
        vote.sources.add(article.source);
      }
    },
    /** The main topic of each kind, the most talked about first. */
    topics(): RealTopic[] {
      const kinds = new Set<FlashpointKind>();
      return [...votes.values()]
        .filter((vote) => weightOf(vote) >= minSources)
        .sort((a, b) => weightOf(b) - weightOf(a))
        .map(({ topic }) => topic)
        .filter(({ kind }) => !kinds.has(kind) && kinds.add(kind));
    },
  };
}
