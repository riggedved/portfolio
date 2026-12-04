import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { BlurredStagger } from "@/components/ui/blurred-stagger-text";
import CommercialsGrid, { type Commercial } from "@/components/CommercialsGrid";
import { getXThumbnail } from "@/lib/xPost";

export const dynamic = "force-dynamic";

type CommercialDoc = {
  _id: string;
  title: string;
  thumbnail?: SanityImageSource;
  xPostUrl?: string;
};

export default async function CommercialsPage() {
  const docs = await client
    .fetch<CommercialDoc[]>(
      `*[_type == "commercial"] | order(coalesce(order, 999999) asc, _createdAt desc){
        _id,
        title,
        thumbnail,
        xPostUrl
      }`
    )
    .catch(() => []);

  // Thumbnail: the one uploaded in Sanity if there is one, otherwise the
  // video cover pulled from the X post itself.
  const commercials: Commercial[] = await Promise.all(
    docs
      .filter((d) => d.xPostUrl)
      .map(async (d) => ({
        id: d._id,
        title: d.title,
        thumbnailUrl: d.thumbnail
          ? urlFor(d.thumbnail).width(1200).auto("format").quality(85).url()
          : (await getXThumbnail(d.xPostUrl!)) ?? undefined,
        xPostUrl: d.xPostUrl!,
      }))
  );

  return (
    <div className="project-page-container">
      <div className="project-page-header">
        <h1 className="project-page-title">
          <BlurredStagger text="commercials" animateOnce />
        </h1>
        <p className="project-page-subtitle">ads and spec work.</p>
      </div>

      {commercials.length > 0 ? (
        <CommercialsGrid commercials={commercials} />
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
