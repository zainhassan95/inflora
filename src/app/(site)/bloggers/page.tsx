import Link from "next/link";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT, NICHES, PLATFORMS } from "@/lib/i18n";
import { BLOGGER_SELECT, type BloggerFull } from "@/components/BloggerCard";
import InfluencerCard, { influencerLabels } from "@/components/InfluencerCard";
import { SERVICES } from "@/lib/i18n";

export default async function Bloggers({ searchParams }: { searchParams: Promise<{ niche?: string; platform?: string; min?: string; gender?: string }> }) {
  const { supabase, profile } = await requireMe();
  if (profile.status !== "approved" || profile.role === "blogger") redirect("/dashboard");
  const { t } = await getT();
  const L = influencerLabels(t, NICHES, PLATFORMS, SERVICES);
  const sp = await searchParams;
  let q = supabase.from("blogger_profiles").select(BLOGGER_SELECT);
  if (sp.niche) q = q.contains("niches", [sp.niche]);
  if (sp.gender) q = q.eq("gender", sp.gender);
  const { data } = await q.limit(200);
  const min = Number(sp.min) || 0;
  const list = ((data ?? []) as BloggerFull[]).filter((b) => {
    const socials = sp.platform ? b.blogger_socials.filter((s) => s.platform === sp.platform) : b.blogger_socials;
    if (sp.platform && !socials.length) return false;
    return socials.reduce((s, x) => s + x.followers, 0) >= min;
  });

  return (
    <div className="space-y-6">
      <h1 className="h1">{t("browseBloggers")}</h1>
      <form className="card grid gap-2 md:grid-cols-5">
        <select name="niche" defaultValue={sp.niche ?? ""} className="input"><option value="">{t("allNiches")}</option>{NICHES.map((n) => <option key={n} value={n}>{t(`n_${n}`)}</option>)}</select>
        <select name="platform" defaultValue={sp.platform ?? ""} className="input"><option value="">—</option>{PLATFORMS.map((p) => <option key={p} value={p}>{t(`p_${p}`)}</option>)}</select>
        <select name="gender" defaultValue={sp.gender ?? ""} className="input"><option value="">{t("gender")}</option><option value="female">{t("female")}</option><option value="male">{t("male")}</option></select>
        <input name="min" type="number" min={0} dir="ltr" placeholder={t("minFollowers")} defaultValue={sp.min ?? ""} className="input" />
        <button className="btn">{t("search")}</button>
      </form>
      {/* labels for the cards */}
      {!list.length && <p className="text-sm text-black/60">{t("noResults")}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((b) => (
          <InfluencerCard key={b.user_id} b={b} L={L}
            action={<Link href={`/bloggers/${b.user_id}`} className="btn-outline shrink-0 px-3 py-1 text-xs">{t("viewProfile")}</Link>} />
        ))}
      </div>
    </div>
  );
}
