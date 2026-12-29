"use server";
import { cleanHandle } from "@/lib/handle";
import { after } from "next/server";
import { changedFields, notifyProfileEdit } from "@/lib/profile-notify";
import { tidyArea, tidyNationality } from "@/lib/tidy";
import { getAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { requireMe, uploadMedia } from "@/lib/auth";
import { NICHES, PLATFORMS } from "@/lib/i18n";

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

  // What the profile looked like before, to tell the team what changed
  const adminDb = getAdminClient() ?? supabase;
  const [{ data: before }, { data: beforeSocials }] = await Promise.all([
    adminDb.from("blogger_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    adminDb.from("blogger_socials").select("platform, handle, url, followers").eq("user_id", user.id),
  ]);
  const display_name = str(formData, "display_name");
  if (!display_name) fail("Display name is required");
  const niches = formData.getAll("niches").map(String).filter((n) => (NICHES as readonly string[]).includes(n));
  const links = str(formData, "portfolio_links").split(/\s+/).filter((l) => /^https?:\/\//.test(l)).slice(0, 10);

  // Written with the server key: since contact details were hidden (0010), signed-in users can't read bio/links,
  // and Postgres needs that read access for an upsert. The row is always the signed-in influencer's own (user.id).
  const row = {
    user_id: user.id,
    display_name,
    avatar_url,
    bio: str(formData, "bio") || null,
    age: (() => { const a = num(formData, "age"); return a != null && a >= 13 && a <= 99 ? Math.round(a) : null; })(),
    gender: ["female", "male"].includes(str(formData, "gender")) ? str(formData, "gender") : null,
    nationality: tidyNationality(str(formData, "nationality")),
    country: str(formData, "country") || "Kuwait",
    area: tidyArea(str(formData, "area")),
    niches,
    avg_views: num(formData, "avg_views"),
    engagement_rate: num(formData, "engagement_rate"),
    portfolio_links: links,
    updated_at: new Date().toISOString(),
  };
  const { error } = await adminDb.from("blogger_profiles").upsert(row);
  if (error) fail(error.message);

  const socials = PLATFORMS.map((p) => {
    const handle = cleanHandle(str(formData, `handle_${p}`));
    return handle ? { user_id: user.id, platform: p, handle, url: str(formData, `url_${p}`) || null, followers: num(formData, `followers_${p}`) ?? 0 } : null;
  }).filter((x) => x !== null);

  await supabase.from("blogger_socials").delete().eq("user_id", user.id);
  if (socials.length) {
    const r = await supabase.from("blogger_socials").insert(socials);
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

  const key = (s: { platform: string; handle: string; url: string | null; followers: number | null }[] | null) =>
    (s ?? []).map((x) => `${x.platform}:${x.handle}:${x.url ?? ""}:${x.followers ?? 0}`).sort();
  const fields = changedFields([
    ["name", profile.full_name ?? "", update.full_name], ["name", before?.display_name, row.display_name],
    ["phone", profile.phone ?? "", update.phone], ["photo", before?.avatar_url, row.avatar_url], ["bio", before?.bio, row.bio],
    ["age", before?.age, row.age], ["gender", before?.gender, row.gender], ["nationality", before?.nationality, row.nationality],
    ["country", before?.country, row.country], ["area", before?.area, row.area], ["interests", [...(before?.niches ?? [])].sort(), [...niches].sort()],
    ["stats", [before?.avg_views == null ? null : Number(before.avg_views), before?.engagement_rate == null ? null : Number(before.engagement_rate)], [row.avg_views, row.engagement_rate]],
    ["links", before?.portfolio_links ?? [], links], ["socials", key(beforeSocials), key(socials)],
  ]);
  // Only for accounts already sent for review: a brand-new profile already tells the team through the review queue
  if (before && profile.status !== "incomplete") after(() => notifyProfileEdit(user.id, row.display_name || profile.full_name || "", "blogger", fields));
  redirect(submit ? "/dashboard" : "/onboarding/blogger?saved=1");
}
