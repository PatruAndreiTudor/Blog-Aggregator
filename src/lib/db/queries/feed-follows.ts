import { db } from "..";
import { feed_follows, feeds, users } from "../schema";
import { dbUser } from "./users";
import { and, eq } from "drizzle-orm";

export async function createFeedFollow(user_id: string, feed_id: string) {
  const [result] = await db
    .insert(feed_follows)
    .values({ user_id: user_id, feed_id: feed_id })
    .returning();
  const joinedResult = await db
    .select({
      feedFollowsId: feed_follows.id,
      feedFollowsCreated: feed_follows.created_at,
      feedFollowsUpdated: feed_follows.updated_at,
      userName: users.name,
      feedName: feeds.name,
    })
    .from(feed_follows)
    .innerJoin(feeds, eq(feed_follows.feed_id, feeds.id))
    .innerJoin(users, eq(feed_follows.user_id, users.id))
    .where(eq(feed_follows.id, result.id));
  return joinedResult;
}

export async function getFeedFollowsForUser(user: string) {
  const result = await db
    .select({
      feedFollowsId: feed_follows.id,
      feedFollowsCreated: feed_follows.created_at,
      feedFollowsUpdated: feed_follows.updated_at,
      feedsName: feeds.name,
      userName: users.name,
    })
    .from(feed_follows)
    .innerJoin(feeds, eq(feed_follows.feed_id, feeds.id))
    .innerJoin(users, eq(feed_follows.user_id, users.id))
    .where(eq(users.name, user));
  return result;
}

export async function deleteFeed(feedId: string, userId: string) {
  await db
    .delete(feed_follows)
    .where(
      and(eq(feed_follows.feed_id, feedId), eq(feed_follows.user_id, userId)),
    );
}
