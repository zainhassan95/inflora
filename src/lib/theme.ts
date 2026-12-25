import type { Settings } from "./settings";
import { isMediaUrl } from "./site-media";

/** Default look. The Theme page in the admin portal can change each of these. */
export const THEME_DEFAULTS = { theme_ink: "#1a2320", theme_sand: "#d9cebc", theme_stone: "#efede8" } as const;
export const COLOR_KEYS = ["theme_ink", "theme_sand", "theme_stone"] as const;

/** Google fonts that have Arabic and Latin letters. */
export const FONTS = ["Alexandria", "Cairo", "Tajawal", "IBM Plex Sans Arabic", "Almarai", "Readex Pro", "Noto Kufi Arabic"] as const;
export const HERO_STYLES = ["gradient", "glow", "solid", "image", "video"] as const;
export type HeroStyle = (typeof HERO_STYLES)[number];

/** Homepage texts the owner can rewrite (empty = the built-in text). */
export const TEXT_FIELDS = ["heroEyebrow", "heroTitle", "heroText", "ctaBusiness", "ctaCreator"] as const;
export const textKey = (field: string, lang: string) => `home_${field}_${lang}`;

export const THEME_KEYS: string[] = [
  ...COLOR_KEYS, "theme_font", "theme_hero_style", "theme_hero_image", "theme_hero_video",
  ...TEXT_FIELDS.flatMap((f) => [textKey(f, "ar"), textKey(f, "en")]),
];

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

export function readTheme(s: Settings) {
  const color = (k: (typeof COLOR_KEYS)[number]) => (isHex(s[k] ?? "") ? s[k] : THEME_DEFAULTS[k]);
  const font = (FONTS as readonly string[]).includes(s.theme_font) ? s.theme_font : "Alexandria";
  const heroStyle: HeroStyle = (HERO_STYLES as readonly string[]).includes(s.theme_hero_style) ? (s.theme_hero_style as HeroStyle) : "gradient";
  const heroImage = /^https:\/\/[^\s"'()<>]+$/.test(s.theme_hero_image ?? "") ? s.theme_hero_image : "";
  const heroVideo = isMediaUrl(s.theme_hero_video) ? s.theme_hero_video : "";
  const style: HeroStyle = (heroStyle === "image" && !heroImage) || (heroStyle === "video" && !heroVideo) ? "gradient" : heroStyle;
  return { ink: color("theme_ink"), sand: color("theme_sand"), stone: color("theme_stone"), font, heroStyle: style, heroImage, heroVideo };
}

export function fontHref(font: string) {
  return `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}:wght@300;400;500;600;700;800&display=swap`;
}

/** CSS that overrides the built-in colours and font. Values are checked above, so they are safe to put in a style tag. */
export function themeCss(s: Settings) {
  const t = readTheme(s);
  return `:root{--color-ink:${t.ink};--color-ink-soft:color-mix(in srgb,${t.ink} 86%,#ffffff);--color-sand:${t.sand};--color-stone:${t.stone};--font-sans:"${t.font}",system-ui,sans-serif;--font-serif:"${t.font}",system-ui,sans-serif}`;
}

/** Background for the homepage hero panel. */
export function heroStyleAttr(s: Settings): React.CSSProperties | undefined {
  const t = readTheme(s);
  if (t.heroStyle === "image") return { backgroundImage: `linear-gradient(rgb(0 0 0 / 0.55), rgb(0 0 0 / 0.65)), url("${t.heroImage}")`, backgroundSize: "cover", backgroundPosition: "center" };
  return undefined;
}
export const heroClass = (s: Settings) => `hero-${readTheme(s).heroStyle}`;
