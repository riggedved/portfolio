"use client";

import type { ReactNode } from "react";

/**
 * Wraps a server-rendered X post so clicking its text opens the post on X.
 * Links in the text (@mentions, #tags, URLs) and the video keep their own
 * behaviour.
 */
export default function XPostClickArea({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div
      data-theme="dark"
      className="x-post"
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("a, button, video")) return; // its own link/control
        if (!target.closest('p[class*="tweet-body"]')) return; // only the post's text
        window.open(url, "_blank", "noopener,noreferrer");
      }}
    >
      {children}
    </div>
  );
}
