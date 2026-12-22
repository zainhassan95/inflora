import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Settings the admin can edit from /admin/settings. */
export const SOCIAL_KEYS = ["social_instagram", "social_tiktok", "social_snapchat", "social_x", "social_youtube", "social_linkedin"] as const;
export const CONTACT_KEYS = ["contact_whatsapp", "contact_phone", "contact_email"] as const;
export const ANNOUNCE_KEYS = ["announcement_ar", "announcement_en", "announcement_link"] as const;
export const SETTING_KEYS = [...SOCIAL_KEYS, ...CONTACT_KEYS, ...ANNOUNCE_KEYS];

export type Settings = Record<string, string>;

export const getSettings = cache(async (): Promise<Settings> => {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value");
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
});

/** Turn what the admin typed (a handle or a full link) into a link. */
export function socialUrl(key: string, v: string) {
  const s = v.trim();
  if (!s) return null;
  if (/^https?:\/\//.test(s)) return s;
  const h = s.replace(/^@/, "");
  const base: Record<string, string> = {
    social_instagram: "https://instagram.com/", social_tiktok: "https://www.tiktok.com/@", social_snapchat: "https://www.snapchat.com/add/",
    social_x: "https://x.com/", social_youtube: "https://www.youtube.com/@", social_linkedin: "https://www.linkedin.com/company/",
  };
  return (base[key] ?? "https://") + h;
}
