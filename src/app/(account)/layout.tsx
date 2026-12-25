import Link from "next/link";
import { getMe, isAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { logout, setLang } from "@/app/actions";
import AdminNav, { type NavItem } from "@/components/admin/AdminNav";
import NotificationBell from "@/components/NotificationBell";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Pixels from "@/components/Pixels";
import AcceptTerms from "@/components/AcceptTerms";

export const metadata = { robots: { index: false, follow: false } };

/** Signed-in area for brand owners and influencers: a side menu and top bar, like the admin portal. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const { profile, supabase } = await getMe();
  // Signed out: the pages send people to the sign-in page; keep the normal site around them meanwhile.
  if (!profile) return (<div className="flex min-h-screen flex-col"><Header /><main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main><Footer /></div>);

  const { t, lang } = await getT();
  const L = lang === "ar";
  const business = profile.role === "business";
  const approved = profile.status === "approved";
  const [{ count: unread }, { count: pendingInvites }] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    business ? Promise.resolve({ count: 0 }) : supabase.from("campaign_invites").select("id", { count: "exact", head: true }).eq("influencer_id", profile.id).eq("status", "pending"),
  ]);

  const items: NavItem[] = business
    ? [
        { href: "/dashboard", label: L ? "الرئيسية" : "Home", icon: "home" },
        { href: "/campaigns", label: t("myCampaigns"), icon: "megaphone" },
        ...(approved ? [{ href: "/campaigns/new", label: t("newCampaign"), icon: "plus" }, { href: "/bloggers", label: L ? "البلوقرز" : "Influencers", icon: "star" }] : []),
        { href: "/analytics", label: t("analytics"), icon: "chart" },
        { href: "/notifications", label: t("notifications"), icon: "bell", badge: unread ?? 0 },
        { href: "/onboarding/business", label: t("businessProfile"), icon: "store" },
      ]
    : [
        { href: "/dashboard", label: L ? "الرئيسية" : "Home", icon: "home" },
        { href: "/campaigns", label: L ? "دعواتي وحملاتي" : "My invitations", icon: "mail", badge: pendingInvites ?? 0 },
        { href: "/notifications", label: t("notifications"), icon: "bell", badge: unread ?? 0 },
        { href: "/onboarding/blogger", label: t("bloggerProfile"), icon: "user" },
      ];
  if (isAdmin(profile)) items.push({ href: "/admin", label: t("admin"), icon: "shield" });

  const mustAgree = !isAdmin(profile) && !(profile as { terms_accepted_at?: string | null }).terms_accepted_at;
  const name = profile.full_name || profile.email || "";
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const roleLabel = business ? (L ? "صاحب مشروع" : "Brand owner") : (L ? "بلوقر" : "Influencer");

  return (
    <div className="min-h-screen bg-stone/60 md:flex" data-testid="account-portal">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-ink pb-6 text-sand md:flex">
        <Link href="/dashboard" className="flex items-center gap-2 px-6 py-6" dir="ltr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/inflora-wordmark-light.png" alt="inflora" className="h-8 w-auto" />
        </Link>
        <AdminNav items={items} variant="side" />
        {business && approved && (
          <div className="mx-4 mt-6 rounded-2xl bg-white/5 p-4 text-sm">
            <div className="font-medium text-cream">{L ? "جاهز لحملتك القادمة؟" : "Ready for your next campaign?"}</div>
            <p className="mt-1 text-xs text-sand/70">{L ? "اختر البلوقرز وتوصلهم دعوتك فوراً." : "Pick influencers and they get your invite instantly."}</p>
            <Link href="/campaigns/new" className="btn-sand mt-3 w-full">+ {t("newCampaign")}</Link>
          </div>
        )}
        <div className="mt-auto px-6 pt-6 text-[11px] text-sand/50">Inflora · {roleLabel}</div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 bg-ink text-sand md:bg-cream/90 md:text-ink md:backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 md:px-8 md:py-4">
            <Link href="/dashboard" className="md:hidden" dir="ltr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/inflora-wordmark-light.png" alt="inflora" className="h-7 w-auto" />
            </Link>
            <div className="ms-auto flex items-center gap-1 md:gap-2">
              <Link href="/" className="hidden rounded-full px-3 py-2 text-sm text-ink/60 hover:bg-white md:inline-flex">{L ? "عرض الموقع" : "View website"}</Link>
              <form action={setLang}>
                <input type="hidden" name="lang" value={lang === "ar" ? "en" : "ar"} />
                <button className="rounded-full px-3 py-2 text-sm hover:bg-white/10 md:hover:bg-white">{lang === "ar" ? "EN" : "عربي"}</button>
              </form>
              <NotificationBell userId={profile.id} initial={unread ?? 0} label={t("notifications")} className="relative flex h-10 w-10 items-center justify-center rounded-full md:bg-white" />
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 md:bg-white md:pe-4" data-testid="account-menu">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-xs font-semibold text-ink">{initials || "?"}</span>
                  <span className="hidden text-start leading-tight md:block">
                    <span className="block text-sm font-medium">{name}</span>
                    <span className="block text-[11px] text-ink/55">{roleLabel}</span>
                  </span>
                </summary>
                <div className="absolute end-0 z-30 mt-2 w-52 rounded-2xl border border-ink/10 bg-white p-2 text-sm text-ink shadow-lg">
                  <div className="px-3 py-2 text-xs text-ink/55" dir="ltr">{profile.email}</div>
                  <Link href={business ? "/onboarding/business" : "/onboarding/blogger"} className="block rounded-xl px-3 py-2 hover:bg-stone">{business ? t("businessProfile") : t("bloggerProfile")}</Link>
                  <Link href="/" className="block rounded-xl px-3 py-2 hover:bg-stone">{L ? "عرض الموقع" : "View website"}</Link>
                  <form action={logout}><button className="w-full rounded-xl px-3 py-2 text-start hover:bg-stone" data-testid="signout">{t("logout")}</button></form>
                </div>
              </details>
            </div>
          </div>
          <div className="md:hidden"><AdminNav items={items} variant="row" /></div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">{mustAgree ? <AcceptTerms ar={L} business={business} /> : children}</main>
      </div>
      <Pixels />
    </div>
  );
}
