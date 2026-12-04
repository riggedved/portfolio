"use client";

import { useEffect, useRef, useState } from "react";
import { useMaxColumns, splitIntoColumns } from "@/lib/useResponsiveColumns";

export type Commercial = {
  id: string;
  title: string;
  xPostUrl: string;
  thumbnailUrl?: string;
};

type TwttrWidgets = {
  widgets: {
    createTweet: (id: string, el: HTMLElement, options?: Record<string, unknown>) => Promise<HTMLElement | undefined>;
  };
};
declare global {
  interface Window {
    twttr?: TwttrWidgets;
  }
}

/** Loads X's embed script once and resolves with window.twttr. */
let twttrPromise: Promise<TwttrWidgets> | null = null;
function loadTwitterWidgets(): Promise<TwttrWidgets> {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr);
  if (twttrPromise) return twttrPromise;
  twttrPromise = new Promise<TwttrWidgets>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    script.onload = () => (window.twttr?.widgets ? resolve(window.twttr) : reject(new Error("X widgets unavailable")));
    script.onerror = () => {
      twttrPromise = null;
      reject(new Error("Could not load X embed script"));
    };
    document.body.appendChild(script);
  });
  return twttrPromise;
}

function postId(url: string) {
  return url.match(/\/status\/(\d+)/)?.[1] ?? null;
}

/** The X post (with its video) rendered by X's own embed, with the thumbnail shown until it loads. */
function XPostEmbed({ commercial }: { commercial: Commercial }) {
  const ref = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const el = ref.current;
    const id = postId(commercial.xPostUrl);
    if (!el || !id) return;
    // Each run renders into its own container, so a run that's cancelled
    // (e.g. React re-running effects in dev) can't leave a duplicate post behind.
    const host = document.createElement("div");
    el.appendChild(host);
    let cancelled = false;
    loadTwitterWidgets()
      .then((twttr) =>
        // Skip if this run was cancelled while the script loaded: rendering into a
        // detached container never finishes and stalls X's later renders.
        cancelled
          ? undefined
          : twttr.widgets.createTweet(id, host, { theme: "dark", dnt: true, conversation: "none", align: "center" })
      )
      .then((node) => !cancelled && setStatus(node ? "ready" : "failed"))
      .catch(() => !cancelled && setStatus("failed"));
    return () => {
      cancelled = true;
      host.remove();
    };
  }, [commercial.xPostUrl]);

  return (
    <div className="commercial-embed-wrap">
      {status !== "ready" && (
        <a
          href={commercial.xPostUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="commercial-placeholder"
          aria-label={`${commercial.title} on X`}
        >
          {commercial.thumbnailUrl && <img src={commercial.thumbnailUrl} alt="" />}
          <span className="commercial-placeholder-label">
            {status === "loading" ? "Loading post…" : "Watch on X ↗"}
          </span>
        </a>
      )}
      <div ref={ref} className="commercial-embed" />
    </div>
  );
}

export default function CommercialsGrid({ commercials }: { commercials: Commercial[] }) {
  const maxColumns = useMaxColumns(640, 1024);
  // One column per post until the screen's limit, so a single post sits centered.
  const columnCount = Math.max(1, Math.min(commercials.length, maxColumns));

  // Deal posts out left to right, so the 4th lands under the 1st, the 5th under the 2nd…
  const columns = splitIntoColumns(commercials, columnCount);

  return (
    <div
      className="commercials-grid"
      style={{
        ["--commercial-cols" as string]: columnCount,
        // Fewer posts get wider cards (X embeds go up to 550px).
        ["--commercial-col-width" as string]: `${[550, 450, 340][columnCount - 1]}px`,
      }}
    >
      {columns.map((column, i) => (
        <div key={i} className="commercials-column">
          {column.map((c) => (
            <div key={c.id} className="commercial-item">
              <XPostEmbed commercial={c} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
