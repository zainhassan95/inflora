import Link from "next/link";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import LiveRefresh from "@/components/LiveRefresh";
import { CampaignRow, Invitations, campaignQuery, type CampaignListItem } from "../dashboard/parts";

/** Brand owners: every campaign. Influencers: every invitation. */
export default async function CampaignsPage() {
  const { supabase, user, profile } = await requireMe();
  const { t, lang } = await getT();
  const L = lang === "ar";
  if (profile.role !== "business") {
    return (
      <div className="space-y-6">
        <h1 className="h1">{L ? "دعواتي وحملاتي" : "My invitations"}</h1>
        <Invitations />
      </div>
    );
  }
  const { data } = await campaignQuery(supabase, user.id);
  const campaigns = (data ?? []) as unknown as CampaignListItem[];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h1 mb-0">{t("myCampaigns")}</h1>
        {profile.status === "approved" && <Link className="btn" href="/campaigns/new">+ {t("newCampaign")}</Link>}
      </div>
      <section className="card p-0">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3 text-sm text-ink/60">
          <span>{L ? `${campaigns.length} حملة` : `${campaigns.length} campaigns`}</span>
          <LiveRefresh table="campaign_invites" filter={`owner_id=eq.${user.id}`} label={t("live")} />
        </div>
        {!campaigns.length && <p className="p-5 text-sm text-ink/60">{t("noCampaigns")}</p>}
        <ul className="divide-y divide-ink/10">{campaigns.map((c) => <CampaignRow key={c.id} c={c} L={L} t={t} />)}</ul>
      </section>
    </div>
  );
}
