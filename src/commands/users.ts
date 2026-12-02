import { setUser, readConfig } from "../config";
import {
  createUser,
  getUser,
  resetUsers,
  getUsers,
  dbUser,
} from "../lib/db/queries/users";
import { fetchFeed, RSSFeed, RSSItem } from "./fetchRSS";
import {
  createFeed,
  getFeeds,
  printFeed,
  getFeedByUrl,
  scrapeFeeds,
} from "../lib/db/queries/feeds";
import {
  createFeedFollow,
  getFeedFollowsForUser,
  deleteFeed,
} from "../lib/db/queries/feed-follows";
import { getPostsForUser } from "../lib/db/queries/posts";
import { dbPost } from "../lib/db/queries/posts";

export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error("To login you must input an username.");
  }
  const usr = await getUser(args[0]);
  if (usr === undefined) {
    throw new Error("User does not exist.");
  }
  setUser(args[0]);
  console.log(`Logged in as ${args[0]}.`);
}

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error("To register you must input an username.");
  }
  await createUser(args[0]);
  setUser(args[0]);
  console.log(`User ${args[0]} registered.`);
}
export async function handlerReset(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  await resetUsers();
  console.log("Users in database reset.");
}

export async function handlerGetUsers(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const data = await getUsers();
  const cfg = readConfig();
  for (const user of data) {
    if (cfg.currentUserName === user.name) {
      console.log(`* ${user.name} (current)`);
    } else {
      console.log(`* ${user.name}`);
    }
  }
}

export function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);
  if (match === null) {
    throw new Error("Duration string does not match the regex mold");
  }
  switch (match[2]) {
    case "ms":
      return Number(match[1]);
    case "s":
      return Number(match[1]) * 1000;
    case "m":
      return Number(match[1]) * 1000 * 60;
    case "h":
      return Number(match[1]) * 1000 * 60 * 60;
    default:
      throw new Error("Duration string does not match the regex mold");
  }
}

export function handleError(error: unknown) {
  console.error(
    `Error with scraping ${error instanceof Error ? error.message : error}`,
  );
}

export async function handlerAgg(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error("To register you must input the time between requests");
  }
  const timeBetweenRequests = parseDuration(args[0]);
  console.log(`Collecting feeds every ${args[0]}`);
  scrapeFeeds().catch(handleError);
  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);
  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

export async function handlerAddFeed(
  cmdName: string,
  user: dbUser,
  ...args: string[]
): Promise<void> {
  if (
    args.length !== 2 ||
    typeof args[0] !== "string" ||
    typeof args[1] !== "string"
  ) {
    throw new Error("Invalid input. Usage: <name of feed> <url of feed>");
  }
  const nameOfFeed = args[0];
  const urlOfFeed = args[1];
  const userInfo = await getUser(user.name);
  const userId = userInfo?.id;
  await createFeed(nameOfFeed, urlOfFeed, userId!);
  //enhanced part
  const feed = await getFeedByUrl(urlOfFeed);
  if (feed === undefined) {
    throw new Error("Feed not found.");
  }
  await createFeedFollow(userId!, feed.id);
  console.log(`Current user: ${user.name}`);
  console.log(`Name of feed: ${nameOfFeed}`);
}

export async function handlerFeeds(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const feeds = await getFeeds();
  const users = await getUsers();
  for (const feed of feeds) {
    for (const user of users) {
      if (feed.user_id === user.id) {
        printFeed(feed, user);
      }
    }
  }
}
export async function handlerFollow(
  cmdName: string,
  user: dbUser,
  ...args: string[]
): Promise<void> {
  const feed = await getFeedByUrl(args[0]);
  if (feed === undefined) {
    throw new Error("Url not found.");
  }
  const userName = await getUser(user.name);
  const [feedFollow] = await createFeedFollow(user!.id, feed.id);
  console.log(`Feed name:${feedFollow.feedName}`);
  console.log(`Current user:${userName?.name}`);
}

export async function handlerFollowing(
  cmdName: string,
  user: dbUser,
  ...args: string[]
): Promise<void> {
  const results = await getFeedFollowsForUser(user.name);
  for (const result of results) {
    console.log(`${result.feedsName}`);
  }
}

export async function handlerUnfollow(
  cmdName: string,
  user: dbUser,
  ...args: string[]
): Promise<void> {
  const feedUnfollow = await getFeedByUrl(args[0]);
  if (feedUnfollow === undefined) {
    throw new Error("Url not found.");
  }
  await deleteFeed(feedUnfollow.id, feedUnfollow.user_id);
}

export async function handlerBrowse(
  cmdName: string,
  user: dbUser,
  ...args: string[]
): Promise<void> {
  let results = undefined;
  if (args.length === 0) {
    results = await getPostsForUser(user.id, 2);
  } else {
    const limit = Number(args[0]);
    if (!Number.isInteger(limit) || Number(args[0]) <= 0) {
      throw new Error("Input argument must be a positive, whole number");
    }
    results = await getPostsForUser(user.id, Number(args[0]));
  }
  for (const result of results) {
    console.log(`${result.title}`);
    console.log(`${result.url}`);
    console.log(`${result.description}`);
  }
}
