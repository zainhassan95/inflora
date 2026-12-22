import Link from "next/link";

export default function AdminTabs({ active, labels }: { active: "accounts" | "campaigns"; labels: { accounts: string; campaigns: string } }) {
  const tab = (k: "accounts" | "campaigns", href: string) => (
    <Link href={href} className={`rounded-full px-4 py-1.5 text-sm transition ${active === k ? "bg-ink text-cream" : "text-ink/70 hover:bg-stone"}`}>{labels[k]}</Link>
  );
  return <nav className="flex gap-1 rounded-full border border-ink/10 bg-white p-1 w-fit">{tab("accounts", "/admin")}{tab("campaigns", "/admin/campaigns")}</nav>;
}
