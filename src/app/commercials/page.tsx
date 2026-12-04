import type { Metadata } from "next";
import { Suspense } from "react";
import { TweetSkeleton } from "react-tweet";
import { client } from "@/sanity/lib/client";
import { BlurredStagger } from "@/components/ui/blurred-stagger-text";
import CommercialsGrid, { type CommercialItem } from "@/components/CommercialsGrid";
import XPost from "@/components/XPost";

export const dynamic = "force-dynamic";

// X's video server refuses requests that carry another site's address as the
// referrer (it answers 403), so the videos only play if this page sends none.
export const metadata: Metadata = {
  referrer: "no-referrer",
};

type CommercialDoc = {
  _id: string;
  title: string;
  xPostUrl?: string;
};

export default async function CommercialsPage() {
  const docs = await client
    .fetch<CommercialDoc[]>(
      `*[_type == "commercial"] | order(coalesce(order, 999999) asc, _createdAt desc){
        _id,
        title,
        xPostUrl
      }`
    )
    .catch(() => []);

  // Each post is rendered on the server and streams in behind a skeleton,
  // so the page (and any already-cached posts) show straight away.
  const commercials: CommercialItem[] = docs
    .filter((d) => d.xPostUrl)
    .map((d) => ({
      id: d._id,
      content: (
        <Suspense
          fallback={
            <div data-theme="dark" className="x-post">
              <TweetSkeleton />
            </div>
          }
        >
          <XPost url={d.xPostUrl!} />
        </Suspense>
      ),
    }));

  return (
    <div className="project-page-container">
      <div className="project-page-header">
        <h1 className="project-page-title">
          <BlurredStagger text="commercials" animateOnce />
        </h1>
        <p className="project-page-subtitle">ads and spec work.</p>
      </div>

      {commercials.length > 0 ? (
        <CommercialsGrid items={commercials} />
      ) : (
        <div style={{ marginTop: "80px", textAlign: "center", marginBottom: "80px" }}>
          <h2
            className="instrument-serif"
            style={{ fontSize: "clamp(3.5rem, 12vw, 8rem)", color: "var(--text-primary)", letterSpacing: "-0.05em", margin: 0, lineHeight: 1 }}
          >
            <BlurredStagger text="Coming soon." animateOnce />
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", marginTop: "16px", letterSpacing: "0.05em" }}>
            stay tuned
          </p>
        </div>
      )}
    </div>
  );
}
