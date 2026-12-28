import { areaKey, nationalityLabel, tidyArea, tidyNationality } from "@/lib/tidy";
import Link from "next/link";
import { requireAdmin, isSuper, type Profile } from "@/lib/auth";
import { getT, NICHES } from "@/lib/i18n";
import { getAdminClient } from "@/lib/supabase/admin";
import { StatusBadge } from "@/components/StatusBanner";
import ReviewButtons from "../ReviewButtons";
import ConfirmEmail from "../ConfirmEmail";
import { unconfirmedIds } from "@/lib/email-status";

export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { supabase, profile: me } = await requireAdmin();
  const { t, lang } = await getT();
  const sp = await searchParams;
  const { data } = await supabase.from("profiles").select("*").neq("role", "admin").order("created_at", { ascending: false });
  const all = (data ?? []) as Profile[];
  const unconfirmed = await unconfirmedIds();
  const pending = all.filter((p) => p.status === "pending");
  // Extra details for the filters: influencer country/area/gender/interests and brand names (server key, admin only)
  const db = getAdminClient() ?? supabase;
  const [{ data: bps }, { data: brs }] = await Promise.all([
    db.from("blogger_profiles").select("user_id, display_name, country, area, gender, nationality, niches"),
    db.from("brands").select("owner_id, name, address"),
  ]);
  type Extra = { country?: string | null; area?: string | null; gender?: string | null; nationality?: string | null; niches?: string[]; text: string };
  const extra = new Map<string, Extra>();
  for (const b of bps ?? []) extra.set(b.user_id, { country: b.country, area: b.area, gender: b.gender, nationality: b.nationality, niches: b.niches ?? [], text: [b.display_name, b.area, b.country, b.nationality].join(" ") });
  for (const b of brs ?? []) { const e = extra.get(b.owner_id) ?? { text: "" }; e.text += ` ${b.name ?? ""} ${b.address ?? ""}`; extra.set(b.owner_id, e); }
  const norm = (v: unknown) => String(v ?? "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
  const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x && !!x.trim()).map((x) => x.trim()))].sort();
  const countries = uniq([...extra.values()].map((e) => e.country));
  // One option per area / nationality, however people spelled it
  const areaMap = new Map<string, string>();
  for (const e of extra.values()) { const k = areaKey(e.area); if (k && !areaMap.has(k)) areaMap.set(k, tidyArea(e.area)!); }
  const areas = [...areaMap.entries()].sort((a, b) => a[1].localeCompare(b[1], "ar"));
  const natKeys = [...new Set([...extra.values()].map((e) => tidyNationality(e.nationality)).filter((x): x is string => !!x))];
  const nationalities = natKeys.map((k) => [k, nationalityLabel(k, lang)] as const).sort((a, b) => a[1].localeCompare(b[1], lang));
  const q = norm(sp.q);
  const list = all.filter((p) => {
    const e = extra.get(p.id);
    if (sp.role && p.role !== sp.role) return false;
    if (sp.status && p.status !== sp.status) return false;
    if (sp.country && e?.country !== sp.country) return false;
    if (sp.area && areaKey(e?.area) !== areaKey(sp.area)) return false;
    if (sp.gender && e?.gender !== sp.gender) return false;
    if (sp.nationality && tidyNationality(e?.nationality) !== tidyNationality(sp.nationality)) return false;
    if (sp.niche && !e?.niches?.includes(sp.niche)) return false;
    if (sp.email === "unconfirmed" && !unconfirmed.has(p.id)) return false;
    if (sp.email === "confirmed" && unconfirmed.has(p.id)) return false;
    if (q && !norm([p.full_name, p.email, p.phone, e?.text].join(" ")).includes(q)) return false;
    return true;
  });
  const filtered = ["q", "role", "status", "country", "area", "gender", "nationality", "niche", "email"].some((k) => sp[k]);
  const counts = {
    bloggers: all.filter((p) => p.role === "blogger" && p.status === "approved").length,
    businesses: all.filter((p) => p.role === "business" && p.status === "approved").length,
    pending: pending.length,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1 mb-0">{t("adm_review")}</h1>
        <div className="flex flex-wrap gap-2">
          {isSuper(me) && <Link href="/admin/staff#add-admin" className="btn-outline" data-testid="add-admin">+ {lang === "ar" ? "إضافة مشرف" : "Add admin"}</Link>}
          <Link href="/admin/accounts/new" className="btn" data-testid="add-account">+ {lang === "ar" ? "إضافة حساب" : "Add account"}</Link>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[["blogger", counts.bloggers], ["business", counts.businesses], ["pendingReview", counts.pending]].map(([k, v]) => (
          <div key={k} className="card"><div className="text-sm text-black/60">{t(String(k))}</div><div className="font-serif text-3xl">{v}</div></div>
        ))}
      </div>

      <section className="card">
        <h2 className="h2">{t("pendingReview")}</h2>
        {!pending.length && <p className="text-sm text-black/60">{t("nothingPending")}</p>}
        <ul className="divide-y divide-black/10">
          {pending.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between">
              <div>
                <Link href={`/admin/users/${p.id}`} className="font-medium underline">{p.full_name || p.email}</Link>
                <div className="text-xs text-black/60">{t(p.role)} · <span dir="ltr">{p.email}</span></div>
                {p.phone && <div className="text-xs text-black/60" data-testid="pending-phone">📞 <span dir="ltr" className="select-all">{p.phone}</span></div>}
                {unconfirmed.has(p.id) && <div className="mt-1"><ConfirmEmail id={p.id} back="/admin/accounts" lang={lang} /></div>}
              </div>
              <ReviewButtons id={p.id} status={p.status} lang={lang} />
            </li>
          ))}
        </ul>
      </section>

      <section className="card overflow-x-auto">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="h2 mb-0">{t("allAccounts")}</h2>
          <span className="text-sm text-ink/60" data-testid="result-count">{list.length} / {all.length}</span>
        </div>
        <form className="mb-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-5" data-testid="account-filters">
          <input name="q" defaultValue={sp.q ?? ""} className="input lg:col-span-2" placeholder={lang === "ar" ? "ابحث بالاسم، الإيميل، الهاتف، البراند أو المنطقة" : "Search name, email, phone, brand or area"} />
          <select name="role" defaultValue={sp.role ?? ""} className="input">
            <option value="">{t("type")}: {lang === "ar" ? "الكل" : "All"}</option><option value="blogger">{t("blogger")}</option><option value="business">{t("business")}</option>
          </select>
          <select name="status" defaultValue={sp.status ?? ""} className="input">
            <option value="">{t("status")}: {lang === "ar" ? "الكل" : "All"}</option>
            {["incomplete", "pending", "approved", "rejected", "suspended"].map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}
          </select>
          <select name="email" defaultValue={sp.email ?? ""} className="input">
            <option value="">{lang === "ar" ? "الإيميل: الكل" : "Email: All"}</option>
            <option value="unconfirmed">{lang === "ar" ? "غير مؤكد" : "Not confirmed"}</option>
            <option value="confirmed">{lang === "ar" ? "مؤكد" : "Confirmed"}</option>
          </select>
          <select name="country" defaultValue={sp.country ?? ""} className="input">
            <option value="">{lang === "ar" ? "الدولة: الكل" : "Country: All"}</option>
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select name="area" defaultValue={sp.area ?? ""} className="input">
            <option value="">{lang === "ar" ? "المنطقة: الكل" : "Area: All"}</option>
            {areas.map(([k, label]) => <option key={k} value={label}>{label}</option>)}
          </select>
          <select name="niche" defaultValue={sp.niche ?? ""} className="input">
            <option value="">{lang === "ar" ? "الاهتمام: الكل" : "Interest: All"}</option>
            {NICHES.map((n) => <option key={n} value={n}>{t(`n_${n}`)}</option>)}
          </select>
          <select name="gender" defaultValue={sp.gender ?? ""} className="input">
            <option value="">{lang === "ar" ? "الجنس: الكل" : "Gender: All"}</option>
            <option value="female">{t("female")}</option><option value="male">{t("male")}</option>
          </select>
          <select name="nationality" defaultValue={sp.nationality ?? ""} className="input">
            <option value="">{lang === "ar" ? "الجنسية: الكل" : "Nationality: All"}</option>
            {nationalities.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          <div className="flex gap-2 lg:col-span-5">
            <button className="btn" data-testid="apply-filters">{t("search")}</button>
            {filtered && <Link href="/admin/accounts" className="btn-outline">{lang === "ar" ? "مسح الفلاتر" : "Clear filters"}</Link>}
          </div>
        </form>
        <table className="w-full text-sm">
          <thead className="text-start text-black/60">
            <tr className="[&>th]:px-3 [&>th]:py-2 [&>th]:text-center [&>th]:font-semibold"><th>{t("name")}</th><th>{t("type")}</th><th>{t("email")}</th><th>{lang === "ar" ? "الدولة" : "Country"}</th><th>{t("status")}</th><th>{t("joined")}</th><th /></tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t border-black/10 [&>td]:px-3 [&>td]:py-2 [&>td]:text-center">
                <td>{p.full_name}</td>
                <td>{t(p.role)}</td>
                <td><span dir="ltr" className="break-all">{p.email}</span></td>
                <td className="text-xs text-ink/70">{extra.get(p.id)?.country || "—"}</td>
                <td><div className="flex flex-wrap items-center justify-center gap-1"><StatusBadge status={p.status} lang={lang} />{unconfirmed.has(p.id) && <ConfirmEmail id={p.id} back="/admin/accounts" lang={lang} />}</div></td>
                <td><span dir="ltr">{new Date(p.created_at).toLocaleDateString("en-GB")}</span></td>
                <td><Link className="btn-ghost" href={`/admin/users/${p.id}`}>{t("view")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="py-4 text-sm text-black/60">{t("noResults")}</p>}
      </section>
    </div>
  );
}
