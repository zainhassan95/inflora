import Link from "next/link";
import { notFound } from "next/navigation";
import { isAdmin, requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { Avatar } from "@/components/BloggerCard";
import LiveRefresh from "@/components/LiveRefresh";
import SubmitButton from "@/components/SubmitButton";
import { cancelInvite, respondInvite } from "../actions";
import SubmitContentForm from "@/components/content/SubmitContentForm";
import { SubmissionCard, contentLabel, contentTone, type Submission } from "@/components/content/Submissions";

type Campaign = {
  id: string; owner_id: string; title: string; niches: string[]; platforms: string[]; content_types: string[]; deliverables: string | null;
  brief: string | null; dos: string | null; donts: string | null; hashtags: string | null; reward_type: string; reward_details: string | null;
  fee_kwd: number | null; location_type: string; event_date: string | null; event_time: string | null; location_name: string | null;
  location_address: string | null; location_map_url: string | null; status: string; created_at: string; selected_influencers?: string[]; review_note?: string | null; brands: { name: string; logo_url: string | null } | null;
};

const statusTone: Record<string, string> = {
  pending: "bg-amber-50 border-amber-200 text-amber-900",
  accepted: "bg-emerald-50 border-emerald-200 text-emerald-900",
  declined: "bg-red-50 border-red-200 text-red-900",
  cancelled: "bg-stone border-ink/10 text-ink/60",
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="card"><h3 className="mb-2 text-sm font-medium text-ink/60">{title}</h3>{children}</div>;
}

export default async function CampaignPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user, profile } = await requireMe();
  const { t, lang } = await getT();
  const { data } = await supabase.from("campaigns").select("*, brands(name, logo_url)").eq("id", id).maybeSingle();
  const c = data as Campaign | null;
  if (!c) notFound();
  const isOwner = c.owner_id === user.id;
  const canSeeBoard = isOwner || isAdmin(profile);

  const [{ data: fileRows }, { data: invites }, { data: subRows }] = await Promise.all([
    supabase.from("campaign_files").select("id, path, name, mime, size_bytes").eq("campaign_id", id).order("created_at"),
    supabase.from("campaign_invites").select("id, influencer_id, status, responded_at").eq("campaign_id", id).order("created_at"),
    supabase.from("campaign_submissions").select("id, influencer_id, links, files, note, status, feedback, created_at").eq("campaign_id", id).order("created_at", { ascending: false }),
  ]);
  const subs = (subRows ?? []) as Submission[];
  const L = lang === "ar";
  const paths = (fileRows ?? []).map((f) => f.path);
  const signed = paths.length ? (await supabase.storage.from("campaign-files").createSignedUrls(paths, 60 * 60)).data ?? [] : [];
  const urlFor = (p: string) => signed.find((s) => s.path === p)?.signedUrl;

  const myInvite = invites?.find((i) => i.influencer_id === user.id);
  let people: Record<string, { display_name: string; avatar_url: string | null }> = {};
  if (canSeeBoard && invites?.length) {
    const { data: bp } = await supabase.from("blogger_profiles").select("user_id, display_name, avatar_url").in("user_id", invites.map((i) => i.influencer_id));
    people = Object.fromEntries((bp ?? []).map((b) => [b.user_id, b]));
  }
  const count = (s: string) => invites?.filter((i) => i.status === s).length ?? 0;
  const when = [c.event_date && new Date(c.event_date + "T00:00").toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }), c.event_time?.slice(0, 5)].filter(Boolean).join(" · ");

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="btn-ghost">← {t("dashboard")}</Link>

      <div className="flex flex-col gap-4 rounded-3xl bg-ink p-6 text-sand md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Avatar url={c.brands?.logo_url ?? null} name={c.brands?.name ?? "?"} size={56} />
          <div>
            <div className="text-sm text-sand/70">{c.brands?.name}</div>
            <h1 className="font-serif text-3xl text-cream">{c.title}</h1>
            <div className="mt-1 flex flex-wrap gap-1">
              {c.niches.map((n) => <span key={n} className="rounded-full border border-sand/25 px-2.5 py-0.5 text-xs">{t(`n_${n}`)}</span>)}
            </div>
          </div>
        </div>
        {canSeeBoard && (
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["accepted", count("accepted")], ["pendingShort", count("pending")], ["declinedShort", count("declined")]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-ink-soft px-4 py-2"><div className="font-serif text-2xl text-cream" data-testid={`count-${k}`}>{v}</div><div className="text-[11px] text-sand/60">{t(String(k))}</div></div>
            ))}
          </div>
        )}
      </div>

      {sp.new && isOwner && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">✓ {t("submittedForReview")}</p>}
      {canSeeBoard && c.status === "pending_review" && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm" data-testid="under-review">⏳ {t("campUnderReview", { n: (c.selected_influencers ?? []).length })}</p>
      )}
      {canSeeBoard && c.status === "rejected" && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm" data-testid="campaign-rejected">{t("campRejected")}{c.review_note ? ` ${t("reasonLabel")}: ${c.review_note}` : ""}</p>
      )}

      {/* Influencer: answer the invitation */}
      {myInvite && (
        <div className={`flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between ${statusTone[myInvite.status]}`}>
          <p className="text-sm font-medium">
            {myInvite.status === "pending" ? t("inviteMsg", { brand: c.brands?.name }) : `${t("yourAnswer")}: ${t(`is_${myInvite.status}`)}`}
          </p>
          {myInvite.status === "pending" && (
            <div className="flex gap-2">
              <form action={respondInvite.bind(null, myInvite.id, true)}><SubmitButton data-testid="accept">{t("accept")}</SubmitButton></form>
              <form action={respondInvite.bind(null, myInvite.id, false)}><SubmitButton className="btn-outline" data-testid="decline">{t("decline")}</SubmitButton></form>
            </div>
          )}
        </div>
      )}

      {/* Influencer: send the content after accepting */}
      {myInvite?.status === "accepted" && (() => {
        const own = subs.filter((x) => x.influencer_id === user.id);
        const latest = own[0];
        return (
          <section className="space-y-3" data-testid="my-content">
            <h2 className="h2 mb-0">{L ? "محتواك لهذه الحملة" : "Your content for this campaign"}</h2>
            {(!latest || latest.status === "changes_requested") && <SubmitContentForm inviteId={myInvite.id} lang={lang} again={!!latest} />}
            {own.map((x) => <SubmissionCard key={x.id} s={x} L={L} />)}
          </section>
        );
      })()}

      {/* Owner: content the influencers sent */}
      {canSeeBoard && (
        <section className="card space-y-3" data-testid="content-board">
          <div className="flex items-center justify-between">
            <h2 className="h2 mb-0">{L ? "المحتوى من البلوقرز" : "Content from influencers"}</h2>
            <LiveRefresh table="campaign_submissions" filter={`campaign_id=eq.${c.id}`} label={t("live")} />
          </div>
          {!subs.length && <p className="text-sm text-ink/60">{L ? "لما يقبل البلوقرز وينشرون، يرسلون روابط منشوراتهم وصورهم هنا وتقدر تعتمدها أو تطلب تعديل." : "Once influencers accept and post, they send their links and screenshots here, and you can approve them or ask for a change."}</p>}
          <div className="grid gap-3 lg:grid-cols-2">
            {subs.map((x) => <SubmissionCard key={x.id} s={x} L={L} name={people[x.influencer_id]?.display_name} canReview={isOwner || isAdmin(profile)} />)}
          </div>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Block title={t("brief")}>
            <p className="whitespace-pre-line leading-relaxed">{c.brief}</p>
          </Block>
          {(c.dos || c.donts) && (
            <div className="grid gap-4 md:grid-cols-2">
              {c.dos && <Block title={`✓ ${t("dos")}`}><p className="whitespace-pre-line text-sm">{c.dos}</p></Block>}
              {c.donts && <Block title={`✕ ${t("donts")}`}><p className="whitespace-pre-line text-sm">{c.donts}</p></Block>}
            </div>
          )}
          {(fileRows?.length ?? 0) > 0 && (
            <Block title={t("files")}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {fileRows!.map((f) => {
                  const url = urlFor(f.path);
                  return (
                    <li key={f.id} className="flex items-center gap-3 rounded-xl border border-ink/10 p-2">
                      {f.mime?.startsWith("image/") && url ? (
                        <a href={url} target="_blank" rel="noreferrer">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="" className="h-16 w-16 rounded-lg object-cover" />
                        </a>
                      ) : (
                        <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-stone text-xs font-semibold uppercase">{f.name.split(".").pop()}</span>
                      )}
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm">{f.name}</span>
                        {url && <a className="text-xs underline" href={url} target="_blank" rel="noreferrer" download={f.name}>{t("download")}</a>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Block>
          )}
        </div>

        <div className="space-y-4">
          <Block title={t("step_when")}>
            <div className="space-y-1 text-sm">
              <div className="font-medium">{t(`lt_${c.location_type}`)}</div>
              {when && <div>{when}</div>}
              {c.location_name && <div>{c.location_name}</div>}
              {c.location_address && <div className="text-ink/60">{c.location_address}</div>}
              {c.location_map_url && <a className="btn-outline mt-2 px-3 py-1 text-xs" href={c.location_map_url} target="_blank" rel="noreferrer">{t("openMap")}</a>}
            </div>
          </Block>
          <Block title={t("step_reward")}>
            <div className="text-sm">
              <div className="font-medium">{t(`rw_${c.reward_type}`)}{c.fee_kwd != null && <> · <span dir="ltr">{Number(c.fee_kwd).toFixed(3)} KD</span></>}</div>
              {c.reward_details && <div className="mt-1 text-ink/70">{c.reward_details}</div>}
            </div>
          </Block>
          <Block title={t("deliverables")}>
            <div className="space-y-2 text-sm">
              {c.deliverables && <div>{c.deliverables}</div>}
              <div className="flex flex-wrap gap-1">
                {c.platforms.map((p) => <span key={p} className="chip">{t(`p_${p}`)}</span>)}
                {c.content_types.map((s) => <span key={s} className="chip">{t(`s_${s}`)}</span>)}
              </div>
              {c.hashtags && <div dir="ltr" className="text-ink/70">{c.hashtags}</div>}
            </div>
          </Block>
        </div>
      </div>

      {/* Owner: invitations board, updates live */}
      {canSeeBoard && (
        <section className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="h2 mb-0">{t("invitations")}</h2>
            <LiveRefresh table="campaign_invites" filter={`campaign_id=eq.${c.id}`} label={t("live")} />
          </div>
          <ul className="divide-y divide-ink/10">
            {invites?.map((i) => {
              const p = people[i.influencer_id];
              return (
                <li key={i.id} className="flex items-center gap-3 py-3" data-testid={`invite-${i.influencer_id}`}>
                  <Avatar url={p?.avatar_url ?? null} name={p?.display_name ?? "?"} size={40} />
                  <Link href={`/bloggers/${i.influencer_id}`} className="flex-1 font-medium hover:underline">{p?.display_name}</Link>
                  <span className={`chip ${statusTone[i.status]}`} data-testid="invite-status">{t(`is_${i.status}`)}</span>
                  {(() => { const last = subs.find((x) => x.influencer_id === i.influencer_id); return last ? <span className={`chip ${contentTone[last.status]}`}>{L ? "المحتوى: " : "Content: "}{contentLabel(last.status, L)}</span> : null; })()}
                  {isOwner && i.status === "pending" && (
                    <form action={cancelInvite.bind(null, i.id)}><SubmitButton className="btn-ghost text-xs">{t("cancelInvite")}</SubmitButton></form>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
