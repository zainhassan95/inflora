import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import LiveRefresh from "@/components/LiveRefresh";
import { Avatar } from "@/components/BloggerCard";

type Row = {
  id: string; title: string; status: string; created_at: string; event_date: string | null; location_type: string; location_name: string | null;
  reward_type: string; fee_kwd: number | null; niches: string[]; owner_id: string;
  brands: { name: string; logo_url: string | null } | null;
  campaign_invites: { id: string; influencer_id: string; status: string; responded_at: string | null }[];
  campaign_files: { id: string }[];
};

const tone: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50", accepted: "border-emerald-200 bg-emerald-50",
  declined: "border-red-200 bg-red-50", cancelled: "border-ink/10 bg-stone",
};

export default async function AdminCampaigns({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { supabase } = await requireAdmin();
  const { t, lang } = await getT();
  const sp = await searchParams;
  const { data } = await supabase
    .from("campaigns")
    .select("id, title, status, created_at, event_date, location_type, location_name, reward_type, fee_kwd, niches, owner_id, brands(name, logo_url), campaign_invites(id, influencer_id, status, responded_at), campaign_files(id)")
    .order("created_at", { ascending: false })
    .limit(300);
  const all = (data ?? []) as unknown as Row[];

  const ownerIds = [...new Set(all.map((c) => c.owner_id))];
  const infIds = [...new Set(all.flatMap((c) => c.campaign_invites.map((i) => i.influencer_id)))];
  const [{ data: owners }, { data: infs }] = await Promise.all([
    ownerIds.length ? supabase.from("profiles").select("id, full_name, email").in("id", ownerIds) : Promise.resolve({ data: [] }),
    infIds.length ? supabase.from("profiles").select("id, full_name, email, blogger_profiles(display_name, avatar_url)").in("id", infIds) : Promise.resolve({ data: [] }),
  ]);
  const ownerBy = Object.fromEntries((owners ?? []).map((o) => [o.id, o]));
  type Inf = { id: string; full_name: string | null; email: string; blogger_profiles: { display_name: string; avatar_url: string | null } | { display_name: string; avatar_url: string | null }[] | null };
  const infBy = Object.fromEntries(((infs ?? []) as Inf[]).map((o) => {
    const bp = Array.isArray(o.blogger_profiles) ? o.blogger_profiles[0] : o.blogger_profiles;
    return [o.id, { name: bp?.display_name || o.full_name || o.email, avatar: bp?.avatar_url ?? null }];
  }));

  const q = (sp.q ?? "").trim().toLowerCase();
  const list = [...all].sort((a, b) => Number(b.status === "pending_review") - Number(a.status === "pending_review")).filter((c) => (!sp.status || c.status === sp.status) &&
    (!q || [c.title, c.brands?.name, ownerBy[c.owner_id]?.full_name, ownerBy[c.owner_id]?.email].some((x) => x?.toLowerCase().includes(q))));

  const invites = all.flatMap((c) => c.campaign_invites);
  const n = (s: string) => invites.filter((i) => i.status === s).length;
  const answered = n("accepted") + n("declined");
  const stats: [string, string | number][] = [
    ["status_pending_review", all.filter((c) => c.status === "pending_review").length],
    ["adm_totalCampaigns", all.length],
    ["status_active", all.filter((c) => c.status === "active").length],
    ["adm_invitesSent", invites.length],
    ["accepted", n("accepted")],
    ["pendingShort", n("pending")],
    ["declinedShort", n("declined")],
    ["adm_acceptRate", answered ? `${Math.round((n("accepted") / answered) * 100)}%` : "—"],
  ];
  const date = (d: string) => new Date(d.length === 10 ? d + "T00:00" : d).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1">{t("campaigns")}</h1>
        <LiveRefresh table="campaign_invites" filter="status=neq.__none__" label={t("live")} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {stats.map(([k, v]) => (
          <div key={k} className="card p-4"><div className="text-xs text-ink/60">{t(k)}</div><div className="font-serif text-3xl" data-testid={`stat-${k}`}>{v}</div></div>
        ))}
      </div>

      <form className="card grid gap-2 p-4 sm:grid-cols-[1fr_200px_auto]">
        <input name="q" defaultValue={sp.q ?? ""} placeholder={t("adm_search")} className="input" />
        <select name="status" defaultValue={sp.status ?? ""} className="input">
          <option value="">{t("adm_allStatuses")}</option>
          {["pending_review", "active", "rejected", "draft", "completed", "cancelled"].map((s) => <option key={s} value={s}>{t(`status_${s}`)}</option>)}
        </select>
        <button className="btn">{t("search")}</button>
      </form>

      {!list.length && <p className="text-sm text-ink/60">{t("noCampaigns")}</p>}
      <ul className="space-y-3">
        {list.map((c) => {
          const o = ownerBy[c.owner_id];
          const cnt = (s: string) => c.campaign_invites.filter((i) => i.status === s).length;
          return (
            <li key={c.id} className="card p-0" data-testid={`adm-campaign-${c.id}`}>
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4">
                  <Avatar url={c.brands?.logo_url ?? null} name={c.brands?.name ?? "?"} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{c.title} <span className={`chip ms-1 text-[11px] ${c.status === "pending_review" ? "border-amber-300 bg-amber-100 text-amber-900" : ""}`}>{c.status === "pending_review" ? "⏳ " : ""}{t(`status_${c.status}`)}</span></div>
                    <div className="text-xs text-ink/60">
                      {c.brands?.name} · {o?.full_name} <span dir="ltr">({o?.email})</span>
                    </div>
                    <div className="text-xs text-ink/50">
                      {[`${t("adm_created")} ${date(c.created_at)}`, c.event_date && `${t("eventDate")} ${date(c.event_date)}`, t(`lt_${c.location_type}`), c.location_name,
                        `${t(`rw_${c.reward_type}`)}${c.fee_kwd != null ? ` ${Number(c.fee_kwd).toFixed(3)} KD` : ""}`, c.campaign_files.length ? `${c.campaign_files.length} ${t("adm_files")}` : null]
                        .filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  <span className={`chip ${tone.accepted}`}>✓ {cnt("accepted")}</span>
                  <span className={`chip ${tone.pending}`}>… {cnt("pending")}</span>
                  <span className={`chip ${tone.declined}`}>✕ {cnt("declined")}</span>
                  <Link href={`/admin/campaigns/${c.id}`} className="btn-outline px-3 py-1 text-xs" data-testid="edit-campaign">{t("adm_edit")}</Link>
                </summary>
                <div className="border-t border-ink/10 px-4 pb-4">
                  {!c.campaign_invites.length && <p className="pt-3 text-sm text-ink/60">{t("noInvitations")}</p>}
                  <ul className="divide-y divide-ink/10">
                    {c.campaign_invites.map((i) => (
                      <li key={i.id} className="flex items-center gap-3 py-2 text-sm">
                        <Avatar url={infBy[i.influencer_id]?.avatar ?? null} name={infBy[i.influencer_id]?.name ?? "?"} size={32} />
                        <Link href={`/admin/users/${i.influencer_id}`} className="flex-1 hover:underline">{infBy[i.influencer_id]?.name}</Link>
                        {i.responded_at && <span className="text-xs text-ink/50">{date(i.responded_at)}</span>}
                        <span className={`chip ${tone[i.status]}`}>{t(`is_${i.status}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
