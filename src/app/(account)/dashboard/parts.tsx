import Link from "next/link";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { Avatar } from "@/components/BloggerCard";
import LiveRefresh from "@/components/LiveRefresh";
import SubmitButton from "@/components/SubmitButton";
import { respondInvite } from "@/app/(account)/campaigns/actions";
import type { createClient } from "@/lib/supabase/server";

type Sb = Awaited<ReturnType<typeof createClient>>;
type T = (k: string, v?: Record<string, string | number | null | undefined>) => string;

export type CampaignListItem = {
  id: string; title: string; status: string; event_date: string | null; created_at: string;
  brands: { name: string } | null; campaign_invites: { status: string }[]; campaign_submissions: { status: string }[];
};
export const campaignQuery = (supabase: Sb, userId: string, limit?: number) => {
  const q = supabase.from("campaigns").select("id, title, status, event_date, created_at, brands(name), campaign_invites(status), campaign_submissions(status)").eq("owner_id", userId).order("created_at", { ascending: false });
  return limit ? q.limit(limit) : q;
};

const statusChip: Record<string, string> = { active: "bg-emerald-50 border-emerald-200 text-emerald-900", draft: "bg-stone border-ink/10", completed: "bg-sky-50 border-sky-200 text-sky-900", cancelled: "bg-red-50 border-red-200 text-red-900" };

/** One campaign with how many influencers answered, as a bar. */
export function CampaignRow({ c, L, t }: { c: CampaignListItem; L: boolean; t: T }) {
  const inv = (c.campaign_invites ?? []).filter((i) => i.status !== "cancelled");
  const n = (st: string) => inv.filter((i) => i.status === st).length;
  const toReview = (c.campaign_submissions ?? []).filter((s) => s.status === "submitted").length;
  const pct = inv.length ? Math.round((n("accepted") / inv.length) * 100) : 0;
  return (
    <li>
      <Link href={`/campaigns/${c.id}`} className="flex flex-wrap items-center gap-4 px-5 py-4 transition hover:bg-stone/40" data-testid={`campaign-${c.id}`}>
        <div className="min-w-0 flex-1 basis-60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{c.title}</span>
            <span className={`chip ${statusChip[c.status] ?? ""}`}>{t(`status_${c.status}`)}</span>
            {toReview > 0 && <span className="chip border-sky-200 bg-sky-50 text-sky-900" data-testid="to-review">{L ? `${toReview} محتوى للمراجعة` : `${toReview} to review`}</span>}
          </div>
          <div className="mt-1 text-xs text-ink/55">{[c.brands?.name, c.event_date].filter(Boolean).join(" · ")}</div>
        </div>
        <div className="w-full sm:w-56">
          <div className="flex justify-between text-xs text-ink/60"><span data-testid="dash-accepted">✓ {n("accepted")} {t("accepted")}</span><span>{n("pending")} {t("pendingShort")}</span></div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone"><div className="h-full rounded-full bg-ink" style={{ width: `${pct}%` }} /></div>
          <div className="mt-1 text-[11px] text-ink/45">{L ? `${inv.length} دعوة` : `${inv.length} invited`}</div>
        </div>
      </Link>
    </li>
  );
}

export function Stat({ label, value, hint, icon }: { label: string; value: number | string; hint?: string; icon: string }) {
  return (
    <div className="rounded-2xl bg-white p-5" data-testid={`stat-${icon}`}>
      <div className="flex items-start justify-between">
        <div className="text-sm text-ink/60">{label}</div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone text-base" aria-hidden="true">{icon}</span>
      </div>
      <div className="mt-3 font-serif text-4xl">{value}</div>
      {hint && <div className="mt-1 text-xs text-ink/50">{hint}</div>}
    </div>
  );
}

/** The influencer's invitations, newest first; answers update the owner's dashboard live. */
export async function Invitations() {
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
