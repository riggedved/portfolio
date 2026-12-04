// Fetches posts from an Instagram Professional account through the Instagram API
// (Facebook Login for Business setup).
//
// Needs two env vars:
//   INSTAGRAM_ACCESS_TOKEN — system-user token from Meta Business Settings (never expires)
//   INSTAGRAM_USER_ID      — the Instagram account's ID (Business Settings → Instagram accounts)

import { unstable_cache } from "next/cache";

const GRAPH = "https://graph.facebook.com/v27.0";

export type InstagramPost = {
  id: string;
  caption?: string;
  imageUrl: string;
  permalink: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  timestamp: string;
};

type RawMedia = {
  id: string;
  caption?: string;
  media_type: InstagramPost["mediaType"];
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
};

/** Reads an env var, ignoring stray spaces or quotes from copy-pasting. */
function envValue(name: string) {
  return process.env[name]?.trim().replace(/^["']|["']$/g, "") || undefined;
}

async function fetchInstagramPosts(limit: number): Promise<InstagramPost[]> {
  const token = envValue("INSTAGRAM_ACCESS_TOKEN");
  const userId = envValue("INSTAGRAM_USER_ID");
  if (!token || !userId) {
    // Thrown (not returned as []) so the empty result isn't cached: once the
    // env vars are added, the next request fetches the posts.
    throw new Error("INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_USER_ID is not set; no posts loaded.");
  }

  const params = new URLSearchParams({
    fields: "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp",
    limit: String(limit),
    access_token: token,
  });

  const res = await fetch(`${GRAPH}/${userId}/media?${params}`, { cache: "no-store" });
  if (!res.ok) {
    // Throwing (instead of returning []) keeps a failure from being cached for an hour.
    throw new Error(`Instagram fetch failed (${res.status}): ${await res.text()}`);
  }
  const json = (await res.json()) as { data?: RawMedia[] };
  return (json.data ?? []).flatMap((m) => {
    // Videos/reels: use the cover thumbnail. Carousels: media_url is the first item.
    const imageUrl = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
    if (!imageUrl) return [];
    return [
      {
        id: m.id,
        caption: m.caption,
        imageUrl,
        permalink: m.permalink,
        mediaType: m.media_type,
        timestamp: m.timestamp,
      },
    ];
  });
}

/** Re-fetch from Instagram at most once an hour (also keeps the signed CDN image URLs fresh). */
// The key's version suffix was bumped to drop an empty result cached before the
// env vars existed (Vercel keeps this cache across deployments).
const cachedFetch = unstable_cache(fetchInstagramPosts, ["instagram-posts-v2"], {
  revalidate: 3600,
  tags: ["instagram"],
});

export async function getInstagramPosts(limit = 30): Promise<InstagramPost[]> {
  try {
    return await cachedFetch(limit);
  } catch (err) {
    console.error("[instagram]", err);
    return [];
  }
}
