import Link from "next/link";
import { requireSuper } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import { getAdminClient } from "@/lib/supabase/admin";
import { cell, DB_TABLES, findTable } from "./tables";

const LIMIT = 100;
const PROJECT = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];

export default async function DatabasePage({ searchParams }: { searchParams: Promise<{ table?: string }> }) {
  await requireSuper();
  const lang = await getLang();
  const p = portalText(lang);
  const admin = getAdminClient();
  const sp = await searchParams;
  const current = findTable(sp.table) ?? DB_TABLES[0];
  const counts = admin
    ? await Promise.all(DB_TABLES.map(async (t) => (await admin.from(t.name).select("*", { count: "exact", head: true })).count ?? 0))
    : DB_TABLES.map(() => 0);
  const { data } = admin ? await admin.from(current.name).select("*").order(current.order, { ascending: false }).limit(LIMIT) : { data: [] };
  const rows = (data ?? []) as Record<string, unknown>[];
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1 mb-1">{p("dbTitle")}</h1><p className="text-sm text-ink/60">{p("dbSub")}</p></div>
        {PROJECT && <a href={`https://supabase.com/dashboard/project/${PROJECT}/editor`} target="_blank" rel="noreferrer" className="btn-outline">{p("openSupabase")} ↗</a>}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" data-testid="db-tables">
        {DB_TABLES.map((t, i) => (
          <Link key={t.name} href={`/admin/database?table=${t.name}`}
            className={`rounded-2xl border p-3 text-sm transition ${t.name === current.name ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white hover:border-ink/30"}`}>
            <div className="font-medium">{lang === "en" ? t.en : t.ar}</div>
            <div className={`text-xs ${t.name === current.name ? "text-sand/70" : "text-ink/50"}`}><span dir="ltr">{t.name}</span> · {counts[i]} {p("rows")}</div>
          </Link>
        ))}
      </div>
      <section className="card p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-4 py-3">
          <div className="text-sm"><span className="font-medium">{lang === "en" ? current.en : current.ar}</span> <span className="text-ink/50">· {p("showing", { n: Math.min(LIMIT, rows.length) })}</span></div>
          <a href={`/admin/database/export?table=${current.name}`} className="btn px-4 py-1.5 text-sm" data-testid="export-csv">{p("exportCsv")}</a>
        </div>
        {!rows.length ? <p className="p-4 text-sm text-ink/60">{p("empty")}</p> : (
          <div className="max-h-[65vh] overflow-auto">
            <table className="w-full text-xs" dir="ltr">
              <thead className="sticky top-0 bg-stone text-ink/70"><tr>{cols.map((c) => <th key={c} className="whitespace-nowrap px-3 py-2 text-left font-medium">{c}</th>)}</tr></thead>
              <tbody className="divide-y divide-ink/5">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-stone/40">
                    {cols.map((c) => { const v = cell(r[c]); return <td key={c} className="max-w-[260px] truncate whitespace-nowrap px-3 py-1.5" title={v} dir="auto">{v}</td>; })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
