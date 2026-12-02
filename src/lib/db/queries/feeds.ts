import { db } from "..";
import { feeds } from "../schema";
import { dbUser } from "./users";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { fetchFeed } from "../../../commands/fetchRSS";
import { createPost } from "./posts";

export type dbFeed = typeof feeds.$inferSelect;

export async function createFeed(
  name: string,
  url: string,
  user_id: string,
): Promise<dbFeed> {
  const [result] = await db
    .insert(feeds)
    .values({ name: name, url: url, user_id: user_id })
    .returning();
  return result;
}

export function printFeed(feed: dbFeed, user: dbUser) {
  console.log(`Feed ID: ${feed.id}`);
  console.log(`Feed Name: ${feed.name}`);
  console.log(`Feed URL: ${feed.url}`);
  console.log(`Feed Owner: ${user.name}`);
}

export async function getFeeds(): Promise<dbFeed[]> {
  const result = await db.select().from(feeds);
  return result;
}

export async function getFeedByUrl(url: string): Promise<dbFeed | undefined> {
  const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
  if (result) {
    return result;
  } else {
    return undefined;
  }
}

export async function markFeedFetched(feedId: string): Promise<void> {
  await db
    .update(feeds)
    .set({ lastFetchedAt: new Date(), updated_at: new Date() })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch(): Promise<dbFeed> {
  const [feed] = await db
    .select()
    .from(feeds)
    .orderBy(sql`${feeds.lastFetchedAt} asc nulls first`)
    .limit(1);
  return feed;
}

export async function scrapeFeeds() {
  console.log("Scraping feeds...");
  const feedToFetch = await getNextFeedToFetch();
  if (feedToFetch === null || feedToFetch === undefined) {
    throw new Error("No feeds found to be fetched!");
  }
  const fetched = await fetchFeed(feedToFetch.url);
  await markFeedFetched(feedToFetch.id);
  console.log(fetched.channel.item);
  for (const item of fetched.channel.item) {
    let publicationDate: Date | null = new Date(item.pubDate);
    if (Number.isNaN(publicationDate.getTime())) {
      publicationDate = null;
    }
    const post = {
      title: item.title,
      url: item.link,
      description: item.description,
      published_at: publicationDate,
      feed_id: feedToFetch.id,
    };
    await createPost(post);
  }
}
