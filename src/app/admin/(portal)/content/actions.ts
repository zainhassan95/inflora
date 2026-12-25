"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuper } from "@/lib/auth";
import { SETTINGS_TAG } from "@/lib/settings";
import { isMediaUrl, type GalleryItem, type Package } from "@/lib/site-media";

const back = (q: string): never => redirect(`/admin/content?${q}`);
const fail = (m: string): never => back(`error=${encodeURIComponent(m)}`);

export async function saveContent(formData: FormData) {
  const { supabase, user } = await requireSuper();
  const get = (k: string) => String(formData.get(k) ?? "").trim();

  let packages: Package[] = [], gallery: GalleryItem[] = [];
  try { packages = JSON.parse(get("pricing_packages") || "[]"); gallery = JSON.parse(get("home_gallery") || "[]"); } catch { fail("Something went wrong reading the form."); }
  packages = packages.map((p) => ({ n: Math.round(Number(p.n)), price: Number(p.price), popular: !!p.popular }));
  if (!packages.length || packages.length > 6) fail("Add between 1 and 6 packages.");
  if (packages.some((p) => !(p.n > 0) || !(p.price >= 0) || p.price > 100000)) fail("Each package needs a number of influencers and a price.");
  if (gallery.some((g) => !isMediaUrl(g.url))) fail("A gallery file is not from our storage. Upload it again.");
  gallery = gallery.slice(0, 24).map((g) => ({ url: g.url, caption_ar: String(g.caption_ar ?? "").slice(0, 200), caption_en: String(g.caption_en ?? "").slice(0, 200) }));

  const values: Record<string, string> = {
    pricing_packages: JSON.stringify(packages),
    pricing_features_ar: get("pricing_features_ar").slice(0, 1500),
    pricing_features_en: get("pricing_features_en").slice(0, 1500),
    home_gallery: JSON.stringify(gallery),
    gallery_title_ar: get("gallery_title_ar").slice(0, 120),
    gallery_title_en: get("gallery_title_en").slice(0, 120),
  };
  for (const k of ["media_biz", "media_creator"]) {
    const v = get(k);
    if (v && !isMediaUrl(v)) fail("A file is not from our storage. Upload it again.");
    values[k] = v;
  }
  const now = new Date().toISOString();
  const { error } = await supabase.from("site_settings").upsert(Object.entries(values).map(([key, value]) => ({ key, value, updated_at: now, updated_by: user.id })));
  if (error) fail(error.message);
  await supabase.from("admin_log").insert({ admin_id: user.id, action: "update_content", target_type: "settings", target_id: "content", details: { packages, gallery: gallery.length } });
  revalidateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  back("saved=1");
}
