import { nationOfFips } from './countries.js';
import type { Article } from './topics.js';
import { zipLines } from './zipLines.js';

const HOUR_MS = 3_600_000;
const HOURS = 24;
const MAX_ZIP_BYTES = 20_000_000;
const TIMEOUT_MS = 30_000;

/** Columns of GDELT's Global Knowledge Graph 2.1, described in its codebook. */
const SOURCE = 3;
const THEMES = 7;
const LOCATIONS = 9;
const EXTRAS = 26;
/** GDELT files a plain "Congo" under Brazzaville, though the news mostly mean the larger one. */
const KINSHASA = 'cd';

const unescape = (text: string): string =>
  text
    .replace(/&#x([\da-f]{1,5});/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replaceAll('&amp;', '&');

function nationsIn(locations: string): string[] {
  const mentions = new Map<string, number>();
  for (const place of locations.split(';')) {
    const [, name, code = ''] = place.split('#');
    const nation = name === 'Congo' ? KINSHASA : nationOfFips(code);
    if (nation) mentions.set(nation, (mentions.get(nation) ?? 0) + 1);
  }
  return [...mentions].sort((a, b) => b[1] - a[1]).map(([nation]) => nation);
}

export function parseArticle(line: string): Article | null {
  const columns = line.split('\t');
  const title = /<PAGE_TITLE>(.*?)<\/PAGE_TITLE>/.exec(columns[EXTRAS] ?? '')?.[1];
  if (!title) return null;
  return {
    source: columns[SOURCE]!,
    title: unescape(title),
    themes: columns[THEMES]!,
    nations: nationsIn(columns[LOCATIONS]!),
  };
}

/** One file an hour of the last day. GDELT publishes one every fifteen minutes, some minutes late. */
export function filesOfTheDay(now: number): string[] {
  const lastHour = Math.floor(now / HOUR_MS) - 1;
  return Array.from({ length: HOURS }, (_, hour) => {
    const stamp = new Date((lastHour - hour) * HOUR_MS).toISOString().replace(/\D/g, '').slice(0, 14);
    return `https://data.gdeltproject.org/gdeltv2/${stamp}.gkg.csv.zip`;
  });
}

/** Reads the articles of one file; a missing one is not rare, and has nothing in it. */
export async function* articlesOf(url: string): AsyncGenerator<Article> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok || Number(response.headers.get('Content-Length')) > MAX_ZIP_BYTES) {
    await response.body?.cancel();
    return;
  }
  for await (const line of zipLines(await response.arrayBuffer())) {
    const article = parseArticle(line);
    if (article) yield article;
  }
}
