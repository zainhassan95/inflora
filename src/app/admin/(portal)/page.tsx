import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import { ChartCard, ColumnChart, StatTile } from "@/components/Charts";
import LiveRefresh from "@/components/LiveRefresh";
import { compact, countByWeek, pct, weekBuckets, weekLabel } from "@/lib/analytics";
import ReviewButtons from "./ReviewButtons";
import ConfirmEmail from "./ConfirmEmail";
import { unconfirmedIds } from "@/lib/email-status";
import AdminNotice from "./AdminNotice";

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { supabase, profile } = await requireAdmin();
  const { t, lang } = await getT();
  const p = portalText(lang);
  const sp = await searchParams;
  const [{ data: profiles }, { data: socials }, { data: campaigns }, { data: invites }, { data: logRows }] = await Promise.all([
    supabase.from("profiles").select("id, role, status, full_name, email, phone, created_at").order("created_at", { ascending: false }),
    supabase.from("blogger_socials").select("user_id, followers"),
    supabase.from("campaigns").select("id, status, created_at"),
    supabase.from("campaign_invites").select("status"),
    supabase.from("admin_log").select("id, action, target_type, created_at, profiles:admin_id(full_name)").order("created_at", { ascending: false }).limit(6),
  ]);
  const P = profiles ?? [], C = campaigns ?? [], I = invites ?? [];
  const approved = new Set(P.filter((x) => x.status === "approved").map((x) => x.id));
  const pending = P.filter((x) => x.status === "pending");
  const unconfirmed = pending.length ? await unconfirmedIds() : new Set<string>();
  const reach = (socials ?? []).filter((s) => approved.has(s.user_id)).reduce((a, s) => a + (s.followers || 0), 0);
  const answered = I.filter((i) => i.status === "accepted" || i.status === "declined").length;
  const accepted = I.filter((i) => i.status === "accepted").length;
  const weeks = weekBuckets(12);
  const series = (dates: string[], unit: string) =>
    countByWeek(dates, weeks).map((v, i) => ({ label: weekLabel(weeks[i], lang), value: v, tip: `${weekLabel(weeks[i], lang)}: ${v} ${unit}` }));
  const people = P.filter((x) => x.role !== "admin");

  return (
    <div className="space-y-6">
      <LiveRefresh table="profiles" filter="status=neq.__none__" />
      <div>
        <h1 className="font-serif text-4xl">{p("welcome", { name: (profile.full_name || "").split(" ")[0] })}</h1>
        <p className="text-ink/60">{p("welcomeSub")}</p>
      </div>
      {sp.error === "super" && <AdminNotice error={p("superOnly")} savedText="" />}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="kpi-bar">
        <StatTile label={p("kInf")} value={P.filter((x) => x.role === "blogger" && x.status === "approved").length} testId="kpi-inf" />
        <StatTile label={p("kBiz")} value={P.filter((x) => x.role === "business" && x.status === "approved").length} testId="kpi-biz" />
        <StatTile label={p("kPending")} value={pending.length} testId="kpi-pending" />
        <StatTile label={p("kCampaigns")} value={C.filter((c) => c.status === "active").length} />
        <StatTile label={p("kInvites")} value={I.length} />
        <StatTile label={p("kRate")} value={answered ? `${pct(accepted, answered)}%` : "–"} />
        <StatTile label={p("kReach")} value={compact(reach)} />
        <StatTile label={t("campaigns")} value={C.length} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={p("newSignups")}><ColumnChart points={series(people.map((x) => x.created_at), p("signups"))} empty={t("an_noData")} /></ChartCard>
        <ChartCard title={p("newCampaigns")}><ColumnChart points={series(C.map((c) => c.created_at), p("campaignsUnit"))} empty={t("an_noData")} /></ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="card lg:col-span-3">
          <div className="mb-3 flex items-center justify-between"><h2 className="h2 mb-0">{p("pendingList")}</h2><Link href="/admin/accounts" className="text-sm underline">{p("seeAll")}</Link></div>
          {!pending.length && <p className="text-sm text-ink/60">{p("nonePending")}</p>}
          <ul className="divide-y divide-ink/10">
            {pending.slice(0, 6).map((x) => (
              <li key={x.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div><Link href={`/admin/users/${x.id}`} className="font-medium underline">{x.full_name || x.email}</Link>
                  <div className="text-xs text-ink/55">{t(x.role)} · <span dir="ltr">{x.email}</span></div>
                  {x.phone && <div className="text-xs text-ink/55" data-testid="pending-phone">📞 <span dir="ltr" className="select-all">{x.phone}</span></div>}
                  {unconfirmed.has(x.id) && <div className="mt-1"><ConfirmEmail id={x.id} back="/admin" lang={lang} /></div>}</div>
                <ReviewButtons id={x.id} status={x.status} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
        <section className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h2 className="h2 mb-0">{p("recent")}</h2><Link href="/admin/log" className="text-sm underline">{p("seeAll")}</Link></div>
          {!logRows?.length && <p className="text-sm text-ink/60">{p("noActivity")}</p>}
          <ul className="space-y-3 text-sm">
            {(logRows ?? []).map((r) => (
              <li key={r.id} className="flex justify-between gap-3">
                <span><span className="font-medium">{(r.profiles as unknown as { full_name: string | null } | null)?.full_name ?? "—"}</span> · {t(`log_${r.action}`) === `log_${r.action}` ? r.action.replaceAll("_", " ") : t(`log_${r.action}`)}</span>
                <span className="shrink-0 text-xs text-ink/50" dir="ltr">{new Date(r.created_at).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { day: "numeric", month: "short" })}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
