import { XMLParser } from "fast-xml-parser";
import { json } from "node:stream/consumers";

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  const res = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });
  const resText = await res.text();

  const options = {
    processEntities: false,
  };
  const parser = new XMLParser(options);
  const jsonObj = parser.parse(resText);
  const cnl = jsonObj.rss?.channel;
  if (!jsonObj.rss || !cnl) {
    throw new Error("RSS Channel not found.");
  }
  if (
    typeof cnl.title !== "string" ||
    typeof cnl.link !== "string" ||
    typeof cnl.description !== "string"
  ) {
    throw new Error("One of the properties of channel is missing.");
  }
  let items = [];
  if (cnl.item) {
    items = Array.isArray(cnl.item) ? cnl.item : [cnl.item];
  }
  let feedItems = [];
  for (const item of items) {
    if (
      typeof item.title === "string" &&
      typeof item.link === "string" &&
      typeof item.description === "string" &&
      typeof item.pubDate === "string"
    ) {
      const obj = {
        title: item.title,
        link: item.link,
        description: item.description,
        pubDate: item.pubDate,
      };
      feedItems.push(obj);
    }
  }
  const channelObj = {
    channel: {
      title: cnl.title,
      link: cnl.link,
      description: cnl.description,
      item: feedItems,
    },
  };
  return channelObj;
}
