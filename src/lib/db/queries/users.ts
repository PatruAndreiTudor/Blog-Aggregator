import { db } from "../index";
import { users } from "../schema";
import { eq } from "drizzle-orm";

export type dbUser = typeof users.$inferSelect;

export async function createUser(name: string): Promise<dbUser> {
  const [result] = await db.insert(users).values({ name: name }).returning();
  return result;
}

export async function getUser(name: string): Promise<dbUser | undefined> {
  const [result] = await db.select().from(users).where(eq(users.name, name));
  if (result) {
    return result;
  } else {
    return undefined;
  }
}

export async function resetUsers(): Promise<void> {
  await db.delete(users);
}

export async function getUsers(): Promise<dbUser[]> {
  const result = await db.select().from(users);
  return result;
}
