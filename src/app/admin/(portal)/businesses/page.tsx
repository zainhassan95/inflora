import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { Avatar } from "@/components/BloggerCard";
import { StatusBadge } from "@/components/StatusBanner";
import AdminNotice from "../AdminNotice";
import DeleteAccountButton from "../DeleteAccountButton";
import { isSuper } from "@/lib/auth";

/** Every business (customer) with contact details, brands and campaign activity. */
export default async function AdminBusinesses({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; saved?: string; error?: string }> }) {
  const { supabase, profile: me } = await requireAdmin();
  const { t, lang } = await getT();
  const sp = await searchParams;
  const [{ data: people }, { data: brands }, { data: camps }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, phone, status, is_admin, created_at").eq("role", "business").order("created_at", { ascending: false }),
    supabase.from("brands").select("id, owner_id, name, logo_url, instagram, business_type"),
    supabase.from("campaigns").select("id, owner_id, status, fee_kwd, campaign_invites(status)"),
  ]);
  const q = (sp.q ?? "").trim().toLowerCase();
  const rows = (people ?? []).map((p) => {
    const bs = (brands ?? []).filter((b) => b.owner_id === p.id);
    const cs = (camps ?? []).filter((c) => c.owner_id === p.id);
    const inv = cs.flatMap((c) => (c.campaign_invites ?? []) as { status: string }[]);
    const acc = cs.reduce((s, c) => s + ((c.campaign_invites ?? []) as { status: string }[]).filter((i) => i.status === "accepted").length * (Number(c.fee_kwd) || 0), 0);
    return { p, bs, cs, sent: inv.length, accepted: inv.filter((i) => i.status === "accepted").length, spend: acc };
  }).filter(({ p, bs }) => (!sp.status || p.status === sp.status) &&
    (!q || [p.full_name, p.email, p.phone, ...bs.map((b) => b.name), ...bs.map((b) => b.instagram)].some((x) => x?.toLowerCase().includes(q))));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1">{t("an_businesses")}</h1>
        <Link href="/admin/accounts/new?role=business" className="btn" data-testid="add-owner">{lang === "ar" ? "+ إضافة صاحب براند" : "+ Add owner"}</Link>
      </div>
      <AdminNotice saved={sp.saved} error={sp.error} savedText={t("adm_saved")} />
      <form className="card grid gap-2 p-4 md:grid-cols-[1fr_200px_auto]">
        <input name="q" defaultValue={sp.q ?? ""} placeholder={t("adm_searchBiz")} className="input" />
        <select name="status" defaultValue={sp.status ?? ""} className="input">
          <option value="">{t("adm_allStatuses")}</option>
          {["approved", "pending", "incomplete", "rejected", "suspended"].map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}
        </select>
        <button className="btn">{t("search")}</button>
      </form>
      <p className="text-sm text-ink/60">{t("adm_total")}: <b data-testid="biz-total">{rows.length}</b></p>
      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-ink/10 text-xs text-ink/55">
            <tr>{["fullName", "adm_brands", "phone", "adm_status", "campaigns", "adm_invitesSent", "accepted", "an_spend", "adm_joined"].map((k) => <th key={k} className="px-3 py-3 text-start font-normal">{t(k)}</th>)}{isSuper(me) && <th />}</tr>
          </thead>
          <tbody>
            {rows.map(({ p, bs, cs, sent, accepted, spend }) => (
              <tr key={p.id} className="border-b border-ink/5 hover:bg-cream/60" data-testid={`biz-${p.id}`}>
                <td className="px-3 py-3"><Link href={`/admin/users/${p.id}`} className="font-medium hover:underline">{p.full_name || "—"}</Link><div className="text-xs text-ink/50" dir="ltr">{p.email}</div></td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {bs.map((b) => <span key={b.id} className="flex items-center gap-1"><Avatar url={b.logo_url} name={b.name} size={22} /><span className="text-xs">{b.name}</span></span>)}
                    {!bs.length && <span className="text-xs text-ink/40">—</span>}
                  </div>
                </td>
                <td className="px-3 py-3 text-xs" dir="ltr">{p.phone}</td>
                <td className="px-3 py-3"><StatusBadge status={p.status} lang={lang} /></td>
                <td className="px-3 py-3 tabular-nums">{cs.length}</td>
                <td className="px-3 py-3 tabular-nums">{sent}</td>
                <td className="px-3 py-3 tabular-nums">{accepted}</td>
                <td className="px-3 py-3 tabular-nums" dir="ltr">{spend.toFixed(3)} KD</td>
                <td className="px-3 py-3 text-xs text-ink/60">{new Date(p.created_at).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB")}</td>
                {isSuper(me) && <td className="px-3 py-3">{p.id !== me.id && <DeleteAccountButton id={p.id} name={p.full_name || p.email || ""} label={lang === "ar" ? "حذف" : "Delete"} confirmText={lang === "ar" ? "حذف حساب {name} نهائياً مع براندته وحملاته؟ لا يمكن التراجع." : "Permanently delete {name} with their brands and campaigns? This can't be undone."} />}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-4 text-sm text-ink/60">{t("noResults")}</p>}
      </div>
    </div>
  );
}
