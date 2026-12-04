import { EmbeddedTweet } from "react-tweet";
import type { Tweet } from "react-tweet/api";
import { getXPost, xPostId } from "@/lib/xPost";
import XPostClickArea from "./XPostClickArea";

type Media = NonNullable<Tweet["mediaDetails"]>[number];

/**
 * react-tweet plays the second-best MP4 X offers (often 640×360). Keep only
 * the best MP4 so videos play at full quality (e.g. 1280×720).
 */
function bestQualityOnly(media: Media): Media {
  if (media.type !== "video" && media.type !== "animated_gif") return media;
  const variants = media.video_info.variants;
  const mp4s = variants.filter((v) => v.content_type === "video/mp4");
  if (mp4s.length < 2) return media;
  const best = mp4s.reduce((a, b) => ((b.bitrate ?? 0) > (a.bitrate ?? 0) ? b : a));
  return {
    ...media,
    video_info: {
      ...media.video_info,
      variants: [...variants.filter((v) => v.content_type !== "video/mp4"), best],
    },
  };
}

/** Full-quality video, and no quoted post: only the commercial itself is shown. */
function forDisplay(tweet: Tweet): Tweet {
  return {
    ...tweet,
    mediaDetails: tweet.mediaDetails?.map(bestQualityOnly),
    quoted_tweet: undefined,
  };
}

/**
 * An X post rendered on the server (text, video, author, counts) in the
 * site's dark theme. If X can't be reached, shows a link to the post instead.
 */
export default async function XPost({ url }: { url: string }) {
  const id = xPostId(url);
  const tweet = id ? await getXPost(id) : null;

  if (!tweet) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="commercial-fallback">
        Watch it on X ↗
      </a>
    );
  }

  return (
    <XPostClickArea url={url}>
      <EmbeddedTweet tweet={forDisplay(tweet)} />
    </XPostClickArea>
  );
}
