import { deflateRawSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nationOfFips } from '../news/countries.js';
import { articlesOf, filesOfTheDay, parseArticle } from '../news/gdelt.js';
import { MIN_SOURCES, createTally } from '../news/topics.js';
import type { Article } from '../news/topics.js';
import { latestNews, refreshWorldNews } from '../news/worldNews.js';
import { zipLines } from '../news/zipLines.js';
import { createTestDb } from './d1.js';

const NOW = Date.UTC(2026, 11, 27, 4);
const DAY_MS = 86_400_000;

/** A zip with one file, laid out as GDELT publishes them. */
function zipOf(text: string, name = 'day.csv'): ArrayBuffer {
  const packed = deflateRawSync(Buffer.from(text));
  const local = Buffer.alloc(30 + name.length);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(name.length, 26);
  local.write(name, 30);
  const central = Buffer.alloc(46 + name.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt32LE(packed.length, 20);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt32LE(local.length + packed.length, 16);
  const file = Buffer.concat([local, packed, central, end]);
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer;
}

function line(source: string, title: string, themes: string, places: [name: string, code: string][]): string {
  const columns = Array<string>(27).fill('');
  columns[3] = source;
  columns[7] = themes;
  columns[9] = places.map(([name, code]) => `1#${name}#${code}#${code}#0#0#${code}`).join(';');
  columns[26] = `<PAGE_LINKS></PAGE_LINKS><PAGE_TITLE>${title}</PAGE_TITLE>`;
  return columns.join('\t');
}

const RUSSIA: [string, string] = ['Russia', 'RS'];
const UKRAINE: [string, string] = ['Ukraine', 'UP'];
const war = (source: string) =>
  line(source, 'Missiles hit Kyiv', 'ARMEDCONFLICT;KILL', [UKRAINE, UKRAINE, RUSSIA]);

const article = (part: Partial<Article>): Article => ({
  source: 'a.test',
  title: '',
  themes: '',
  nations: [],
  ...part,
});

function topicsFrom(part: Partial<Article>, media = MIN_SOURCES) {
  const tally = createTally();
  for (let i = 0; i < media; i++) tally.add(article({ ...part, source: `${i}.test` }));
  return tally.topics();
}

async function linesOf(zip: ArrayBuffer) {
  const lines: string[] = [];
  for await (const one of zipLines(zip)) lines.push(one);
  return lines;
}

afterEach(() => vi.unstubAllGlobals());

describe('countries of the news', () => {
  it('reads FIPS codes, never the ISO ones they look like', () => {
    expect(['RS', 'UP', 'CH', 'SZ', 'GM', 'US', 'AS'].map(nationOfFips)).toEqual([
      'ru',
      'ua',
      'cn',
      'ch',
      'de',
      'us',
      'au',
    ]);
    expect(['BD', 'AR', 'XX', '', 'TW'].map(nationOfFips)).toEqual([null, null, null, null, null]);
  });
});

describe('zipped files', () => {
  it('gives the text line by line, across chunks and accents', async () => {
    const rows = Array.from({ length: 5000 }, (_, row) => `fila ${row} ñandú`);
    expect(await linesOf(zipOf(rows.join('\n')))).toEqual(rows);
  });

  it('refuses what is not a zip', async () => {
    await expect(linesOf(new TextEncoder().encode('<html>'.repeat(20)).buffer)).rejects.toThrow('Not a zip');
  });
});

describe('articles', () => {
  it('keeps the title, the subjects and the countries by how much they are named', () => {
    const row = line('a.test', 'Troops &#x2013; a &amp; b', 'MILITARY', [RUSSIA, UKRAINE, UKRAINE]);
    expect(parseArticle(row)).toEqual({
      source: 'a.test',
      title: 'Troops – a & b',
      themes: 'MILITARY',
      nations: ['ua', 'ru'],
    });
  });

  it('takes a plain Congo for the one the news mean', () => {
    const nations = (name: string) => parseArticle(line('a', 'Ebola', '', [[name, 'CF']]))!.nations;
    expect([nations('Congo'), nations('Brazzaville, Congo')]).toEqual([['cd'], ['cg']]);
  });

  it('skips rows without a title', () => {
    expect(parseArticle('broken')).toBeNull();
    expect(parseArticle('')).toBeNull();
  });

  it('asks for one file an hour of the last day, on the hour', () => {
    const files = filesOfTheDay(NOW + 5000);
    expect(files).toHaveLength(24);
    expect(files[0]).toBe('https://data.gdeltproject.org/gdeltv2/20261227030000.gkg.csv.zip');
    expect(files[23]).toBe('https://data.gdeltproject.org/gdeltv2/20261226040000.gkg.csv.zip');
  });

  it('has nothing to read in a missing or oversized file', async () => {
    const count = async (response: Response) => {
      vi.stubGlobal('fetch', async () => response);
      let articles = 0;
      for await (const _ of articlesOf('https://news.test/')) articles++;
      return articles;
    };
    expect(await count(new Response('', { status: 404 }))).toBe(0);
    expect(await count(new Response('x', { headers: { 'Content-Length': '99000000' } }))).toBe(0);
    expect(await count(new Response(zipOf([war('a'), war('b')].join('\n'))))).toBe(2);
  });
});

describe('topics of a day', () => {
  it.each([
    ['Missiles hit Kyiv', 'ARMEDCONFLICT', ['ua', 'ru'], { kind: 'border_clash', nation: 'ru', rival: 'ua' }],
    ['US tariffs on China', 'TAX_TRADE', ['cn', 'us'], { kind: 'trade_war', nation: 'cn', rival: 'us' }],
    ['Ebola outbreak grows', 'TAX_DISEASE', ['cd', 'ug'], { kind: 'epidemic', nation: 'cd' }],
    ['Tanker hits mine near Hormuz', 'MARITIME', ['ir'], { kind: 'canal_block', nation: 'om' }],
    ['Oil prices soar', 'ECON_OILPRICE', ['sa'], { kind: 'oil_shock', nation: 'sa' }],
    ['Famine looms after drought', 'FOOD_SECURITY', ['in'], { kind: 'bad_harvest', nation: 'in' }],
    ['Ghana asks for IMF bailout', 'ECON_DEBT', ['pk'], { kind: 'debt_crisis', nation: 'pk' }],
  ])('reads "%s"', (title, themes, nations, topic) => {
    expect(topicsFrom({ title, themes, nations })).toEqual([topic]);
  });

  it.each([
    [
      'a word without its subject',
      { title: 'War of the roses returns to TV', themes: 'ARTS', nations: ['gb', 'fr'] },
    ],
    ['a price that falls', { title: 'Oil prices fall', themes: 'ECON_OILPRICE', nations: ['sa'] }],
    ['a war of one country', { title: 'Troops attack', themes: 'ARMEDCONFLICT', nations: ['ng'] }],
    ['a coup, which may be an old one', { title: 'Coup trial opens', themes: 'MILITARY', nations: ['br'] }],
    [
      'a country where it makes no sense',
      { title: 'Oil prices soar', themes: 'ECON_OILPRICE', nations: ['uy'] },
    ],
  ])('ignores %s', (_name, part) => {
    expect(topicsFrom(part)).toEqual([]);
  });

  it('needs several media to agree, and counts each one once', () => {
    const part = { title: 'Ebola outbreak', themes: 'TAX_DISEASE', nations: ['cd'] };
    expect(topicsFrom(part, MIN_SOURCES - 1)).toEqual([]);
    const tally = createTally();
    for (let i = 0; i < 20; i++) tally.add(article(part));
    expect(tally.topics()).toEqual([]);
  });

  it('asks more of the country most of the media are from', () => {
    const part = { title: 'Measles outbreak', themes: 'TAX_DISEASE', nations: ['us'] };
    expect(topicsFrom(part, MIN_SOURCES * 2)).toEqual([]);
    expect(topicsFrom(part, MIN_SOURCES * 3)).toEqual([{ kind: 'epidemic', nation: 'us' }]);
  });

  it('keeps the main topic of each kind, the most talked about first', () => {
    const tally = createTally();
    const vote = (nation: string, media: number) => {
      for (let i = 0; i < media; i++)
        tally.add(article({ source: `${i}`, title: 'Ebola outbreak', themes: 'DISEASE', nations: [nation] }));
    };
    vote('ug', 5);
    vote('cd', 9);
    for (let i = 0; i < 12; i++) tally.add({ ...parseArticle(war(`${i}`))! });
    expect(tally.topics().map(({ kind, nation }) => [kind, nation])).toEqual([
      ['border_clash', 'ru'],
      ['epidemic', 'cd'],
    ]);
  });
});

describe('the news of the day', () => {
  let db: D1Database;
  const TOPICS = [{ kind: 'border_clash', nation: 'ru', rival: 'ua' }];
  const publish = (respond: (url: string) => Response) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => respond(url)),
    );

  beforeEach(() => {
    db = createTestDb();
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    return () => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    };
  });

  it('keeps the topics under the day they happened, once however often it runs', async () => {
    publish((url) => new Response(zipOf(war(`${url.slice(-20)}.test`))));
    await refreshWorldNews(db, NOW);
    await refreshWorldNews(db, NOW);
    expect(await latestNews(db)).toEqual({ day: '2026-12-26', topics: TOPICS });
    const { results } = await db.prepare('select day from world_news').all();
    expect(results).toHaveLength(1);
  });

  it('goes on past a broken file, and leaves the last good day when there is nothing', async () => {
    publish((url) => new Response(url.includes('2703') ? 'broken' : zipOf(war(url))));
    await refreshWorldNews(db, NOW);
    publish(() => new Response('', { status: 503 }));
    await refreshWorldNews(db, NOW + DAY_MS);
    expect((await latestNews(db))?.day).toBe('2026-12-26');
  });

  it('forgets news too old to be of today', async () => {
    publish((url) => new Response(zipOf(war(url))));
    await refreshWorldNews(db, NOW - 5 * DAY_MS);
    expect(await latestNews(db)).toBeNull();
  });
});
