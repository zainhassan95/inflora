import { getAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { requireAdmin, isSuper } from "@/lib/auth";
import DeleteAccountButton from "../DeleteAccountButton";
import AdminNotice from "../AdminNotice";
import { getT, NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";
import { BLOGGER_SELECT_FULL, type BloggerFull } from "@/components/BloggerCard";
import InfluencerCard, { influencerLabels } from "@/components/InfluencerCard";
import { StatusBadge } from "@/components/StatusBanner";

export default async function AdminInfluencers({ searchParams }: { searchParams: Promise<{ status?: string; niche?: string; q?: string; saved?: string; error?: string }> }) {
  const { supabase, profile: me } = await requireAdmin();
  const { t, lang } = await getT();
  const sp = await searchParams;
  const [{ data: people }, { data: bps }] = await Promise.all([
    supabase.from("profiles").select("id, email, phone, full_name, status, created_at").eq("role", "blogger").order("created_at", { ascending: false }),
    (getAdminClient() ?? supabase).from("blogger_profiles").select(BLOGGER_SELECT_FULL),
  ]);
  const bpBy = Object.fromEntries(((bps ?? []) as BloggerFull[]).map((b) => [b.user_id, b]));
  const q = (sp.q ?? "").trim().toLowerCase();
  const rows = (people ?? []).map((p) => ({ p, b: bpBy[p.id] as BloggerFull | undefined })).filter(({ p, b }) =>
    (!sp.status || p.status === sp.status) && (!sp.niche || b?.niches.includes(sp.niche)) &&
    (!q || [p.full_name, p.email, p.phone, b?.display_name, ...(b?.blogger_socials.map((s) => s.handle) ?? [])].some((x) => x?.toLowerCase().includes(q))));
  const count = (s: string) => (people ?? []).filter((p) => p.status === s).length;
  const L = influencerLabels(t, NICHES, PLATFORMS, SERVICES);
  const date = (d: string) => new Date(d).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1">{t("adm_influencers")}</h1>
        <Link href="/admin/accounts/new?role=blogger" className="btn" data-testid="add-influencer">{lang === "ar" ? "+ إضافة بلوقر" : "+ Add influencer"}</Link>
      </div>
      <AdminNotice saved={sp.saved} error={sp.error} savedText={t("adm_saved")} />
      <div className="flex flex-wrap gap-2 text-sm">
        <span className="chip bg-white">{t("adm_total")}: <b className="ms-1" data-testid="inf-total">{people?.length ?? 0}</b></span>
        {["approved", "pending", "incomplete", "rejected", "suspended"].map((s) => count(s) > 0 && <span key={s} className="chip bg-white">{t(`st_${s}`)}: <b className="ms-1">{count(s)}</b></span>)}
      </div>
      <form className="card grid gap-2 p-4 md:grid-cols-[1fr_180px_180px_auto]">
        <input name="q" defaultValue={sp.q ?? ""} placeholder={t("adm_searchInf")} className="input" />
        <select name="status" defaultValue={sp.status ?? ""} className="input">
          <option value="">{t("adm_allStatuses")}</option>
          {["approved", "pending", "incomplete", "rejected", "suspended"].map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}
        </select>
        <select name="niche" defaultValue={sp.niche ?? ""} className="input">
          <option value="">{t("allNiches")}</option>
          {NICHES.map((n) => <option key={n} value={n}>{t(`n_${n}`)}</option>)}
        </select>
        <button className="btn">{t("search")}</button>
      </form>
      {!rows.length && <p className="rounded-xl bg-white p-4 text-sm text-ink/60">{t("adm_noInfluencers")}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ p, b }) => (
          <div key={p.id} className="flex flex-col gap-1" data-testid={`inf-${p.id}`}>
            <div className="flex items-center justify-between gap-2 px-1 text-xs text-ink/60">
              <span className="truncate" dir="ltr">{p.email}{p.phone ? ` · ${p.phone}` : ""}</span>
              <span className="flex shrink-0 items-center gap-2"><span>{date(p.created_at)}</span><StatusBadge status={p.status} lang={lang} />{isSuper(me) && <DeleteAccountButton id={p.id} name={b?.display_name || p.full_name || p.email || ""} label={lang === "ar" ? "حذف" : "Delete"} confirmText={lang === "ar" ? "حذف حساب {name} نهائياً؟ لا يمكن التراجع." : "Permanently delete {name}? This can't be undone."} />}</span>
            </div>
            {b ? (
              <InfluencerCard b={b} L={L} action={<Link href={`/admin/users/${p.id}`} className="btn-outline shrink-0 px-3 py-1 text-xs">{t("viewProfile")}</Link>} />
            ) : (
              <div className="card text-sm">{p.full_name || p.email} — <Link className="underline" href={`/admin/users/${p.id}`}>{t("viewProfile")}</Link></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
