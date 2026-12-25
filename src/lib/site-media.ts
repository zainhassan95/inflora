import type { Settings } from "./settings";

/** Only files uploaded to our own storage ("media" bucket) can be shown on the site. */
const MEDIA_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;
export const isMediaUrl = (u: unknown): u is string => typeof u === "string" && u.startsWith(MEDIA_PREFIX) && !/["'()<>\s]/.test(u);
export const isVideo = (u: string) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(u);

export type Package = { n: number; price: number; popular?: boolean };
export const DEFAULT_PACKAGES: Package[] = [
  { n: 50, price: 250 }, { n: 100, price: 400, popular: true }, { n: 150, price: 550 }, { n: 200, price: 700 },
];
export type GalleryItem = { url: string; caption_ar: string; caption_en: string };

function json<T>(v: string | undefined): T | null {
  try { return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}

export function readPackages(s: Settings): Package[] {
  const list = json<Package[]>(s.pricing_packages);
  const ok = Array.isArray(list) ? list.filter((p) => Number(p?.n) > 0 && Number(p?.price) >= 0).map((p) => ({ n: Number(p.n), price: Number(p.price), popular: !!p.popular })) : [];
  return ok.length ? ok.slice(0, 6) : DEFAULT_PACKAGES;
}

export function readFeatures(s: Settings, lang: string): string[] | null {
  const lines = (s[`pricing_features_${lang}`] ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  return lines.length ? lines.slice(0, 8) : null;
}

export function readGallery(s: Settings): GalleryItem[] {
  const list = json<GalleryItem[]>(s.home_gallery);
  return Array.isArray(list) ? list.filter((g) => isMediaUrl(g?.url)).map((g) => ({ url: g.url, caption_ar: String(g.caption_ar ?? ""), caption_en: String(g.caption_en ?? "") })).slice(0, 24) : [];
}

export type HomeCard = { niche: string; image: string };
export const MAX_CARDS = 8;
export const DEFAULT_CARDS: HomeCard[] = ["food", "beauty", "fashion", "lifestyle"].map((niche) => ({ niche, image: "" }));
export function readCards(s: Settings, niches: readonly string[]): HomeCard[] {
  const list = json<HomeCard[]>(s.home_cards);
  if (!Array.isArray(list) || !list.length) return DEFAULT_CARDS;
  return list.slice(0, MAX_CARDS).filter((c) => niches.includes(c?.niche)).map((c) => ({ niche: c.niche, image: isMediaUrl(c?.image) ? c.image : "" }));
}
/** "auto": real influencer photos take the cards' place once there are some. "cards": always show the cards (up to 8). */
export const cardsMode = (s: Settings) => (s.home_cards_mode === "cards" ? "cards" : "auto");

export const mediaUrl = (s: Settings, key: string) => (isMediaUrl(s[key]) ? s[key] : "");

/** Keys the "Images & prices" page saves. */
export const CONTENT_KEYS = ["home_cards", "home_cards_mode", "pricing_packages", "pricing_features_ar", "pricing_features_en", "home_gallery", "gallery_title_ar", "gallery_title_en", "media_biz", "media_creator"];
