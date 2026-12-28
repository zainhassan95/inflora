import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { StatusBadge } from "@/components/StatusBanner";
import ReviewButtons from "../ReviewButtons";

/** Search from the top bar: accounts (name, email, phone), brands and campaigns. */
export default async function AdminSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { supabase } = await requireAdmin();
  const { t, lang } = await getT();
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const like = `%${q.replace(/[%_,()]/g, " ")}%`;
  const [{ data: people }, { data: brands }, { data: camps }] = q
    ? await Promise.all([
        supabase.from("profiles").select("id, full_name, email, phone, role, status").or(`full_name.ilike.${like},email.ilike.${like},phone.ilike.${like}`).limit(30),
        supabase.from("brands").select("id, name, owner_id").ilike("name", like).limit(20),
        supabase.from("campaigns").select("id, title, status").ilike("title", like).limit(20),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const none = !people?.length && !brands?.length && !camps?.length;
  const head = (s: string) => <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-ink/50">{s}</h2>;
  return (
    <div className="space-y-6">
      <form className="flex gap-2"><input name="q" defaultValue={q} autoFocus className="input max-w-lg" placeholder={lang === "ar" ? "ابحث…" : "Search…"} /><button className="btn">{t("search")}</button></form>
      {q && none && <p className="text-sm text-ink/60">{lang === "ar" ? "لا توجد نتائج." : "No results."}</p>}
      {!!people?.length && <section className="card">{head(lang === "ar" ? "الحسابات" : "Accounts")}
        <ul className="divide-y divide-ink/10">{people.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 py-3" data-testid="search-person">
            <div className="min-w-0"><Link href={`/admin/users/${x.id}`} className="font-medium underline">{x.full_name || x.email}</Link>
              <div className="text-xs text-ink/55">{t(x.role)} · <span dir="ltr">{x.email}{x.phone ? ` · ${x.phone}` : ""}</span></div>
              <div className="mt-1.5"><StatusBadge status={x.status} lang={lang} /></div></div>
            {x.role !== "admin" && <ReviewButtons id={x.id} status={x.status} lang={lang} />}
          </li>))}</ul></section>}
      {!!brands?.length && <section className="card">{head(lang === "ar" ? "البراندات" : "Brands")}
        <ul className="divide-y divide-ink/10">{brands.map((b) => <li key={b.id} className="py-2.5"><Link href={`/admin/users/${b.owner_id}`} className="font-medium underline">{b.name}</Link></li>)}</ul></section>}
      {!!camps?.length && <section className="card">{head(t("campaigns"))}
        <ul className="divide-y divide-ink/10">{camps.map((c) => <li key={c.id} className="flex justify-between py-2.5"><Link href={`/admin/campaigns/${c.id}`} className="font-medium underline">{c.title}</Link><span className="text-xs text-ink/55">{t(`status_${c.status}`)}</span></li>)}</ul></section>}
    </div>
  );
}
