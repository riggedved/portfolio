import { Suspense } from "react";
import { client } from "../../sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { BlurredStagger } from "@/components/ui/blurred-stagger-text";
import { getInstagramPosts } from "@/lib/instagram";
import ArtPhotoGrid from "@/components/ArtPhotoGrid";

export const dynamic = "force-dynamic";

type SiteSettingsData = {
  instagram?: string;
  instagramHandle?: string;
  instagramProfileImage?: SanityImageSource;
};

export default async function ArtPage() {
  // Only the (fast) Sanity settings are awaited here; the Instagram posts load
  // inside <ArtFeed>, so the heading and profile show right away and the
  // grid streams in behind a loading state.
  const settings = await client
    .fetch<SiteSettingsData | null>(
      `*[_type == "siteSettings"][0]{ instagram, instagramHandle, instagramProfileImage }`
    )
    .catch(() => null);

  const rawHandle = settings?.instagramHandle?.trim() || "riggedved";
  const instagramHandle = rawHandle.replace(/^@/, "");
  const instagramUrl =
    settings?.instagram?.trim() || `https://instagram.com/${instagramHandle}`;

  const profileImgUrl = settings?.instagramProfileImage
    ? urlFor(settings.instagramProfileImage).width(400).height(400).auto("format").quality(90).url()
    : "/avatar.png";

  return (
    <div className="project-page-container art-page">
      <style>{`
        .art-profile-avatar-wrap {
          width: 122px !important;
          height: 122px !important;
          border-radius: 50% !important;
          overflow: hidden !important;
          display: block !important;
          margin: 0 auto !important;
          position: relative !important;
        }
        .art-profile-avatar-img {
          width: 100% !important;
          height: 100% !important;
          border-radius: 50% !important;
          object-fit: cover !important;
          display: block !important;
        }
        .art-profile-handle-wrap {
          margin: 0 !important;
          font-size: 1.1rem !important;
          font-weight: 400 !important;
          line-height: 1.4 !important;
        }
        .art-profile-handle-link {
          font-size: 1.1rem !important;
          font-weight: 400 !important;
          font-family: inherit !important;
        }
        .art-profile-handle-text {
          font-weight: 400 !important;
          font-size: 1.1rem !important;
          font-family: inherit !important;
        }
        .art-photo-grid {
          column-count: 2 !important;
          column-gap: 20px !important;
          width: 100% !important;
          margin-bottom: 80px !important;
          display: block !important;
        }
        @media (min-width: 900px) {
          .art-photo-grid {
            column-count: 3 !important;
            column-gap: 24px !important;
          }
        }
        @media (max-width: 560px) {
          .art-photo-grid {
            column-count: 1 !important;
            column-gap: 16px !important;
          }
        }
        .art-photo-link,
        .art-photo-item {
          display: block !important;
          width: 100% !important;
          break-inside: avoid !important;
          -webkit-column-break-inside: avoid !important;
          page-break-inside: avoid !important;
          margin-bottom: 20px !important;
        }
        .art-photo-card {
          width: 100% !important;
          break-inside: avoid !important;
          -webkit-column-break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .art-photo-img-wrap {
          width: 100% !important;
          aspect-ratio: auto !important;
        }
        .art-photo-img {
          width: 100% !important;
          height: auto !important;
          display: block !important;
          object-fit: cover !important;
        }
        .art-photo-card--square .art-photo-img-wrap {
          aspect-ratio: 1 / 1 !important;
        }
        .art-photo-card--square .art-photo-img {
          height: 100% !important;
        }
        .art-photo-card--circle .art-photo-img-wrap {
          aspect-ratio: 1 / 1 !important;
          border-radius: 50% !important;
          overflow: hidden !important;
        }
        .art-photo-card--circle .art-photo-img {
          height: 100% !important;
          border-radius: 50% !important;
        }
        .art-photo-card:hover .art-photo-img {
          transform: none !important;
        }
      `}</style>

      {/* Page Title & Subtitle matching dev, films, and commercials */}
      <div className="project-page-header">
        <h1 className="project-page-title">
          <BlurredStagger text="art" animateOnce />
        </h1>
        <p className="project-page-subtitle">some things i have worked real hard on.</p>
      </div>

      {/* Centered Instagram Profile Header */}
      <div
        className="art-profile-header"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          margin: "0 auto 2.5rem auto",
          gap: "14px",
        }}
      >
        {/* Photo is static, not clickable */}
        <div
          className="art-profile-avatar-wrap"
          style={{
            width: "122px",
            height: "122px",
            borderRadius: "50%",
            overflow: "hidden",
            position: "relative",
            margin: "0 auto",
          }}
        >
          <img
            src={profileImgUrl}
            alt={instagramHandle}
            width={122}
            height={122}
            className="art-profile-avatar-img"
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        {/* Handle below is the clickable link to the Instagram page */}
        <div className="art-profile-handle-wrap" style={{ margin: 0, fontSize: "1.1rem", fontWeight: 400, lineHeight: 1.4 }}>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="art-profile-handle-link"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              color: "var(--text-primary)",
              textDecoration: "none",
              padding: "6px 14px",
              borderRadius: "9999px",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              background: "rgba(255, 255, 255, 0.03)",
              fontSize: "1.1rem",
              fontWeight: 400,
              fontFamily: "inherit",
              lineHeight: 1,
            }}
          >
            <svg
              className="art-profile-handle-insta-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {/* Instagram's brand gradient, used when the pill is hovered */}
              <defs>
                <linearGradient id="insta-gradient" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#feda75" />
                  <stop offset="25%" stopColor="#fa7e1e" />
                  <stop offset="50%" stopColor="#d62976" />
                  <stop offset="75%" stopColor="#962fbf" />
                  <stop offset="100%" stopColor="#4f5bd5" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            <span className="art-profile-handle-text" style={{ fontWeight: 400, fontSize: "1.1rem", fontFamily: "inherit", lineHeight: 1 }}>
              @{instagramHandle}
            </span>
            <svg
              className="art-profile-handle-arrow"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ display: "inline-block", flexShrink: 0, marginLeft: "-4px" }}
            >
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </a>
        </div>
      </div>

      {/* Photos Grid: streamed in, with a loading state while Instagram responds */}
      <Suspense fallback={<ArtFeedLoading />}>
        <ArtFeed instagramUrl={instagramUrl} />
      </Suspense>
    </div>
  );
}

/** The photo grid. Fetches the Instagram posts, so it renders inside <Suspense>. */
async function ArtFeed({ instagramUrl }: { instagramUrl: string }) {
  const photos = await getInstagramPosts();
  return photos.length > 0 ? (
    <ArtPhotoGrid posts={photos} />
  ) : (
    <div className="art-empty-state">
      <div className="art-empty-icon">
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--text-secondary)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>
      <h3 className="art-empty-title">photos coming soon</h3>
      <p className="art-empty-desc">
        See them on <a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a> in the meantime.
      </p>
    </div>
  );
}

/** Shown while the Instagram posts are loading. */
function ArtFeedLoading() {
  return (
    <div className="art-feed-loading" role="status" aria-live="polite">
      <span className="art-feed-spinner" aria-hidden="true" />
      <p>fetching photos from instagram…</p>
    </div>
  );
}
