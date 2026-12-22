import { requireAdmin } from "@/lib/auth";
import { getT, NICHES } from "@/lib/i18n";
import { BarList, ChartCard, ColumnChart, StatTile } from "@/components/Charts";
import LiveRefresh from "@/components/LiveRefresh";
import { ageGroup, avgResponse, compact, countByWeek, pct, tally, weekBuckets, weekLabel } from "@/lib/analytics";
import AdminTabs, { adminTabLabels } from "../AdminTabs";

type Bp = { user_id: string; display_name: string; gender: string | null; age: number | null; nationality: string | null; area: string | null; niches: string[]; blogger_socials: { platform: string; followers: number }[] };

export default async function AdminAnalytics() {
  const { supabase } = await requireAdmin();
  const { t, lang } = await getT();
  const [{ data: profiles }, { data: bps }, { data: brands }, { data: campaigns }, { data: invites }] = await Promise.all([
    supabase.from("profiles").select("id, role, status, created_at"),
    supabase.from("blogger_profiles").select("user_id, display_name, gender, age, nationality, area, niches, blogger_socials(platform, followers)"),
    supabase.from("brands").select("id, name, owner_id"),
    supabase.from("campaigns").select("id, brand_id, status, created_at, niches, fee_kwd"),
    supabase.from("campaign_invites").select("id, campaign_id, influencer_id, status, created_at, responded_at"),
  ]);
  const P = profiles ?? [], B = (bps ?? []) as Bp[], C = campaigns ?? [], I = invites ?? [];
  const approved = new Set(P.filter((p) => p.status === "approved").map((p) => p.id));
  const influencers = P.filter((p) => p.role === "blogger");
  const businesses = P.filter((p) => p.role === "business");
  const liveInf = B.filter((b) => approved.has(b.user_id));
  const reach = liveInf.reduce((s, b) => s + b.blogger_socials.reduce((a, x) => a + (x.followers || 0), 0), 0);
  const answered = I.filter((i) => i.status === "accepted" || i.status === "declined");
  const accepted = I.filter((i) => i.status === "accepted");

  const weeks = weekBuckets(12);
  const series = (dates: string[], unit: string) => countByWeek(dates, weeks).map((v, i) => ({ label: weekLabel(weeks[i], lang), value: v, tip: `${weekLabel(weeks[i], lang)}: ${v} ${unit}` }));

  const platform = new Map<string, { n: number; f: number }>();
  for (const b of liveInf) for (const s of b.blogger_socials) { const x = platform.get(s.platform) ?? { n: 0, f: 0 }; x.n++; x.f += s.followers || 0; platform.set(s.platform, x); }
  const nameBy = Object.fromEntries(B.map((b) => [b.user_id, b.display_name]));
  const brandBy = Object.fromEntries((brands ?? []).map((b) => [b.id, b.name]));
  const tl = (k: string) => t(k);
  const rowsOf = (pairs: [string, number][], label: (k: string) => string = (k) => k) => pairs.map(([k, v]) => ({ label: label(k), value: v }));
  const empty = t("an_noData");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1">{t("admin")}</h1>
        <LiveRefresh table="campaign_invites" filter="status=neq.__none__" label={t("live")} />
      </div>
      <AdminTabs active="analytics" labels={adminTabLabels(t)} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label={t("adm_influencers")} value={influencers.length} hint={`${influencers.filter((p) => p.status === "approved").length} ${t("st_approved")}`} testId="an-inf" />
        <StatTile label={t("an_businesses")} value={businesses.length} hint={`${(brands ?? []).length} ${t("an_brands")}`} testId="an-biz" />
        <StatTile label={t("an_pending")} value={P.filter((p) => p.status === "pending").length} />
        <StatTile label={t("an_reach")} value={compact(reach)} hint={t("an_reachHint")} testId="an-reach" />
        <StatTile label={t("adm_totalCampaigns")} value={C.length} hint={`${C.filter((c) => c.status === "active").length} ${t("status_active")}`} />
        <StatTile label={t("adm_invitesSent")} value={I.length} testId="an-invites" />
        <StatTile label={t("adm_acceptRate")} value={pct(accepted.length, answered.length)} hint={`${accepted.length} / ${answered.length}`} testId="an-rate" />
        <StatTile label={t("an_response")} value={avgResponse(I.map((i) => ({ from: i.created_at, to: i.responded_at })))} hint={t("an_responseHint")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={t("an_newInf")} note={t("an_last12")}><ColumnChart points={series(influencers.map((p) => p.created_at), t("adm_influencers"))} empty={empty} /></ChartCard>
        <ChartCard title={t("an_newBiz")} note={t("an_last12")}><ColumnChart points={series(businesses.map((p) => p.created_at), t("an_businesses"))} empty={empty} /></ChartCard>
        <ChartCard title={t("an_newCampaigns")} note={t("an_last12")}><ColumnChart points={series(C.map((c) => c.created_at), t("campaigns"))} empty={empty} /></ChartCard>
        <ChartCard title={t("an_funnel")}>
          <BarList empty={empty} max={I.length || 1} rows={[
            { label: t("adm_invitesSent"), value: I.length },
            { label: t("an_answered"), value: answered.length, display: `${answered.length} · ${pct(answered.length, I.length)}` },
            { label: t("accepted"), value: accepted.length, display: `${accepted.length} · ${pct(accepted.length, I.length)}` },
          ]} />
        </ChartCard>
      </div>

      <h2 className="h2">{t("an_whoInf")}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={t("an_byInterest")} note={t("an_approvedOnly")}>
          <BarList empty={empty} rows={rowsOf(tally(liveInf, (b) => b.niches.filter((n) => (NICHES as readonly string[]).includes(n))), (k) => tl(`n_${k}`))} />
        </ChartCard>
        <ChartCard title={t("an_byPlatform")} note={t("an_approvedOnly")}>
          <BarList empty={empty} rows={[...platform.entries()].sort((a, b) => b[1].f - a[1].f).map(([k, v]) => ({ label: tl(`p_${k}`), value: v.f, display: compact(v.f), sub: `${v.n} ${t("adm_influencers")}` }))} />
        </ChartCard>
        <ChartCard title={t("an_byArea")}><BarList empty={empty} rows={rowsOf(tally(liveInf, (b) => b.area).slice(0, 10))} /></ChartCard>
        <ChartCard title={t("an_byAge")}>
          <BarList empty={empty} rows={["13–17", "18–24", "25–34", "35–44", "45+"].map((g) => ({ label: g, value: liveInf.filter((b) => ageGroup(b.age) === g).length }))} />
        </ChartCard>
        <ChartCard title={t("gender")}><BarList empty={empty} rows={rowsOf(tally(liveInf, (b) => b.gender), (k) => tl(k))} /></ChartCard>
        <ChartCard title={t("nationality")}><BarList empty={empty} rows={rowsOf(tally(liveInf, (b) => b.nationality).slice(0, 8))} /></ChartCard>
      </div>

      <h2 className="h2">{t("an_leaders")}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={t("an_topInf")} note={t("an_topInfNote")}>
          <BarList empty={empty} rows={rowsOf(tally(accepted, (i) => i.influencer_id).slice(0, 10), (k) => nameBy[k] ?? "—")} />
        </ChartCard>
        <ChartCard title={t("an_topBrands")} note={t("an_topBrandsNote")}>
          <BarList empty={empty} rows={rowsOf(tally(C, (c) => c.brand_id).slice(0, 10), (k) => brandBy[k] ?? "—")} />
        </ChartCard>
        <ChartCard title={t("an_campaignInterests")}>
          <BarList empty={empty} rows={rowsOf(tally(C, (c) => c.niches), (k) => tl(`n_${k}`))} />
        </ChartCard>
      </div>
    </div>
  );
}
