import Link from "next/link";
import { getMe } from "@/lib/auth";
import { getT, NICHES, PLATFORMS } from "@/lib/i18n";
import { getAdminClient } from "@/lib/supabase/admin";
import { BLOGGER_SELECT, type BloggerFull } from "@/components/BloggerCard";
import SocialIcon from "@/components/SocialIcon";

export const metadata = { title: "Inflora · Find influencers" };

const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact" }).format(n);

/**
 * Public influencer search from the home page. Shows only safe details (photo, name, area, interests, followers):
 * never handles, links, phone, email or bio, so businesses can only reach influencers by inviting them through Inflora.
 */
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ interest?: string; area?: string; platform?: string; gender?: string }> }) {
  const sp = await searchParams;
  const { t, lang } = await getT();
  const { profile } = await getMe();
  const ar = lang === "ar";
  const interest = (NICHES as readonly string[]).includes(sp.interest ?? "") ? sp.interest! : "";
  const platform = (PLATFORMS as readonly string[]).includes(sp.platform ?? "") ? sp.platform! : "";
  const gender = sp.gender === "female" || sp.gender === "male" ? sp.gender : "";
  const area = (sp.area ?? "").trim().slice(0, 40);

  const admin = getAdminClient();
  let rows: BloggerFull[] = [];
  if (admin) {
    let q = admin.from("blogger_profiles").select(`${BLOGGER_SELECT}, profiles!inner(status)`).eq("profiles.status", "approved").limit(200);
    if (interest) q = q.contains("niches", [interest]);
    if (gender) q = q.eq("gender", gender);
    if (area) q = q.ilike("area", `%${area.replace(/[%_]/g, "")}%`);
    const { data } = await q;
    rows = ((data ?? []) as unknown as BloggerFull[])
      .filter((b) => !platform || b.blogger_socials.some((s) => s.platform === platform))
      .sort((a, b) => Number(!!b.avatar_url) - Number(!!a.avatar_url));
  }
  const canInvite = profile?.role === "business" && profile.status === "approved";
  const inviteHref = canInvite ? "/campaigns/new" : profile ? "/dashboard" : "/signup?role=business";
  const select = "input w-auto min-w-0 flex-1 rounded-full sm:flex-none";

  return (
    <div className="space-y-8">
      <div className="hero-gradient full-bleed -mt-8 bg-ink px-4 pb-10 pt-12 text-sand">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-serif text-4xl text-cream md:text-5xl">{ar ? "ابحث عن البلوقرز" : "Find influencers"}</h1>
          <p className="mt-2 text-sand/75">{ar ? "بلوقرز معتمدون من فريق Inflora. اختر من يناسب براندك، وأرسل الدعوات من خلال المنصة." : "Influencers approved by the Inflora team. Pick who fits your brand and invite them through the platform."}</p>
          <form className="mt-6 flex flex-wrap gap-2 text-ink" data-testid="search-filters">
            <select name="interest" defaultValue={interest} className={select} aria-label={t("interests")}>
              <option value="">{ar ? "كل الاهتمامات" : "All interests"}</option>
              {NICHES.map((n) => <option key={n} value={n}>{t(`n_${n}`)}</option>)}
            </select>
            <select name="platform" defaultValue={platform} className={select} aria-label="Platform">
              <option value="">{ar ? "كل المنصات" : "All platforms"}</option>
              {PLATFORMS.map((p) => <option key={p} value={p}>{t(`p_${p}`)}</option>)}
            </select>
            <select name="gender" defaultValue={gender} className={select} aria-label={t("gender")}>
              <option value="">{ar ? "الجنس: الكل" : "Gender: any"}</option>
              <option value="female">{t("female")}</option><option value="male">{t("male")}</option>
            </select>
            <input name="area" defaultValue={area} placeholder={ar ? "المنطقة (مثال: السالمية)" : "Area (e.g. Salmiya)"} className={select} />
            <button className="rounded-full bg-sand px-6 py-2 text-sm font-medium text-ink hover:bg-stone">{ar ? "ابحث" : "Search"}</button>
          </form>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/60" data-testid="result-count">
          {ar ? `${rows.length.toLocaleString("ar-EG")} بلوقر` : `${rows.length} influencer${rows.length === 1 ? "" : "s"}`}
          {interest && ` · ${t(`n_${interest}`)}`}
        </p>
        {!canInvite && (
          <Link href={inviteHref} className="btn">{ar ? "سجّل كصاحب براند لترسل الدعوات" : "Sign up as a brand to send invitations"}</Link>
        )}
      </div>

      {!rows.length ? (
        <div className="card py-12 text-center">
          <p className="font-medium">{ar ? "لا يوجد بلوقرز بهذه المواصفات حالياً." : "No influencers match these filters yet."}</p>
          <p className="mt-1 text-sm text-ink/60">{ar ? "جرّب اهتماماً آخر أو أزل بعض الفلاتر. ينضم بلوقرز جدد كل أسبوع." : "Try another interest or remove some filters. New influencers join every week."}</p>
          <Link href="/search" className="btn-outline mt-5">{ar ? "عرض الكل" : "Show all"}</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" data-testid="results">
          {rows.map((b) => {
            const total = b.blogger_socials.reduce((s, x) => s + (x.followers || 0), 0);
            return (
              <div key={b.user_id} className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white" data-testid="result-card">
                <div className="relative aspect-[4/5] bg-stone">
                  {b.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.avatar_url} alt={b.display_name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center font-serif text-6xl text-ink/30">{b.display_name.slice(0, 1)}</span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  {total > 0 && <span className="absolute start-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-xs text-white backdrop-blur" dir="ltr">{compact(total)} {ar ? "متابع" : "followers"}</span>}
                  <div className="absolute inset-x-3 bottom-3 text-white">
                    <div className="truncate text-base font-semibold">{b.display_name}</div>
                    {b.area && <div className="truncate text-xs text-white/75">{b.area}</div>}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-3">
                  <div className="flex flex-wrap gap-1">
                    {b.niches.slice(0, 3).map((n) => <span key={n} className="rounded-full bg-stone px-2 py-0.5 text-[11px]">{t(`n_${n}`)}</span>)}
                  </div>
                  <div className="mt-auto flex flex-wrap gap-3 text-xs text-ink/70" dir="ltr">
                    {b.blogger_socials.map((s) => (
                      <span key={s.platform} className="flex items-center gap-1" title={t(`p_${s.platform}`)}><SocialIcon name={`social_${s.platform}`} />{s.followers ? compact(s.followers) : "—"}</span>
                    ))}
                  </div>
                  <Link href={inviteHref} className="btn w-full py-2 text-xs" data-testid="invite">{ar ? "ادعُ للحملة" : "Invite to a campaign"}</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="text-center text-xs text-ink/50">{ar ? "للحفاظ على خصوصية البلوقرز، تتم كل الدعوات والتواصل من خلال Inflora." : "To protect influencers' privacy, all invitations and contact happen through Inflora."}</p>
    </div>
  );
}
