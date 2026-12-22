"use server";
import { redirect } from "next/navigation";
import { requireMe, uploadMedia } from "@/lib/auth";
import { NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = str(f, k).replace(/,/g, "");
  return v === "" || isNaN(Number(v)) ? null : Number(v);
};

export async function saveBlogger(formData: FormData) {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "blogger") redirect("/dashboard");
  const fail = (m: string) => redirect(`/onboarding/blogger?error=${encodeURIComponent(m)}`);

  let avatar_url: string | null = str(formData, "avatar_current") || null;
  try {
    avatar_url = (await uploadMedia(supabase, user.id, formData.get("avatar"), "avatar")) ?? avatar_url;
  } catch (e) {
    fail((e as Error).message);
  }

  const display_name = str(formData, "display_name");
  if (!display_name) fail("Display name is required");
  const niches = formData.getAll("niches").map(String).filter((n) => (NICHES as readonly string[]).includes(n));
  const links = str(formData, "portfolio_links").split(/\s+/).filter((l) => /^https?:\/\//.test(l)).slice(0, 10);

  const { error } = await supabase.from("blogger_profiles").upsert({
    user_id: user.id,
    display_name,
    avatar_url,
    bio: str(formData, "bio") || null,
    age: (() => { const a = num(formData, "age"); return a != null && a >= 13 && a <= 99 ? Math.round(a) : null; })(),
    gender: ["female", "male"].includes(str(formData, "gender")) ? str(formData, "gender") : null,
    nationality: str(formData, "nationality") || null,
    country: str(formData, "country") || "Kuwait",
    area: str(formData, "area") || null,
    niches,
    accepts_paid: formData.get("accepts_paid") === "on",
    accepts_gifts: formData.get("accepts_gifts") === "on",
    avg_views: num(formData, "avg_views"),
    engagement_rate: num(formData, "engagement_rate"),
    portfolio_links: links,
    updated_at: new Date().toISOString(),
  });
  if (error) fail(error.message);

  const socials = PLATFORMS.map((p) => {
    const handle = str(formData, `handle_${p}`).replace(/^@/, "");
    return handle ? { user_id: user.id, platform: p, handle, url: str(formData, `url_${p}`) || null, followers: num(formData, `followers_${p}`) ?? 0 } : null;
  }).filter((x) => x !== null);
  const services = SERVICES.map((s) => {
    const price = num(formData, `price_${s}`);
    return price != null ? { user_id: user.id, service: s, price_kwd: price } : null;
  }).filter((x) => x !== null);

  await supabase.from("blogger_socials").delete().eq("user_id", user.id);
  if (socials.length) {
    const r = await supabase.from("blogger_socials").insert(socials);
    if (r.error) fail(r.error.message);
  }
  await supabase.from("blogger_services").delete().eq("user_id", user.id);
  if (services.length) {
    const r = await supabase.from("blogger_services").insert(services);
    if (r.error) fail(r.error.message);
  }

  const update: Record<string, string> = { full_name: str(formData, "full_name") || profile.full_name || "", phone: str(formData, "phone") };
  const submit = formData.get("intent") === "submit";
  if (submit) {
    if (!socials.length) fail("Add at least one social account");
    if (!niches.length) fail("Choose at least one niche");
    if (profile.status === "incomplete" || profile.status === "rejected") update.status = "pending";
  }
  const r = await supabase.from("profiles").update(update).eq("id", user.id);
  if (r.error) fail(r.error.message);
  redirect(submit ? "/dashboard" : "/onboarding/blogger?saved=1");
}
