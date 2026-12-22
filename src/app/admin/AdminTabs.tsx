import Link from "next/link";

type Tab = "accounts" | "businesses" | "influencers" | "campaigns" | "analytics" | "settings" | "log";
const HREF: Record<Tab, string> = {
  accounts: "/admin", businesses: "/admin/businesses", influencers: "/admin/influencers", campaigns: "/admin/campaigns",
  analytics: "/admin/analytics", settings: "/admin/settings", log: "/admin/log",
};

export default function AdminTabs({ active, labels }: { active: Tab; labels: Record<Tab, string> }) {
  return (
    <nav className="flex w-fit max-w-full flex-wrap gap-1 rounded-3xl border border-ink/10 bg-white p-1">
      {(Object.keys(HREF) as Tab[]).map((k) => (
        <Link key={k} href={HREF[k]} className={`rounded-full px-4 py-1.5 text-sm transition ${active === k ? "bg-ink text-cream" : "text-ink/70 hover:bg-stone"}`}>{labels[k]}</Link>
      ))}
    </nav>
  );
}

export function adminTabLabels(t: (k: string) => string): Record<Tab, string> {
  return {
    accounts: t("adm_review"), businesses: t("an_businesses"), influencers: t("adm_influencers"), campaigns: t("campaigns"),
    analytics: t("analytics"), settings: t("adm_settings"), log: t("adm_log"),
  };
}
