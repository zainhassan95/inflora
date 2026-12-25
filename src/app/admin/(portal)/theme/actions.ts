"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuper } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase/admin";
import { SETTINGS_TAG } from "@/lib/settings";
import { isMediaUrl } from "@/lib/site-media";
import { COLOR_KEYS, FONTS, HERO_STYLES, THEME_KEYS, TEXT_FIELDS, isHex, textKey } from "@/lib/theme";

const PATH = "/admin/theme";
const back = (q: string): never => redirect(`${PATH}?${q}`);

export async function saveTheme(formData: FormData) {
  const { supabase, user } = await requireSuper();
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const values: Record<string, string> = {};
  for (const k of COLOR_KEYS) {
    const v = get(k).toLowerCase();
    if (!isHex(v)) back(`error=${encodeURIComponent("Colours must look like #1a2320.")}`);
    values[k] = v;
  }
  values.theme_font = (FONTS as readonly string[]).includes(get("theme_font")) ? get("theme_font") : "Alexandria";
  values.theme_hero_style = (HERO_STYLES as readonly string[]).includes(get("theme_hero_style")) ? get("theme_hero_style") : "gradient";
  for (const f of TEXT_FIELDS) for (const l of ["ar", "en"]) values[textKey(f, l)] = get(textKey(f, l)).slice(0, 400);

  // Hero image: a new upload replaces the old one; "remove" clears it.
  values.theme_hero_image = get("theme_hero_image_current");
  if (formData.get("remove_hero_image")) values.theme_hero_image = "";
  const file = formData.get("theme_hero_image");
  if (file && typeof file !== "string" && file.size > 0) {
    if (!file.type.startsWith("image/")) back(`error=${encodeURIComponent("The hero background must be an image.")}`);
    if (file.size > 5 * 1024 * 1024) back(`error=${encodeURIComponent("The image is too large (max 5 MB).")}`);
    const admin = getAdminClient() ?? supabase;
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `theme/hero-${Date.now()}.${ext}`;
    const { error } = await admin.storage.from("media").upload(path, file, { contentType: file.type, upsert: true });
    if (error) back(`error=${encodeURIComponent(error.message)}`);
    values.theme_hero_image = admin.storage.from("media").getPublicUrl(path).data.publicUrl;
  }
  values.theme_hero_video = isMediaUrl(get("theme_hero_video")) ? get("theme_hero_video") : "";
  if (values.theme_hero_style === "video" && !values.theme_hero_video) back(`error=${encodeURIComponent("Upload a video to use the video background.")}`);
  if (values.theme_hero_style === "image" && !values.theme_hero_image) back(`error=${encodeURIComponent("Upload an image to use the image background.")}`);

  const now = new Date().toISOString();
  const { error } = await supabase.from("site_settings").upsert(Object.entries(values).map(([key, value]) => ({ key, value, updated_at: now, updated_by: user.id })));
  if (error) back(`error=${encodeURIComponent(error.message)}`);
  await supabase.from("admin_log").insert({ admin_id: user.id, action: "update_theme", target_type: "settings", target_id: "theme", details: values });
  revalidateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  back("saved=1");
}

export async function resetTheme() {
  const { supabase, user } = await requireSuper();
  const { error } = await supabase.from("site_settings").delete().in("key", THEME_KEYS);
  if (error) back(`error=${encodeURIComponent(error.message)}`);
  await supabase.from("admin_log").insert({ admin_id: user.id, action: "reset_theme", target_type: "settings", target_id: "theme", details: {} });
  revalidateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  back("reset=1");
}
