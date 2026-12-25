import { isUnread } from "@/lib/support";
import Link from "next/link";
import { requireAdmin, isSuper } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import { adminLogout, setLang } from "@/app/actions";
import AdminNav, { type NavItem } from "@/components/admin/AdminNav";
import NotificationBell from "@/components/NotificationBell";

export const metadata = { title: "Inflora · Admin", robots: { index: false, follow: false } };

/** The back office: its own side menu and top bar, separate from the public website. */
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireAdmin();
  const lang = await getLang();
  const p = portalText(lang);
  const sup = isSuper(profile);
  const [{ count: pending }, { count: unread }] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
  ]);
  const { data: openChats } = await supabase.from("support_threads").select("status, last_sender, last_message_at, admin_seen_at").eq("status", "open").eq("last_sender", "visitor");
  const unreadChats = (openChats ?? []).filter(isUnread).length;
  const items: NavItem[] = [
    { href: "/admin", label: p("dashboard"), icon: "home" },
    { href: "/admin/accounts", label: p("review"), icon: "check", badge: pending ?? 0 },
    { href: "/admin/messages", label: lang === "ar" ? "الرسائل" : "Messages", icon: "chat", badge: unreadChats },
    { href: "/admin/influencers", label: p("influencers"), icon: "star" },
    { href: "/admin/businesses", label: p("businesses"), icon: "store" },
    { href: "/admin/campaigns", label: p("campaigns"), icon: "megaphone" },
    { href: "/admin/analytics", label: p("analytics"), icon: "chart" },
    ...(sup
      ? [
          { href: "/admin/staff", label: p("staff"), icon: "users" },
          { href: "/admin/tracking", label: p("tracking"), icon: "target" },
          { href: "/admin/database", label: p("database"), icon: "db" },
          { href: "/admin/theme", label: p("theme"), icon: "palette" },
          { href: "/admin/content", label: p("content"), icon: "image" },
          { href: "/admin/settings", label: p("settings"), icon: "gear" },
        ]
      : []),
    { href: "/admin/log", label: p("log"), icon: "list" },
  ];
  const name = profile.full_name || profile.email || "";
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-stone/60 md:flex" data-testid="admin-portal">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-ink pb-6 text-sand md:flex">
        <Link href="/admin" className="flex items-center gap-2 px-6 py-6" dir="ltr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/inflora-wordmark-light.png" alt="inflora" className="h-8 w-auto" />
          <span className="rounded-full bg-sand/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-sand">admin</span>
        </Link>
        <AdminNav items={items} variant="side" />
        <div className="mt-auto px-6 pt-6 text-[11px] text-sand/50">Inflora · {p("portal")}</div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 bg-ink text-sand md:bg-cream/90 md:text-ink md:backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 md:px-8 md:py-4">
            <Link href="/admin" className="md:hidden" dir="ltr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/inflora-wordmark-light.png" alt="inflora" className="h-7 w-auto" />
            </Link>
            <form action="/admin/search" className="hidden flex-1 md:block">
              <input name="q" type="search" placeholder={p("search")} className="w-full max-w-md rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm outline-none focus:border-ink/40" data-testid="admin-search" />
            </form>
            <div className="ms-auto flex items-center gap-1 md:gap-2">
              <Link href="/" className="hidden rounded-full px-3 py-2 text-sm text-ink/60 hover:bg-white md:inline-flex">{p("viewSite")}</Link>
              <form action={setLang}>
                <input type="hidden" name="lang" value={lang === "ar" ? "en" : "ar"} />
                <button className="rounded-full px-3 py-2 text-sm hover:bg-white/10 md:hover:bg-white">{lang === "ar" ? "EN" : "عربي"}</button>
              </form>
              <NotificationBell userId={profile.id} initial={unread ?? 0} label={p("notifications")} href="/admin/notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full md:bg-white" />
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 md:bg-white md:pe-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-xs font-semibold text-ink">{initials || "A"}</span>
                  <span className="hidden text-start leading-tight md:block">
                    <span className="block text-sm font-medium">{name}</span>
                    <span className="block text-[11px] text-ink/55" data-testid="staff-level">{sup ? p("super") : p("staffLevel")}</span>
                  </span>
                </summary>
                <div className="absolute end-0 z-30 mt-2 w-52 rounded-2xl border border-ink/10 bg-white p-2 text-sm text-ink shadow-lg">
                  <div className="px-3 py-2 text-xs text-ink/55" dir="ltr">{profile.email}</div>
                  <Link href="/" className="block rounded-xl px-3 py-2 hover:bg-stone">{p("viewSite")}</Link>
                  <form action={adminLogout}><button className="w-full rounded-xl px-3 py-2 text-start hover:bg-stone" data-testid="admin-signout">{p("signOut")}</button></form>
                </div>
              </details>
            </div>
          </div>
          <div className="md:hidden">
            <form action="/admin/search" className="px-3 pb-2">
              <input name="q" type="search" placeholder={p("search")} className="w-full rounded-full bg-white/10 px-4 py-2 text-sm text-cream placeholder:text-sand/50 outline-none" />
            </form>
            <AdminNav items={items} variant="row" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
