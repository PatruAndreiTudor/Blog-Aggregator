import { title } from "node:process";
import { db } from "..";
import { feed_follows, posts, users } from "../schema";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";

export type dbPost = typeof posts.$inferInsert;

export async function createPost(post: dbPost): Promise<dbPost> {
  const [result] = await db
    .insert(posts)
    .values({
      title: post.title,
      url: post.url,
      description: post.description,
      published_at: post.published_at,
      feed_id: post.feed_id,
    })
    .onConflictDoNothing({ target: posts.url })
    .returning();
  return result;
}

export async function getPostsForUser(userId: string, numberOfPosts: number) {
  const result = await db
    .select({
      postId: posts.id,
      postCreated: posts.created_at,
      postsUpdated: posts.updated_at,
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.published_at,
      feedId: posts.feed_id,
    })
    .from(posts)
    .innerJoin(feed_follows, eq(posts.feed_id, feed_follows.feed_id))
    .where(eq(feed_follows.user_id, userId))
    .orderBy(sql`${posts.published_at} desc nulls last`)
    .limit(numberOfPosts);
  return result;
}
