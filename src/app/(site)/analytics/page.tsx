import Link from "next/link";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { BarList, ChartCard, ColumnChart, StatTile } from "@/components/Charts";
import LiveRefresh from "@/components/LiveRefresh";
import { avgResponse, compact, countByWeek, pct, tally, weekBuckets, weekLabel } from "@/lib/analytics";

type Camp = {
  id: string; title: string; status: string; created_at: string; event_date: string | null; fee_kwd: number | null; brand_id: string;
  brands: { name: string } | null;
  campaign_invites: { id: string; influencer_id: string; status: string; created_at: string; responded_at: string | null }[];
};
type Inf = { user_id: string; display_name: string; niches: string[]; area: string | null; blogger_socials: { platform: string; followers: number }[] };

/** A business's own results: invitations, answers, reach and committed fees across its campaigns. */
export default async function BusinessAnalytics({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "business") redirect("/dashboard");
  const { t, lang } = await getT();
  const sp = await searchParams;

  const [{ data: brands }, { data: camps }] = await Promise.all([
    supabase.from("brands").select("id, name").eq("owner_id", user.id).order("created_at"),
    supabase.from("campaigns").select("id, title, status, created_at, event_date, fee_kwd, brand_id, brands(name), campaign_invites(id, influencer_id, status, created_at, responded_at)")
      .eq("owner_id", user.id).order("created_at", { ascending: false }),
  ]);
  const C = ((camps ?? []) as unknown as Camp[]).filter((c) => !sp.brand || c.brand_id === sp.brand);
  const I = C.flatMap((c) => c.campaign_invites.map((i) => ({ ...i, fee: c.fee_kwd })));
  const acceptedIds = [...new Set(I.filter((i) => i.status === "accepted").map((i) => i.influencer_id))];
  const { data: infs } = acceptedIds.length
    ? await supabase.from("blogger_profiles").select("user_id, display_name, niches, area, blogger_socials(platform, followers)").in("user_id", acceptedIds)
    : { data: [] };
  const infBy = Object.fromEntries(((infs ?? []) as Inf[]).map((b) => [b.user_id, b]));
  const followersOf = (id: string) => infBy[id]?.blogger_socials.reduce((s, x) => s + (x.followers || 0), 0) ?? 0;

  const accepted = I.filter((i) => i.status === "accepted");
  const declined = I.filter((i) => i.status === "declined");
  const pending = I.filter((i) => i.status === "pending");
  const answered = accepted.length + declined.length;
  const reach = accepted.reduce((s, i) => s + followersOf(i.influencer_id), 0);
  const spend = accepted.reduce((s, i) => s + (Number(i.fee) || 0), 0);
  const weeks = weekBuckets(12);
  const inviteWeeks = countByWeek(I.map((i) => i.created_at), weeks).map((v, i) => ({ label: weekLabel(weeks[i], lang), value: v, tip: `${weekLabel(weeks[i], lang)}: ${v} ${t("an_invitesUnit")}` }));
  const platform = new Map<string, number>();
  for (const i of accepted) for (const s of infBy[i.influencer_id]?.blogger_socials ?? []) platform.set(s.platform, (platform.get(s.platform) ?? 0) + (s.followers || 0));
  const empty = t("an_noData");
  const kd = (n: number) => `${n.toFixed(3)} KD`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h1">{t("analytics")}</h1>
          <p className="text-sm text-ink/60">{t("an_bizIntro")}</p>
        </div>
        <div className="flex items-center gap-3">
          <LiveRefresh table="campaign_invites" filter={`owner_id=eq.${user.id}`} label={t("live")} />
          {(brands?.length ?? 0) > 1 && (
            <form className="flex gap-2">
              <select name="brand" defaultValue={sp.brand ?? ""} className="input py-1.5">
                <option value="">{t("an_allBrands")}</option>
                {brands!.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <button className="btn-outline px-3 py-1.5 text-sm">{t("search")}</button>
            </form>
          )}
        </div>
      </div>

      {!C.length ? (
        <div className="card space-y-3 text-center">
          <p className="text-ink/60">{t("an_noCampaignsYet")}</p>
          {profile.status === "approved" && <Link className="btn" href="/campaigns/new">+ {t("newCampaign")}</Link>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label={t("campaigns")} value={C.length} hint={`${C.filter((c) => c.status === "active").length} ${t("status_active")}`} testId="biz-campaigns" />
            <StatTile label={t("adm_invitesSent")} value={I.length} hint={`${pending.length} ${t("pendingShort")}`} testId="biz-invites" />
            <StatTile label={t("adm_acceptRate")} value={pct(accepted.length, answered)} hint={`${accepted.length} ${t("accepted")} · ${declined.length} ${t("declinedShort")}`} testId="biz-rate" />
            <StatTile label={t("an_response")} value={avgResponse(I.map((i) => ({ from: i.created_at, to: i.responded_at })))} hint={t("an_responseHint")} />
            <StatTile label={t("an_bizReach")} value={compact(reach)} hint={t("an_bizReachHint")} testId="biz-reach" />
            <StatTile label={t("an_spend")} value={kd(spend)} hint={t("an_spendHint")} testId="biz-spend" />
            <StatTile label={t("an_costPer1k")} value={reach ? kd((spend / reach) * 1000) : "—"} hint={t("an_costPer1kHint")} />
            <StatTile label={t("an_creators")} value={acceptedIds.length} hint={t("an_creatorsHint")} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title={t("an_invitesOverTime")} note={t("an_last12")}><ColumnChart points={inviteWeeks} empty={empty} /></ChartCard>
            <ChartCard title={t("an_answers")}>
              <BarList empty={empty} max={I.length || 1} rows={[
                { label: t("accepted"), value: accepted.length, display: `${accepted.length} · ${pct(accepted.length, I.length)}` },
                { label: t("pendingShort"), value: pending.length, display: `${pending.length} · ${pct(pending.length, I.length)}` },
                { label: t("declinedShort"), value: declined.length, display: `${declined.length} · ${pct(declined.length, I.length)}` },
              ]} />
            </ChartCard>
            <ChartCard title={t("an_reachByPlatform")} note={t("an_acceptedOnly")}>
              <BarList empty={empty} rows={[...platform.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: t(`p_${k}`), value: v, display: compact(v) }))} />
            </ChartCard>
            <ChartCard title={t("an_byInterest")} note={t("an_acceptedOnly")}>
              <BarList empty={empty} rows={tally(acceptedIds.map((id) => infBy[id]).filter(Boolean), (b) => b.niches).map(([k, v]) => ({ label: t(`n_${k}`), value: v }))} />
            </ChartCard>
          </div>

          <section className="card overflow-x-auto">
            <h3 className="mb-3 font-serif text-xl">{t("an_perCampaign")}</h3>
            <table className="w-full min-w-[640px] text-sm" data-testid="biz-table">
              <thead className="text-xs text-ink/55">
                <tr className="border-b border-ink/10 text-start">
                  {["campaignTitle", "eventDate", "an_invited", "accepted", "pendingShort", "declinedShort", "an_bizReach", "an_spend"].map((k) => <th key={k} className="py-2 pe-3 text-start font-normal">{t(k)}</th>)}
                </tr>
              </thead>
              <tbody>
                {C.map((c) => {
                  const n = (s: string) => c.campaign_invites.filter((i) => i.status === s).length;
                  const acc = c.campaign_invites.filter((i) => i.status === "accepted");
                  return (
                    <tr key={c.id} className="border-b border-ink/5">
                      <td className="py-2 pe-3"><Link href={`/campaigns/${c.id}`} className="font-medium hover:underline">{c.title}</Link><div className="text-xs text-ink/50">{c.brands?.name} · {t(`status_${c.status}`)}</div></td>
                      <td className="py-2 pe-3 text-ink/70">{c.event_date ?? "—"}</td>
                      <td className="py-2 pe-3 tabular-nums">{c.campaign_invites.length}</td>
                      <td className="py-2 pe-3 tabular-nums">{n("accepted")}</td>
                      <td className="py-2 pe-3 tabular-nums">{n("pending")}</td>
                      <td className="py-2 pe-3 tabular-nums">{n("declined")}</td>
                      <td className="py-2 pe-3 tabular-nums" dir="ltr">{compact(acc.reduce((s, i) => s + followersOf(i.influencer_id), 0))}</td>
                      <td className="py-2 pe-3 tabular-nums" dir="ltr">{kd(acc.length * (Number(c.fee_kwd) || 0))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
