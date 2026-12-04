// Gets a post's video cover / image from X without an API key, via the same
// public endpoint X's own embed uses (also used by Vercel's react-tweet).
// It's undocumented, so failures just return null and the page falls back
// to a thumbnail uploaded in Sanity.

import { unstable_cache } from "next/cache";

export function xPostId(url: string) {
  return url.match(/\/status\/(\d+)/)?.[1] ?? null;
}

// The token X's embed sends with each request, derived from the post ID.
function syndicationToken(id: string) {
  return ((Number(id) / 1e15) * Math.PI).toString(6 ** 2).replace(/(0+|\.)/g, "");
}

type SyndicationPost = {
  video?: { poster?: string };
  mediaDetails?: { media_url_https?: string }[];
};

async function fetchXThumbnail(id: string): Promise<string | null> {
  const res = await fetch(
    `https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${syndicationToken(id)}&lang=en`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`X post ${id}: ${res.status}`);
  const post = (await res.json()) as SyndicationPost;
  const url = post.video?.poster || post.mediaDetails?.[0]?.media_url_https;
  if (!url) return null;
  // Ask X's image CDN for a large version.
  return url.includes("?") ? url : `${url}?name=large`;
}

/** Cached for a day; throwing on failure keeps errors from being cached. */
const cachedThumbnail = unstable_cache(fetchXThumbnail, ["x-post-thumbnail"], {
  revalidate: 86400,
});

export async function getXThumbnail(postUrl: string): Promise<string | null> {
  const id = xPostId(postUrl);
  if (!id) return null;
  try {
    return await cachedThumbnail(id);
  } catch (err) {
    console.error("[x]", err);
    return null;
  }
}
