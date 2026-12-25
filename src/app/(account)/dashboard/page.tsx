import Link from "next/link";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import StatusBanner from "@/components/StatusBanner";
import { BLOGGER_SELECT, BloggerDetail, Avatar, type BloggerFull } from "@/components/BloggerCard";
import LiveRefresh from "@/components/LiveRefresh";
import { CampaignRow, Invitations, Stat, campaignQuery, type CampaignListItem } from "./parts";

export default async function Dashboard() {
  const { supabase, user, profile } = await requireMe();
  if (profile.role === "admin") redirect("/admin");
  const { t, lang } = await getT();
  const L = lang === "ar";
  const first = (profile.full_name || "").split(" ")[0];
  const hello = (
    <div>
      <h1 className="h1 mb-1">{L ? `أهلاً${first ? ` ${first}` : ""} 👋` : `Hi${first ? ` ${first}` : ""} 👋`}</h1>
      <p className="text-sm text-ink/60">{profile.role === "business" ? (L ? "هذا ملخص حملاتك ونتائجها." : "Here's how your campaigns are doing.") : (L ? "هنا دعواتك وحملاتك." : "Here are your invitations and campaigns.")}</p>
    </div>
  );

  if (profile.role === "blogger") {
    const [{ data }, { data: inv }, { data: subs }] = await Promise.all([
      supabase.from("blogger_profiles").select(BLOGGER_SELECT).eq("user_id", user.id).maybeSingle(),
      supabase.from("campaign_invites").select("status").eq("influencer_id", user.id),
      supabase.from("campaign_submissions").select("status").eq("influencer_id", user.id),
    ]);
    const n = (s: string) => (inv ?? []).filter((i) => i.status === s).length;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">{hello}<Link className="btn-outline" href="/onboarding/blogger">{t("bloggerProfile")}</Link></div>
        {profile.status !== "approved" && <StatusBanner profile={profile} lang={lang} />}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon="✉️" label={L ? "دعوات جديدة" : "New invitations"} value={n("pending")} />
          <Stat icon="✓" label={L ? "حملات قبلتها" : "Accepted"} value={n("accepted")} />
          <Stat icon="📤" label={L ? "محتوى أرسلته" : "Content sent"} value={(subs ?? []).length} />
          <Stat icon="⭐" label={L ? "محتوى معتمد" : "Content approved"} value={(subs ?? []).filter((s) => s.status === "approved").length} />
        </div>
        <Invitations />
        {data ? <BloggerDetail b={data as BloggerFull} lang={lang} /> : null}
      </div>
    );
  }

  const approved = profile.status === "approved";
  const [{ data: brands }, { data: rows }, { data: allInv }, { data: allSubs }] = await Promise.all([
    supabase.from("brands").select("id, name, logo_url, business_type").eq("owner_id", user.id),
    campaignQuery(supabase, user.id, 5),
    supabase.from("campaign_invites").select("status").eq("owner_id", user.id),
    supabase.from("campaign_submissions").select("status").eq("owner_id", user.id),
  ]);
  const campaigns = (rows ?? []) as unknown as CampaignListItem[];
  const inv = (allInv ?? []).filter((i) => i.status !== "cancelled");
  const accepted = inv.filter((i) => i.status === "accepted").length;
  const toReview = (allSubs ?? []).filter((s) => s.status === "submitted").length;
  const { count: active } = await supabase.from("campaigns").select("id", { count: "exact", head: true }).eq("owner_id", user.id).eq("status", "active");
  const steps = [
    { done: (brands?.length ?? 0) > 0, label: L ? "أضف براندك" : "Add your brand", href: "/onboarding/business" },
    { done: approved, label: L ? "موافقة فريق إنفلورا على حسابك" : "Inflora approves your account", href: "/dashboard" },
    { done: campaigns.length > 0, label: L ? "أنشئ أول حملة" : "Create your first campaign", href: "/campaigns/new" },
    { done: inv.length > 0, label: L ? "أرسل الدعوات للبلوقرز" : "Invite influencers", href: "/campaigns/new" },
    { done: (allSubs ?? []).length > 0, label: L ? "استلم المحتوى واعتمده" : "Receive and approve content", href: "/campaigns" },
  ];
  const allDone = steps.every((s) => s.done);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {hello}
        {approved && <Link className="btn px-6" href="/campaigns/new" data-testid="new-campaign">+ {t("newCampaign")}</Link>}
      </div>
      {!approved && <StatusBanner profile={profile} lang={lang} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon="📣" label={L ? "حملات نشطة" : "Active campaigns"} value={active ?? 0} />
        <Stat icon="✉️" label={L ? "دعوات مرسلة" : "Invitations sent"} value={inv.length} />
        <Stat icon="✓" label={L ? "بلوقرز قبلوا" : "Influencers accepted"} value={accepted} hint={inv.length ? (L ? `${Math.round((accepted / inv.length) * 100)}% نسبة القبول` : `${Math.round((accepted / inv.length) * 100)}% acceptance`) : undefined} />
        <Stat icon="📥" label={L ? "محتوى للمراجعة" : "Content to review"} value={toReview} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-0 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h2 className="h2 mb-0">{L ? "آخر الحملات" : "Latest campaigns"}</h2>
            <div className="flex items-center gap-3">
              <LiveRefresh table="campaign_invites" filter={`owner_id=eq.${user.id}`} label={t("live")} />
              <Link href="/campaigns" className="text-sm underline">{L ? "عرض الكل" : "See all"}</Link>
            </div>
          </div>
          {!campaigns.length ? (
            <div className="p-8 text-center">
              <div className="text-4xl" aria-hidden="true">📣</div>
              <p className="mt-3 font-medium">{L ? "ما عندك حملات بعد" : "No campaigns yet"}</p>
              <p className="mt-1 text-sm text-ink/60">{L ? "أنشئ حملتك الأولى واختر البلوقرز، وتوصلهم الدعوة فوراً." : "Create your first campaign, pick influencers, and they get your invite instantly."}</p>
              {approved && <Link href="/campaigns/new" className="btn mt-5">+ {t("newCampaign")}</Link>}
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">{campaigns.map((c) => <CampaignRow key={c.id} c={c} L={L} t={t} />)}</ul>
          )}
        </section>

        <div className="space-y-6">
          {!allDone && (
            <section className="card" data-testid="getting-started">
              <h2 className="h2">{L ? "خطوات البداية" : "Getting started"}</h2>
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li key={s.label}>
                    <Link href={s.href} className="flex items-center gap-3 text-sm">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${s.done ? "bg-ink text-cream" : "border border-ink/20 text-ink/50"}`}>{s.done ? "✓" : i + 1}</span>
                      <span className={s.done ? "text-ink/45 line-through" : ""}>{s.label}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="card">
            <div className="mb-3 flex items-center justify-between"><h2 className="h2 mb-0">{t("myBrands")}</h2><Link href="/onboarding/business" className="text-sm underline">{L ? "تعديل" : "Edit"}</Link></div>
            {!brands?.length && <p className="text-sm text-ink/60">{t("noBrands")}</p>}
            <div className="space-y-2">
              {brands?.map((b) => (
                <div key={b.id} className="flex items-center gap-3 rounded-xl border border-ink/10 p-3">
                  <Avatar url={b.logo_url} name={b.name} size={40} />
                  <div><div className="font-medium">{b.name}</div><div className="text-xs text-ink/60">{b.business_type}</div></div>
                </div>
              ))}
            </div>
          </section>
          {approved && (
            <Link href="/bloggers" className="block rounded-2xl bg-ink p-5 text-sand transition hover:bg-ink-soft">
              <div className="font-medium text-cream">{L ? "تصفح البلوقرز" : "Browse influencers"}</div>
              <p className="mt-1 text-sm text-sand/70">{L ? "شوف البلوقرز حسب الاهتمام والمنطقة قبل ما تنشئ حملتك." : "See influencers by interest and area before you create a campaign."}</p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
