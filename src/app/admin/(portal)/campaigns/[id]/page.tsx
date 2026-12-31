import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getT, NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";
import { Avatar } from "@/components/BloggerCard";
import SubmitButton from "@/components/SubmitButton";
import LiveRefresh from "@/components/LiveRefresh";
import AdminNotice from "../../AdminNotice";
import { addInvites, approveCampaign, deleteCampaign, deleteCampaignFile, deleteInvite, rejectCampaign, setInviteStatus, updateCampaign } from "../../edit-actions";

function F({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <div className={wide ? "md:col-span-2" : ""}><label className="label">{label}</label>{children}</div>;
}

export default async function AdminCampaignEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { t } = await getT();
  const { data: c } = await supabase.from("campaigns").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const [{ data: owner }, { data: brands }, { data: invites }, { data: files }, { data: pool }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email").eq("id", c.owner_id).single(),
    supabase.from("brands").select("id, name").eq("owner_id", c.owner_id),
    supabase.from("campaign_invites").select("id, influencer_id, status, responded_at").eq("campaign_id", id).order("created_at"),
    supabase.from("campaign_files").select("id, name, size_bytes").eq("campaign_id", id).order("created_at"),
    supabase.from("profiles").select("id, full_name, blogger_profiles(display_name, avatar_url, niches)").eq("role", "blogger").eq("status", "approved"),
  ]);
  type PoolRow = { id: string; full_name: string | null; blogger_profiles: { display_name: string; avatar_url: string | null; niches: string[] } | null };
  const people = Object.fromEntries(((pool ?? []) as unknown as PoolRow[]).map((p) => [p.id, { name: p.blogger_profiles?.display_name || p.full_name || "—", avatar: p.blogger_profiles?.avatar_url ?? null, niches: p.blogger_profiles?.niches ?? [] }]));
  const invited = new Set((invites ?? []).map((i) => i.influencer_id));
  const candidates = Object.entries(people).filter(([pid]) => !invited.has(pid))
    .sort(([, a], [, b]) => b.niches.filter((n) => c.niches.includes(n)).length - a.niches.filter((n) => c.niches.includes(n)).length);
  const chip = (name: string, value: string, label: string, on: boolean, type = "checkbox") => (
    <label key={value} className="chip cursor-pointer gap-1.5 bg-white py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
      <input type={type} name={name} value={value} defaultChecked={on} className="accent-[#1a2320]" />{label}
    </label>
  );

  return (
    <div className="space-y-6">
      <h1 className="h1">{t("campaigns")}</h1>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl">{c.title}</h2>
          <div className="text-sm text-ink/60">{t("adm_owner")}: <Link className="underline" href={`/admin/users/${c.owner_id}`}>{owner?.full_name || owner?.email}</Link></div>
        </div>
        <Link href={`/campaigns/${id}`} className="btn-outline">{t("adm_viewAsUser")}</Link>
      </div>
      <AdminNotice saved={sp.saved} error={sp.error} savedText={sp.saved === "approved" ? t("adm_campApproved") : sp.saved === "rejected" ? t("adm_campRejected") : t("adm_saved")} />

      {c.status === "pending_review" && (
        <section className="card space-y-4 border-2 border-amber-300 bg-amber-50/60" data-testid="review-panel">
          <div>
            <h3 className="h2 mb-1">⏳ {t("adm_reviewTitle")}</h3>
            <p className="text-sm text-ink/70">{t("adm_reviewHint")}</p>
          </div>
          <div>
            <div className="label">{t("adm_selected")} ({(c.selected_influencers ?? []).length}{c.package_size ? ` / ${c.package_size}` : ""})</div>
            <ul className="flex flex-wrap gap-2">
              {(c.selected_influencers ?? []).map((pid: string) => (
                <li key={pid}><Link href={`/admin/users/${pid}`} className="chip gap-1.5 bg-white py-1 text-sm hover:border-ink">
                  <Avatar url={people[pid]?.avatar ?? null} name={people[pid]?.name ?? "?"} size={22} />{people[pid]?.name ?? t("adm_notAvailable")}
                </Link></li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 border-t border-amber-200 pt-4 md:flex-row md:items-start">
            <form action={approveCampaign.bind(null, id)}><SubmitButton className="btn px-6" data-testid="approve-campaign">✓ {t("adm_approveCampaign")}</SubmitButton></form>
            <form action={rejectCampaign.bind(null, id)} className="flex flex-1 flex-wrap gap-2">
              <input name="note" className="input min-w-48 flex-1" placeholder={t("adm_rejectNote")} />
              <SubmitButton className="btn-outline" data-testid="reject-campaign">{t("adm_rejectCampaign")}</SubmitButton>
            </form>
          </div>
        </section>
      )}
      {c.status === "rejected" && c.review_note && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm">{t("adm_rejectNote")}: {c.review_note}</p>}

      <form action={updateCampaign.bind(null, id)} className="card space-y-5">
        <h3 className="h2 mb-0">{t("adm_campaignDetails")}</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <F label={t("campaignTitle")}><input name="title" defaultValue={c.title} className="input" required /></F>
          <F label={t("adm_status")}>
            <select name="status" defaultValue={c.status} className="input">{["draft", "pending_review", "active", "rejected", "completed", "cancelled"].map((s) => <option key={s} value={s}>{t(`status_${s}`)}</option>)}</select>
          </F>
          <F label={t("brandLabel")}>
            <select name="brand_id" defaultValue={c.brand_id} className="input">{brands?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </F>
          <F label={t("deliverables")}><input name="deliverables" defaultValue={c.deliverables ?? ""} className="input" /></F>
        </div>
        <div><div className="label">{t("adm_interests")}</div><div className="flex flex-wrap gap-2">{NICHES.map((n) => chip("niches", n, t(`n_${n}`), c.niches.includes(n)))}</div></div>
        <div><div className="label">{t("platforms")}</div><div className="flex flex-wrap gap-2">{PLATFORMS.map((n) => chip("platforms", n, t(`p_${n}`), c.platforms.includes(n)))}</div></div>
        <div><div className="label">{t("contentTypes")}</div><div className="flex flex-wrap gap-2">{SERVICES.map((n) => chip("content_types", n, t(`s_${n}`), c.content_types.includes(n)))}</div></div>
        <div className="grid gap-4 md:grid-cols-2">
          <F label={t("brief")} wide><textarea name="brief" defaultValue={c.brief ?? ""} rows={5} className="input" /></F>
          <F label={t("dos")}><textarea name="dos" defaultValue={c.dos ?? ""} rows={3} className="input" /></F>
          <F label={t("donts")}><textarea name="donts" defaultValue={c.donts ?? ""} rows={3} className="input" /></F>
          <F label={t("hashtags")} wide><input name="hashtags" defaultValue={c.hashtags ?? ""} className="input" dir="ltr" /></F>
        </div>
        <div><div className="label">{t("locationType")}</div><div className="flex flex-wrap gap-2">{["onsite", "delivery", "remote"].map((k) => chip("location_type", k, t(`lt_${k}`), c.location_type === k, "radio"))}</div></div>
        <div className="grid gap-4 md:grid-cols-2">
          <F label={t("eventDate")}><input type="date" name="event_date" defaultValue={c.event_date ?? ""} className="input" /></F>
          <F label={t("eventTime")}><input type="time" name="event_time" defaultValue={c.event_time?.slice(0, 5) ?? ""} className="input" /></F>
          <F label={t("locationName")}><input name="location_name" defaultValue={c.location_name ?? ""} className="input" /></F>
          <F label={t("locationAddress")}><input name="location_address" defaultValue={c.location_address ?? ""} className="input" /></F>
          <F label={t("mapLink")} wide><input name="location_map_url" defaultValue={c.location_map_url ?? ""} className="input" dir="ltr" /></F>
        </div>
        <div><div className="label">{t("rewardType")}</div><div className="flex flex-wrap gap-2">{["voucher", "gift_card", "product", "experience", "service", "other"].map((k) => chip("reward_type", k, t(`rw_${k}`), c.reward_type === k, "radio"))}</div></div>
        <div className="grid gap-4 md:grid-cols-2">
          <F label={t("rewardDetails")}><input name="reward_details" defaultValue={c.reward_details ?? ""} className="input" /></F>
          <F label={t("feeKwd")}><input name="fee_kwd" type="number" min={0} step="0.001" defaultValue={c.fee_kwd ?? ""} className="input" dir="ltr" /></F>
        </div>
        <SubmitButton data-testid="save-campaign">{t("save")}</SubmitButton>
      </form>

      <section className="card space-y-3">
        <div className="flex items-center justify-between"><h3 className="h2 mb-0">{t("invitations")}</h3><LiveRefresh table="campaign_invites" filter={`campaign_id=eq.${id}`} label={t("live")} /></div>
        <p className="text-xs text-ink/50">{t("adm_inviteHint")}</p>
        <ul className="divide-y divide-ink/10">
          {invites?.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-2 py-2" data-testid={`adm-invite-${i.influencer_id}`}>
              <Avatar url={people[i.influencer_id]?.avatar ?? null} name={people[i.influencer_id]?.name ?? "?"} size={32} />
              <Link href={`/admin/users/${i.influencer_id}`} className="min-w-32 flex-1 text-sm hover:underline">{people[i.influencer_id]?.name ?? "—"}</Link>
              <span className="chip text-xs" data-testid="adm-invite-status">{t(`is_${i.status}`)}</span>
              <form className="flex flex-wrap gap-1">
                {["pending", "accepted", "declined", "cancelled"].filter((s) => s !== i.status).map((s) => (
                  <SubmitButton key={s} className="btn-ghost px-2 py-1 text-xs" formAction={setInviteStatus.bind(null, id, i.id, s)} data-set={s}>{t(`is_${s}`)}</SubmitButton>
                ))}
                <SubmitButton className="btn-ghost px-2 py-1 text-xs text-red-700" formAction={deleteInvite.bind(null, id, i.id)}>{t("adm_remove")}</SubmitButton>
              </form>
            </li>
          ))}
        </ul>
        {candidates.length > 0 && (
          <form action={addInvites.bind(null, id)} className="space-y-2 border-t border-ink/10 pt-3">
            <div className="label">{t("adm_addInfluencers")}</div>
            <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto">
              {candidates.map(([pid, p]) => (
                <label key={pid} className="chip cursor-pointer gap-1.5 bg-white py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
                  <input type="checkbox" name="influencer" value={pid} className="accent-[#1a2320]" />{p.name}
                  {p.niches.some((n) => c.niches.includes(n)) && <span className="text-[10px] text-emerald-700">●</span>}
                </label>
              ))}
            </div>
            <SubmitButton className="btn-outline">{t("adm_sendInvites")}</SubmitButton>
          </form>
        )}
      </section>

      <section className="card space-y-2">
        <h3 className="h2 mb-0">{t("files")}</h3>
        {!files?.length && <p className="text-sm text-ink/60">—</p>}
        <ul className="divide-y divide-ink/10 text-sm">
          {files?.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 py-2">
              <span className="truncate">{f.name} <span className="text-xs text-ink/50" dir="ltr">{((f.size_bytes ?? 0) / 1024 / 1024).toFixed(1)} MB</span></span>
              <form><SubmitButton className="btn-ghost text-xs text-red-700" formAction={deleteCampaignFile.bind(null, id, f.id)}>{t("adm_remove")}</SubmitButton></form>
            </li>
          ))}
        </ul>
      </section>

      <form action={deleteCampaign.bind(null, id)} className="card space-y-3 border-red-200">
        <h3 className="h2 mb-0 text-red-800">{t("adm_danger")}</h3>
        <p className="text-sm text-ink/70">{t("adm_deleteCampaignHint")}</p>
        <input name="confirm" placeholder="DELETE" className="input max-w-xs" dir="ltr" autoComplete="off" />
        <SubmitButton className="btn bg-red-700 hover:bg-red-800">{t("adm_deleteCampaign")}</SubmitButton>
      </form>
    </div>
  );
}
