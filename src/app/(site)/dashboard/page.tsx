import Link from "next/link";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import StatusBanner from "@/components/StatusBanner";
import { BLOGGER_SELECT, BloggerDetail, Avatar, type BloggerFull } from "@/components/BloggerCard";
import LiveRefresh from "@/components/LiveRefresh";
import SubmitButton from "@/components/SubmitButton";
import { respondInvite } from "@/app/(site)/campaigns/actions";

export default async function Dashboard() {
  const { supabase, user, profile } = await requireMe();
  if (profile.role === "admin") redirect("/admin");
  const { t, lang } = await getT();

  if (profile.role === "blogger") {
    const { data } = await supabase.from("blogger_profiles").select(BLOGGER_SELECT).eq("user_id", user.id).maybeSingle();
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="h1">{t("dashboard")}</h1>
          <Link className="btn-outline" href="/onboarding/blogger">{t("bloggerProfile")}</Link>
        </div>
        <StatusBanner profile={profile} lang={lang} />
        <Invitations />
        {data ? <BloggerDetail b={data as BloggerFull} lang={lang} /> : null}
      </div>
    );
  }

  const [{ data: brands }, { data: campaigns }] = await Promise.all([
    supabase.from("brands").select("id, name, logo_url, business_type").eq("owner_id", user.id),
    supabase.from("campaigns").select("id, title, status, event_date, created_at, brands(name), campaign_invites(status)").eq("owner_id", user.id).order("created_at", { ascending: false }),
  ]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1">{t("dashboard")}</h1>
        <div className="flex gap-2">
          {profile.status === "approved" && <Link className="btn-outline" href="/bloggers">{t("browseBloggers")}</Link>}
          <Link className="btn-outline" href="/analytics" data-testid="biz-analytics">{t("analytics")}</Link>
          {profile.status === "approved" && <Link className="btn" href="/campaigns/new" data-testid="new-campaign">+ {t("newCampaign")}</Link>}
          <Link className="btn-outline" href="/onboarding/business">{t("businessProfile")}</Link>
        </div>
      </div>
      <StatusBanner profile={profile} lang={lang} />
      <section className="card">
        <h2 className="h2">{t("myBrands")}</h2>
        {!brands?.length && <p className="text-sm text-black/60">{t("noBrands")}</p>}
        <div className="grid gap-3 md:grid-cols-3">
          {brands?.map((b) => (
            <div key={b.id} className="flex items-center gap-3 rounded-xl border border-black/10 p-3">
              <Avatar url={b.logo_url} name={b.name} size={44} />
              <div><div className="font-medium">{b.name}</div><div className="text-xs text-black/60">{b.business_type}</div></div>
            </div>
          ))}
        </div>
      </section>
      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h2 mb-0">{t("myCampaigns")}</h2>
          <LiveRefresh table="campaign_invites" filter={`owner_id=eq.${user.id}`} label={t("live")} />
        </div>
        {!campaigns?.length && <p className="text-sm text-ink/60">{t("noCampaigns")}</p>}
        <ul className="divide-y divide-ink/10">
          {campaigns?.map((c) => {
            const inv = (c.campaign_invites ?? []) as { status: string }[];
            const n = (st: string) => inv.filter((i) => i.status === st).length;
            const brand = (c.brands as unknown as { name: string } | null)?.name;
            return (
              <li key={c.id}>
                <Link href={`/campaigns/${c.id}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-cream/60" data-testid={`campaign-${c.id}`}>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{c.title}</div>
                    <div className="text-xs text-ink/55">{[brand, t(`status_${c.status}`), c.event_date].filter(Boolean).join(" · ")}</div>
                  </div>
                  <span className="chip border-emerald-200 bg-emerald-50" data-testid="dash-accepted">✓ {n("accepted")} {t("accepted")}</span>
                  <span className="chip border-amber-200 bg-amber-50">{n("pending")} {t("pendingShort")}</span>
                  {n("declined") > 0 && <span className="chip border-red-200 bg-red-50">{n("declined")} {t("declinedShort")}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** The influencer's invitations, newest first; answers update the owner's dashboard live. */
async function Invitations() {
  const { supabase, user } = await requireMe();
  const { t } = await getT();
  const { data } = await supabase
    .from("campaign_invites")
    .select("id, status, campaign_id, campaigns(title, event_date, location_name, reward_type, reward_details, brands(name, logo_url))")
    .eq("influencer_id", user.id)
    .neq("status", "cancelled")
    .order("created_at", { ascending: false });
  type Row = { id: string; status: string; campaign_id: string; campaigns: { title: string; event_date: string | null; location_name: string | null; reward_type: string; reward_details: string | null; brands: { name: string; logo_url: string | null } | null } | null };
  const rows = (data ?? []) as unknown as Row[];
  return (
    <section className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="h2 mb-0">{t("invitations")}</h2>
        <LiveRefresh table="campaign_invites" filter={`influencer_id=eq.${user.id}`} />
      </div>
      {!rows.length && <p className="text-sm text-ink/60">{t("noInvitations")}</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className={`rounded-2xl border p-4 ${r.status === "pending" ? "border-ink/30 bg-stone/40" : "border-ink/10"}`} data-testid={`my-invite-${r.campaign_id}`}>
            <div className="flex flex-wrap items-center gap-3">
              <Avatar url={r.campaigns?.brands?.logo_url ?? null} name={r.campaigns?.brands?.name ?? "?"} size={44} />
              <div className="min-w-0 flex-1">
                <div className="text-sm">{r.status === "pending" ? t("inviteMsg", { brand: r.campaigns?.brands?.name }) : <><b>{r.campaigns?.brands?.name}</b> · {t(`is_${r.status}`)}</>}</div>
                <div className="text-xs text-ink/55">{[r.campaigns?.title, r.campaigns?.event_date, r.campaigns?.location_name].filter(Boolean).join(" · ")}</div>
                {r.campaigns && <div className="mt-1 text-xs"><span className="font-medium">🎁 {t(`rw_${r.campaigns.reward_type}`)}</span>{r.campaigns.reward_details && ` · ${r.campaigns.reward_details}`}</div>}
              </div>
              <Link className="btn-ghost text-sm" href={`/campaigns/${r.campaign_id}`}>{t("viewCampaign")}</Link>
              {r.status === "pending" && (
                <div className="flex gap-2">
                  <form action={respondInvite.bind(null, r.id, true)}><SubmitButton data-testid="accept">{t("accept")}</SubmitButton></form>
                  <form action={respondInvite.bind(null, r.id, false)}><SubmitButton className="btn-outline" data-testid="decline">{t("decline")}</SubmitButton></form>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
