import { isVideo } from "@/lib/site-media";

/** An uploaded image or video. Videos play muted and loop, like a moving photo; people can turn the sound on. */
export default function SiteMedia({ url, alt = "", className = "" }: { url: string; alt?: string; className?: string }) {
  if (isVideo(url)) return <video src={url} className={className} autoPlay muted loop playsInline controls preload="metadata" aria-label={alt} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} loading="lazy" className={className} />;
}
