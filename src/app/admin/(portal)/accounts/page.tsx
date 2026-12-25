import Link from "next/link";
import { requireAdmin, isSuper, type Profile } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { StatusBadge } from "@/components/StatusBanner";
import ReviewButtons from "../ReviewButtons";
import ConfirmEmail from "../ConfirmEmail";
import { unconfirmedIds } from "@/lib/email-status";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ role?: string; status?: string }> }) {
  const { supabase, profile: me } = await requireAdmin();
  const { t, lang } = await getT();
  const sp = await searchParams;
  const { data } = await supabase.from("profiles").select("*").neq("role", "admin").order("created_at", { ascending: false });
  const all = (data ?? []) as Profile[];
  const unconfirmed = await unconfirmedIds();
  const pending = all.filter((p) => p.status === "pending");
  const list = all.filter((p) => (!sp.role || p.role === sp.role) && (!sp.status || p.status === sp.status));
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
          <form className="flex gap-2 text-sm">
            <select name="role" defaultValue={sp.role ?? ""} className="input w-auto">
              <option value="">{t("type")}</option><option value="blogger">{t("blogger")}</option><option value="business">{t("business")}</option>
            </select>
            <select name="status" defaultValue={sp.status ?? ""} className="input w-auto">
              <option value="">{t("status")}</option>
              {["incomplete", "pending", "approved", "rejected", "suspended"].map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}
            </select>
            <button className="btn-outline">{t("search")}</button>
          </form>
        </div>
        <table className="w-full text-sm">
          <thead className="text-start text-black/60">
            <tr><th className="py-2 text-start">{t("name")}</th><th className="text-start">{t("type")}</th><th className="text-start">{t("email")}</th><th className="text-start">{t("status")}</th><th className="text-start">{t("joined")}</th><th /></tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t border-black/10">
                <td className="py-2">{p.full_name}</td>
                <td>{t(p.role)}</td>
                <td dir="ltr" className="text-start">{p.email}</td>
                <td><div className="flex flex-wrap items-center gap-1"><StatusBadge status={p.status} lang={lang} />{unconfirmed.has(p.id) && <ConfirmEmail id={p.id} back="/admin/accounts" lang={lang} />}</div></td>
                <td dir="ltr" className="text-start">{new Date(p.created_at).toLocaleDateString("en-GB")}</td>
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
