import Link from "next/link";
import { getT } from "@/lib/i18n";
import { getMe, isAdmin } from "@/lib/auth";
import { logout, setLang } from "@/app/actions";
import NotificationBell from "@/components/NotificationBell";

export default async function Header() {
  const { lang, t } = await getT();
  const { profile, supabase } = await getMe();
  let unread = 0;
  if (profile) {
    const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    unread = count ?? 0;
  }
  let pendingAccounts = 0;
  if (isAdmin(profile)) {
    const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending");
    pendingAccounts = count ?? 0;
  }
  return (
    <header className="sticky top-0 z-30 bg-ink text-sand">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="Inflora" className="shrink-0" dir="ltr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/inflora-wordmark-light.png" alt="inflora" className="h-8 w-auto sm:h-9" />
        </Link>
        <nav className="flex items-center gap-1 whitespace-nowrap text-sm sm:gap-2">
          {!profile && (
            <>
              <Link className="btn-ghost hidden hover:bg-white/10 md:inline-flex" href="/#businesses">{t("navBusinesses")}</Link>
              <Link className="btn-ghost hidden hover:bg-white/10 md:inline-flex" href="/#creators">{t("navCreators")}</Link>
              <Link className="btn-ghost hidden hover:bg-white/10 md:inline-flex" href="/#how">{t("navHow")}</Link>
              <Link className="btn-ghost hidden hover:bg-white/10 md:inline-flex" href="/#pricing">{t("navPricing")}</Link>
            </>
          )}
          {isAdmin(profile) && (
            <Link className="btn-ghost relative hover:bg-white/10" href="/admin" data-testid="admin-link">
              {t("admin")}
              {pendingAccounts > 0 && <span className="ms-1.5 rounded-full bg-sand px-1.5 text-[11px] font-semibold text-ink" title={t("adm_pendingBadge")} data-testid="pending-count">{pendingAccounts}</span>}
            </Link>
          )}
          {profile ? (
            <>
              <NotificationBell userId={profile.id} initial={unread} label={t("notifications")} />
              <Link className="btn-ghost hover:bg-white/10" href="/dashboard">{t("dashboard")}</Link>
              <form action={logout}><button className="btn-ghost hover:bg-white/10">{t("logout")}</button></form>
            </>
          ) : (
            <>
              <Link className="btn-ghost hover:bg-white/10" href="/login">{t("login")}</Link>
              <Link className="btn-sand px-4 py-1.5" href="/signup">{t("signup")}</Link>
            </>
          )}
          <form action={setLang}>
            <input type="hidden" name="lang" value={lang === "ar" ? "en" : "ar"} />
            <button className="btn-ghost hover:bg-white/10" aria-label="Switch language">{lang === "ar" ? "EN" : "عربي"}</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
