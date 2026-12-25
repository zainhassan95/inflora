"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; icon: string; badge?: number };

const ICONS: Record<string, string> = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10",
  check: "M4 12.5 9 17.5 20 6.5",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z",
  store: "M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5v10h16v-10M9.5 19.5v-5h5v5",
  megaphone: "M4 10v4h3l7 4V6L7 10H4zM17.5 9a4 4 0 0 1 0 6",
  chart: "M4 20h16M7 16v-5M12 16V7M17 16v-8",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.8 2.6 3 5.2",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01",
  image: "M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 18M15.5 9.5a1.5 1.5 0 1 0 0-.01",
  palette: "M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2zM7.5 12.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM10.5 8.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM15 8.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  plus: "M12 5v14M5 12h14",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.6 3.8-6 7.5-6s6.7 2.4 7.5 6",
  shield: "M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
};

function Ico({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] ?? ICONS.list} />
    </svg>
  );
}

const matches = (path: string, href: string) => (href === "/admin" || href === "/dashboard" ? path === href : path === href || path.startsWith(href + "/"));
/** The most specific menu item wins, so /campaigns/new lights up "New campaign", not "My campaigns". */
const activeHref = (path: string, items: NavItem[]) => items.filter((it) => matches(path, it.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;

/** Side menu on wide screens; a scrolling row of links on phones. */
export default function AdminNav({ items, variant }: { items: NavItem[]; variant: "side" | "row" }) {
  const path = usePathname();
  const active = activeHref(path, items);
  if (variant === "row")
    return (
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 text-sm" aria-label="Admin">
        {items.map((it) => (
          <Link key={it.href} href={it.href} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 ${it.href === active ? "bg-sand text-ink" : "text-sand/80 hover:bg-white/10"}`}>
            {it.label}{!!it.badge && <span className="rounded-full bg-red-600 px-1.5 text-[10px] text-white">{it.badge}</span>}
          </Link>
        ))}
      </nav>
    );
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {items.map((it) => {
        const on = it.href === active;
        return (
          <Link key={it.href} href={it.href} data-testid={`nav-${it.href.split("/").filter(Boolean).slice(it.href.startsWith("/admin") ? 1 : 0).join("-") || "home"}`}
            className={`flex items-center gap-3 px-5 py-2.5 text-sm transition ${on ? "rounded-s-full bg-cream font-medium text-ink ms-3" : "mx-3 rounded-full text-sand/80 hover:bg-white/10 hover:text-cream"}`}>
            <Ico name={it.icon} /><span className="flex-1">{it.label}</span>
            {!!it.badge && <span className={`rounded-full px-1.5 text-[11px] font-semibold ${on ? "bg-ink text-cream" : "bg-sand text-ink"}`}>{it.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
