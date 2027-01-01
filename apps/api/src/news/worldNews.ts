import { parseTodaysWorld } from '@republica/game-engine';
import type { RealTopic, TodaysWorld } from '@republica/game-engine';
import { articlesOf, filesOfTheDay } from './gdelt.js';
import { DAY_MS } from '../time.js';
import { createTally } from './topics.js';

/** Older news than this is no longer today's: the game invents its own. */
const FRESH_DAYS = 3;

const dayOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** The oldest day a game may still begin with. */
export const oldestFreshDay = (now = Date.now()): string => dayOf(now - FRESH_DAYS * DAY_MS);

export const latestNewsSql = (oldestDay: string): string =>
  `select news from world_news where day >= ${oldestDay} order by day desc limit 1`;

export function readNews(news: string | null | undefined): TodaysWorld | null {
  return news ? parseTodaysWorld(JSON.parse(news)) : null;
}

export async function latestNews(db: D1Database): Promise<TodaysWorld | null> {
  const row = await db.prepare(latestNewsSql('?1')).bind(oldestFreshDay()).first<{ news: string }>();
  return readNews(row?.news);
}

/** Reads one file after another, so that only one is in memory; a broken one does not stop the rest. */
async function topicsOfTheDay(now: number): Promise<{ topics: RealTopic[]; articles: number }> {
  const tally = createTally();
  let articles = 0;
  for (const url of filesOfTheDay(now)) {
    try {
      for await (const article of articlesOf(url)) {
        tally.add(article);
        articles++;
      }
    } catch (error) {
      console.warn({ event: 'news_file_failed', url, message: String(error) });
    }
  }
  return { topics: tally.topics(), articles };
}

/** Keeps what the news of the last day talked about; a day without topics leaves the previous one. */
export async function refreshWorldNews(db: D1Database, now = Date.now()): Promise<void> {
  try {
    const { topics, articles } = await topicsOfTheDay(now);
    console.warn({ event: 'news_read', articles, topics });
    if (!topics.length) return;
    const day = dayOf(now - DAY_MS / 2);
    await db
      .prepare(
        `insert into world_news (day, news, created_at) values (?1, ?2, ?3)
         on conflict (day) do update set news = excluded.news, created_at = excluded.created_at`,
      )
      .bind(day, JSON.stringify({ day, topics } satisfies TodaysWorld), new Date(now).toISOString())
      .run();
  } catch (error) {
    console.error({ event: 'news_failed', message: String(error) });
  }
}
