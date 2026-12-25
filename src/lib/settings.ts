import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient as createAnon } from "@supabase/supabase-js";

/** Settings the admin can edit from /admin/settings. */
export const SOCIAL_KEYS = ["social_facebook", "social_instagram", "social_tiktok", "social_snapchat", "social_x", "social_threads", "social_youtube", "social_linkedin"] as const;
export const CONTACT_KEYS = ["contact_whatsapp", "contact_phone", "contact_email"] as const;
export const ANNOUNCE_KEYS = ["announcement_ar", "announcement_en", "announcement_link"] as const;
/** Public tracking IDs: they end up in the page anyway (pixels), so they live with the public settings. */
export const PIXEL_KEYS = ["pixel_meta", "pixel_tiktok", "pixel_snapchat", "ga4_id", "gtm_id", "gads_id"] as const;
/** Private API tokens: stored in secret_settings (super admin only) and used only on the server. */
export const TOKEN_KEYS = ["token_meta_capi", "token_tiktok_events", "token_snapchat_capi", "ga4_api_secret"] as const;
export const SETTING_KEYS = [...SOCIAL_KEYS, ...CONTACT_KEYS, ...ANNOUNCE_KEYS, ...PIXEL_KEYS];

export type Settings = Record<string, string>;

/** Tag to pass to revalidateTag after saving settings. */
export const SETTINGS_TAG = "site-settings";

/** Public settings are the same for everyone, so they're cached (and refreshed on save) instead of read on every page. */
const loadSettings = unstable_cache(async (): Promise<Settings> => {
  const supabase = createAnon(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("site_settings").select("key, value");
  // Throwing keeps a failed read out of the cache, so the next request tries again.
  if (error || !data) throw new Error(`site_settings: ${error?.message ?? "no data"}`);
  return Object.fromEntries(data.map((r) => [r.key, r.value]));
}, ["site-settings"], { tags: [SETTINGS_TAG], revalidate: 600 });

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    return await loadSettings();
  } catch {
    return {};
  }
});

/** Turn what the admin typed (a handle or a full link) into a link. */
export function socialUrl(key: string, v: string) {
  const s = v.trim();
  if (!s) return null;
  if (/^https?:\/\//.test(s)) return s;
  const h = s.replace(/^@/, "");
  const base: Record<string, string> = {
    social_instagram: "https://instagram.com/", social_tiktok: "https://www.tiktok.com/@", social_snapchat: "https://www.snapchat.com/add/",
    social_facebook: "https://www.facebook.com/", social_x: "https://x.com/", social_threads: "https://www.threads.com/@", social_youtube: "https://www.youtube.com/@", social_linkedin: "https://www.linkedin.com/company/",
  };
  return (base[key] ?? "https://") + h;
}
