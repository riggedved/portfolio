// Fetches X posts on the server (via react-tweet, which reads X's public
// syndication endpoint — no API key), so the Commercials page can render them
// as plain HTML instead of loading X's embed script and iframe.

import { unstable_cache } from "next/cache";
import { getTweet, type Tweet } from "react-tweet/api";

export function xPostId(url: string) {
  return url.match(/\/status\/(\d+)/)?.[1] ?? null;
}

async function fetchTweet(id: string): Promise<Tweet> {
  const tweet = await getTweet(id);
  // Throw instead of returning nothing, so a failed lookup isn't cached.
  if (!tweet) throw new Error(`X post ${id} not found`);
  return tweet;
}

/** Cached for an hour (likes/replies counts refresh on that schedule). */
const cachedTweet = unstable_cache(fetchTweet, ["x-tweet-v1"], { revalidate: 3600 });

export async function getXPost(id: string): Promise<Tweet | null> {
  try {
    return await cachedTweet(id);
  } catch (err) {
    console.error("[x]", err);
    return null;
  }
}
