"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { InstagramPost } from "@/lib/instagram";
import { useMaxColumns, splitIntoBalancedColumns } from "@/lib/useResponsiveColumns";

/** Instagram's embeddable player for a post: its permalink + "embed". */
function embedUrl(permalink: string) {
  return `${permalink.replace(/\/?$/, "/")}embed`;
}

function altText(post: InstagramPost) {
  return post.caption?.split("\n")[0].slice(0, 120) || "Instagram post";
}

const ArrowIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--capsule-bg)" strokeWidth="2.2">
    <line x1="7" y1="17" x2="17" y2="7"></line>
    <polyline points="7 7 17 7 17 17"></polyline>
  </svg>
);

export default function ArtPhotoGrid({ posts }: { posts: InstagramPost[] }) {
  const [activeReel, setActiveReel] = useState<InstagramPost | null>(null);
  // true in the browser, false during server render (portals need document.body)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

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

  // Lock page scroll and close on Escape while a reel is open.
  useEffect(() => {
    if (!activeReel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveReel(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKey);
    };
  }, [activeReel]);

  return (
    <>
      <div className="art-photo-columns">
        {columns.map((column, colIndex) => (
          <div key={colIndex} className="art-photo-column">
            {column.map((post) => {
          const isReel = post.mediaType === "VIDEO";
          const card = (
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
                  <span>{isReel ? "Play reel" : "View on Instagram"}</span>
                  {!isReel && <ArrowIcon />}
                </div>
              </div>
            </div>
          );

          return isReel ? (
            <button
              key={post.id}
              type="button"
              onClick={() => setActiveReel(post)}
              className="art-photo-link art-reel-button"
              aria-label={`Play reel: ${altText(post)}`}
            >
              {card}
            </button>
          ) : (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="art-photo-link"
            >
              {card}
            </a>
          );
            })}
          </div>
        ))}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {activeReel && (
              <motion.div
                key="reel-modal"
                className="art-reel-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveReel(null)}
                role="dialog"
                aria-modal="true"
                aria-label="Instagram reel"
              >
                <button
                  type="button"
                  className="art-reel-close"
                  onClick={() => setActiveReel(null)}
                  aria-label="Close"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
                <motion.div
                  className="art-reel-frame"
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <iframe
                    src={embedUrl(activeReel.permalink)}
                    title={altText(activeReel)}
                    allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                    allowFullScreen
                    scrolling="no"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
