import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getT, NICHES } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import SubmitButton from "@/components/SubmitButton";
import AdminNotice from "../../AdminNotice";
import { createAccount } from "../../portal-actions";
import AccountTypeFields from "./AccountTypeFields";

export default async function NewAccount({ searchParams }: { searchParams: Promise<{ error?: string; role?: string }> }) {
  await requireAdmin();
  const { t, lang } = await getT();
  const p = portalText(lang);
  const sp = await searchParams;
  const labels = {
    influencer: p("influencer"), business: p("business"), company: p("company"), area: p("area"), interests: p("interests"),
    age: t("age"), gender: t("gender"), female: t("female"), male: t("male"),
  };
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/accounts" className="text-sm text-ink/60 hover:underline">← {p("review")}</Link>
      <div><h1 className="h1 mb-1">{p("addAccountTitle")}</h1><p className="text-sm text-ink/60">{p("addAccountSub")}</p></div>
      <AdminNotice error={sp.error} savedText="" />
      <form action={createAccount} className="card space-y-5">
        <AccountTypeFields initialRole={sp.role === "business" ? "business" : "blogger"} t={labels} niches={NICHES.map((n) => ({ key: n, label: t(`n_${n}`) }))} />
        <div className="grid gap-4 border-t border-ink/10 pt-5 md:grid-cols-2">
          <div><label className="label">{p("fullName")}</label><input name="full_name" className="input" required /></div>
          <div><label className="label">{p("phone")}</label><input name="phone" dir="ltr" className="input" placeholder="+965" /></div>
          <div><label className="label">{p("email")} *</label><input name="email" type="email" dir="ltr" className="input" required autoComplete="off" /></div>
          <div><label className="label">{p("password")} *</label><input name="password" type="text" dir="ltr" className="input" required minLength={8} autoComplete="new-password" placeholder={p("minPassword")} /></div>
        </div>
        <SubmitButton data-testid="create-account">{p("create")}</SubmitButton>
      </form>
    </div>
  );
}
