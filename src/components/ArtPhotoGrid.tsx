"use client";

import { useEffect, useState } from "react";
import type { InstagramPost } from "@/lib/instagram";
import { useMaxColumns, splitIntoBalancedColumns } from "@/lib/useResponsiveColumns";

function altText(post: InstagramPost) {
  return post.caption?.split("\n")[0].slice(0, 120) || "Instagram post";
}

const ArrowIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--capsule-bg)" strokeWidth="2.2">
    <line x1="7" y1="17" x2="17" y2="7"></line>
    <polyline points="7 7 17 7 17 17"></polyline>
  </svg>
);

/**
 * The Art page grid. Every post — photos, carousels and reels — opens on
 * Instagram (the app on phones, instagram.com on desktop).
 */
export default function ArtPhotoGrid({ posts }: { posts: InstagramPost[] }) {
  // Same breakpoints as before (1 column up to 560px, 2 up to 899px, else 3).
  // Posts are dealt left to right, so the newest ones fill the top row.
  const maxColumns = useMaxColumns(560, 899);

  // Each image's height / width, measured in the browser so columns can be
  // balanced by real height (Instagram's API doesn't give image sizes).
  const [ratios, setRatios] = useState<Record<string, number>>({});
  useEffect(() => {
    let cancelled = false;
    posts.forEach((post) => {
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.onload = () => {
        if (cancelled || !img.naturalWidth) return;
        const ratio = img.naturalHeight / img.naturalWidth;
        setRatios((prev) => (prev[post.id] === ratio ? prev : { ...prev, [post.id]: ratio }));
      };
      img.src = post.imageUrl;
    });
    return () => {
      cancelled = true;
    };
  }, [posts]);

  // Newest first: each post goes to the currently shortest column, so the top
  // row holds the latest posts and the columns end at about the same height.
  // Until an image is measured, assume Instagram's usual 4:5 portrait.
  const columns = splitIntoBalancedColumns(
    posts,
    Math.min(maxColumns, Math.max(posts.length, 1)),
    (post) => (ratios[post.id] ?? 1.25) + 0.08 // + the gap between cards
  );

  return (
    <div className="art-photo-columns">
      {columns.map((column, colIndex) => (
        <div key={colIndex} className="art-photo-column">
          {column.map((post) => {
            const isReel = post.mediaType === "VIDEO";
            return (
              <a
                key={post.id}
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="art-photo-link"
                aria-label={isReel ? `Watch reel on Instagram: ${altText(post)}` : undefined}
              >
                <div className="art-photo-card art-photo-card--auto">
                  <div className="art-photo-img-wrap" style={{ position: "relative" }}>
                    <img
                      src={post.imageUrl}
                      alt={altText(post)}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="art-photo-img"
                    />
                    {isReel && (
                      <span className="art-reel-play-icon" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
                          <polygon points="6 4 20 12 6 20 6 4"></polygon>
                        </svg>
                      </span>
                    )}
                    <div className="art-photo-hover-badge">
                      <span>{isReel ? "Watch on Instagram" : "View on Instagram"}</span>
                      <ArrowIcon />
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      ))}
    </div>
  );
}
